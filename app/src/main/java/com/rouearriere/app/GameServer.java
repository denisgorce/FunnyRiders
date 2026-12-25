package com.rouearriere.app;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.EOFException;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.util.ArrayDeque;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Serveur local de la TV, sans dépendance Android ni service externe.
 * http  : page d'accueil des téléphones + page du jeu (réservée à la TV elle-même)
 * https : manette (gyroscope autorisé uniquement en https)
 * Il relaie les messages entre les manettes et le jeu sans les interpréter.
 */
public final class GameServer {
    public interface Assets {
        InputStream open(String path) throws IOException;
    }

    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final int MAX_BODY = 16384;
    private static final int MAX_CONNECTIONS = 48;

    private final Assets assets;
    private final File dir;
    private final Map<String, Pad> pads = new ConcurrentHashMap<>();
    private final AtomicInteger connections = new AtomicInteger();
    private volatile WsLink tv;
    private volatile boolean running;
    private volatile String ip = "";
    private ServerSocket http;
    private volatile ServerSocket https;
    private int httpPort;
    private volatile int httpsPort;

    /** Une manette : soit un WebSocket, soit des requêtes POST répétées (repli iPhone). */
    private static final class Pad {
        volatile WsLink link;
        volatile long lastPost;
        final ArrayDeque<String> queue = new ArrayDeque<>();
    }

    public GameServer(Assets assets, File dir) {
        this.assets = assets;
        this.dir = dir;
    }

    public int start(int wantedHttp, int wantedHttps) throws IOException {
        running = true;
        http = bind(wantedHttp);
        httpPort = http.getLocalPort();
        accept(http, false);
        ip = findIp();
        startHttps(wantedHttps);
        Thread watch = new Thread(new Runnable() {
            @Override public void run() { watch(); }
        }, "watch");
        watch.setDaemon(true);
        watch.start();
        return httpPort;
    }

    public void stop() {
        running = false;
        close(http);
        close(https);
        for (Pad p : pads.values()) {
            WsLink l = p.link;
            if (l != null) l.close();
        }
    }

    private void startHttps(int port) {
        try {
            String host = ip.isEmpty() ? "127.0.0.1" : ip;
            ServerSocket s = LocalCert.context(dir, host).getServerSocketFactory().createServerSocket();
            s.setReuseAddress(true);
            try {
                s.bind(new InetSocketAddress(port), 32);
            } catch (IOException busy) {
                s = LocalCert.context(dir, host).getServerSocketFactory().createServerSocket();
                s.bind(new InetSocketAddress(0), 32);
            }
            https = s;
            httpsPort = s.getLocalPort();
            accept(s, true);
        } catch (Exception e) {
            httpsPort = 0;
            System.err.println("https: " + e);
        }
    }

    /** Suit les changements de réseau et les manettes muettes. */
    private void watch() {
        while (running) {
            try {
                Thread.sleep(2000);
            } catch (InterruptedException e) {
                return;
            }
            String now = findIp();
            if (!now.isEmpty() && !now.equals(ip)) {
                ip = now;
                ServerSocket old = https;
                int port = httpsPort == 0 ? 8443 : httpsPort;
                close(old);
                startHttps(port);
            }
            long t = System.currentTimeMillis();
            for (Map.Entry<String, Pad> e : pads.entrySet()) {
                Pad p = e.getValue();
                if (p.link == null && p.lastPost > 0 && t - p.lastPost > 4000) {
                    p.lastPost = 0;
                    if (pads.remove(e.getKey(), p)) toTv(e.getKey(), "{\"t\":\"off\"}");
                }
            }
        }
    }

    private static ServerSocket bind(int port) throws IOException {
        for (int i = 0; i < 10; i++) {
            ServerSocket s = new ServerSocket();
            s.setReuseAddress(true);
            try {
                s.bind(new InetSocketAddress(port + i), 32);
                return s;
            } catch (IOException e) {
                close(s);
            }
        }
        ServerSocket s = new ServerSocket();
        s.bind(new InetSocketAddress(0), 32);
        return s;
    }

    /** Adresse de la TV sur le réseau local : Wi-Fi ou câble, jamais VPN ni réseau mobile en priorité. */
    static String findIp() {
        String best = "";
        int bestScore = -1;
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp() || n.isLoopback()) continue;
                String name = n.getName();
                for (InetAddress a : Collections.list(n.getInetAddresses())) {
                    if (!(a instanceof Inet4Address) || a.isLoopbackAddress() || a.isLinkLocalAddress()) continue;
                    int score = a.isSiteLocalAddress() ? 2 : 0;
                    if (name.startsWith("wlan") || name.startsWith("eth")) score += 4;
                    if (name.startsWith("tun") || name.startsWith("ppp") || name.startsWith("rmnet")) score -= 3;
                    if (score > bestScore) {
                        bestScore = score;
                        best = a.getHostAddress();
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return best;
    }

    private void accept(final ServerSocket server, final boolean secure) {
        Thread t = new Thread(new Runnable() {
            @Override public void run() {
                while (running && !server.isClosed()) {
                    try {
                        final Socket s = server.accept();
                        if (connections.incrementAndGet() > MAX_CONNECTIONS) {
                            connections.decrementAndGet();
                            close(s);
                            continue;
                        }
                        Thread c = new Thread(new Runnable() {
                            @Override public void run() {
                                try {
                                    serve(s, secure);
                                } catch (Exception ignored) {
                                } finally {
                                    connections.decrementAndGet();
                                    close(s);
                                }
                            }
                        }, "client");
                        c.setDaemon(true);
                        c.start();
                    } catch (IOException e) {
                        if (server.isClosed()) return;
                    }
                }
            }
        }, secure ? "https" : "http");
        t.setDaemon(true);
        t.start();
    }

    private void serve(Socket s, boolean secure) throws Exception {
        s.setTcpNoDelay(true);
        s.setSoTimeout(15000);
        BufferedInputStream in = new BufferedInputStream(s.getInputStream(), 4096);
        OutputStream out = new BufferedOutputStream(s.getOutputStream(), 8192);
        boolean local = s.getInetAddress().isLoopbackAddress();
        while (running) {
            String line = readLine(in);
            if (line == null || line.isEmpty()) return;
            String[] req = line.split(" ");
            if (req.length < 2) return;
            Map<String, String> head = new HashMap<>();
            for (String h = readLine(in); h != null && !h.isEmpty(); h = readLine(in)) {
                int c = h.indexOf(':');
                if (c > 0) head.put(h.substring(0, c).trim().toLowerCase(), h.substring(c + 1).trim());
                if (head.size() > 60) return;
            }
            String path = req[1];
            String query = "";
            int q = path.indexOf('?');
            if (q >= 0) {
                query = path.substring(q + 1);
                path = path.substring(0, q);
            }
            if ("websocket".equalsIgnoreCase(head.get("upgrade"))) {
                webSocket(s, in, out, head, path, query, local);
                return;
            }
            if (req[0].equals("POST")) {
                int len = 0;
                try {
                    len = Integer.parseInt(String.valueOf(head.get("content-length")));
                } catch (NumberFormatException ignored) {
                }
                if (len < 0 || len > MAX_BODY) return;
                byte[] body = new byte[len];
                readFully(in, body, len);
                post(out, path, query, new String(body, UTF8));
            } else {
                get(out, path, secure, local);
            }
            if ("close".equalsIgnoreCase(head.get("connection"))) return;
        }
    }

    private void get(OutputStream out, String path, boolean secure, boolean local) throws IOException {
        if (path.equals("/info")) {
            String j = "{\"ip\":\"" + ip + "\",\"http\":" + httpPort + ",\"https\":" + httpsPort + "}";
            send(out, 200, "application/json", j.getBytes(UTF8), true);
            return;
        }
        if (path.equals("/ping")) {
            send(out, 200, "text/plain", "ok".getBytes(UTF8), true);
            return;
        }
        String file;
        if (path.equals("/")) file = secure ? "pad/pad.html" : "pad/accueil.html";
        else file = path.substring(1);
        boolean allowed = file.matches("[a-zA-Z0-9_./-]+") && !file.contains("..")
                && (file.startsWith("pad/") || file.startsWith("lib/") || (local && file.startsWith("tv/")));
        if (!allowed) {
            send(out, 404, "text/plain", "404".getBytes(UTF8), true);
            return;
        }
        byte[] data;
        try (InputStream in = assets.open(file)) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            for (int n; (n = in.read(buf)) > 0; ) b.write(buf, 0, n);
            data = b.toByteArray();
        } catch (IOException e) {
            send(out, 404, "text/plain", "404".getBytes(UTF8), true);
            return;
        }
        send(out, 200, mime(file), data, !file.startsWith("lib/"));
    }

    private static String mime(String f) {
        if (f.endsWith(".html")) return "text/html; charset=utf-8";
        if (f.endsWith(".js")) return "text/javascript; charset=utf-8";
        if (f.endsWith(".css")) return "text/css; charset=utf-8";
        if (f.endsWith(".woff2")) return "font/woff2";
        if (f.endsWith(".png")) return "image/png";
        if (f.endsWith(".webp")) return "image/webp";
        if (f.endsWith(".m4a")) return "audio/mp4";
        if (f.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private static void send(OutputStream out, int code, String type, byte[] data, boolean fresh) throws IOException {
        String h = "HTTP/1.1 " + code + (code == 200 ? " OK" : " Not Found") + "\r\nContent-Type: " + type
                + "\r\nContent-Length: " + data.length
                + "\r\nCache-Control: " + (fresh ? "no-store" : "max-age=86400")
                + "\r\nX-Content-Type-Options: nosniff"
                + "\r\nConnection: keep-alive\r\n\r\n";
        out.write(h.getBytes(UTF8));
        out.write(data);
        out.flush();
    }

    // Repli sans WebSocket : la manette envoie ses messages (un par ligne) et reçoit les siens en réponse.
    private void post(OutputStream out, String path, String query, String body) throws IOException {
        String id = padId(query);
        if (!path.equals("/io") || id == null) {
            send(out, 404, "text/plain", new byte[0], true);
            return;
        }
        Pad p = pad(id);
        boolean first = p.link == null && p.lastPost == 0;
        p.lastPost = System.currentTimeMillis();
        if (first) toTv(id, "{\"t\":\"on\"}");
        for (String m : body.split("\n")) if (!m.isEmpty()) toTv(id, m);
        StringBuilder sb = new StringBuilder();
        synchronized (p.queue) {
            while (!p.queue.isEmpty()) sb.append(p.queue.poll()).append('\n');
        }
        send(out, 200, "text/plain; charset=utf-8", sb.toString().getBytes(UTF8), true);
    }

    private static String padId(String query) {
        String id = query.startsWith("id=") ? query.substring(3) : "";
        return id.matches("[a-z0-9]{8,24}") ? id : null;
    }

    private Pad pad(String id) {
        Pad p = pads.get(id);
        if (p != null) return p;
        Pad n = new Pad();
        p = ((ConcurrentHashMap<String, Pad>) pads).putIfAbsent(id, n);
        return p == null ? n : p;
    }

    private void toTv(String id, String msg) {
        WsLink t = tv;
        if (t != null) t.send(id + "|" + msg);
    }

    private void fromTv(String msg) {
        int c = msg.indexOf('|');
        if (c < 0) return;
        String id = msg.substring(0, c);
        String m = msg.substring(c + 1);
        if (id.equals("*")) for (Pad p : pads.values()) toPad(p, m);
        else {
            Pad p = pads.get(id);
            if (p != null) toPad(p, m);
        }
    }

    private static void toPad(Pad p, String m) {
        WsLink l = p.link;
        if (l != null) {
            l.send(m);
            return;
        }
        synchronized (p.queue) {
            if (p.queue.size() > 40) p.queue.poll();
            p.queue.add(m);
        }
    }

    private void webSocket(Socket s, InputStream in, OutputStream out, Map<String, String> head,
                           String path, String query, boolean local) throws Exception {
        String key = head.get("sec-websocket-key");
        boolean isTv = path.equals("/ws/tv") && local;
        String id = path.equals("/ws/pad") ? padId(query) : null;
        if (key == null || (!isTv && id == null)) {
            send(out, 404, "text/plain", new byte[0], true);
            return;
        }
        byte[] sha = MessageDigest.getInstance("SHA-1")
                .digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes("US-ASCII"));
        out.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                + "Sec-WebSocket-Accept: " + base64(sha) + "\r\n\r\n").getBytes(UTF8));
        out.flush();
        WsLink link = new WsLink(s, out);
        if (isTv) {
            s.setSoTimeout(0);
            WsLink old = tv;
            tv = link;
            if (old != null) old.close();
            for (String known : pads.keySet()) toTv(known, "{\"t\":\"on\"}");
            try {
                for (String m; (m = readFrame(in, link)) != null; ) fromTv(m);
            } finally {
                if (tv == link) tv = null;
            }
            return;
        }
        s.setSoTimeout(6000); // la manette envoie son état en continu
        Pad p = pad(id);
        WsLink old = p.link;
        p.link = link;
        p.lastPost = 0;
        if (old != null) old.close();
        toTv(id, "{\"t\":\"on\"}");
        try {
            for (String m; (m = readFrame(in, link)) != null; ) toTv(id, m);
        } finally {
            if (p.link == link) {
                p.link = null;
                pads.remove(id, p);
                toTv(id, "{\"t\":\"off\"}");
            }
        }
    }

    private static final class WsLink {
        private final Socket socket;
        private final OutputStream out;

        WsLink(Socket socket, OutputStream out) {
            this.socket = socket;
            this.out = out;
        }

        void send(String text) {
            frame(0x81, text.getBytes(UTF8));
        }

        synchronized void frame(int op, byte[] d) {
            try {
                out.write(op);
                if (d.length < 126) {
                    out.write(d.length);
                } else {
                    out.write(126);
                    out.write(d.length >> 8);
                    out.write(d.length & 0xFF);
                }
                out.write(d);
                out.flush();
            } catch (IOException e) {
                close();
            }
        }

        void close() {
            GameServer.close(socket);
        }
    }

    /** Lit un message texte complet ; null à la fermeture. */
    private static String readFrame(InputStream in, WsLink link) throws IOException {
        ByteArrayOutputStream msg = new ByteArrayOutputStream();
        while (true) {
            int b0 = in.read();
            int b1 = in.read();
            if (b0 < 0 || b1 < 0) return null;
            int op = b0 & 0x0F;
            long len = b1 & 0x7F;
            if (len == 126) len = (byteOf(in) << 8) | byteOf(in);
            else if (len == 127) return null;
            if (msg.size() + len > 65535) return null;
            byte[] mask = new byte[4];
            boolean masked = (b1 & 0x80) != 0;
            if (masked) readFully(in, mask, 4);
            byte[] d = new byte[(int) len];
            readFully(in, d, d.length);
            if (masked) for (int i = 0; i < d.length; i++) d[i] ^= mask[i & 3];
            if (op == 8) return null;
            if (op == 9) {
                link.frame(0x8A, d);
                continue;
            }
            if (op == 10) continue;
            msg.write(d);
            if ((b0 & 0x80) != 0) return new String(msg.toByteArray(), UTF8);
        }
    }

    private static int byteOf(InputStream in) throws IOException {
        int b = in.read();
        if (b < 0) throw new EOFException();
        return b;
    }

    private static void readFully(InputStream in, byte[] d, int len) throws IOException {
        for (int o = 0; o < len; ) {
            int n = in.read(d, o, len - o);
            if (n < 0) throw new EOFException();
            o += n;
        }
    }

    private static String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        for (int c; (c = in.read()) >= 0; ) {
            if (c == '\n') return new String(b.toByteArray(), UTF8);
            if (c != '\r') b.write(c);
            if (b.size() > 8192) return null;
        }
        return null;
    }

    private static String base64(byte[] d) {
        String abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < d.length; i += 3) {
            int v = (d[i] & 0xFF) << 16 | (i + 1 < d.length ? (d[i + 1] & 0xFF) << 8 : 0) | (i + 2 < d.length ? d[i + 2] & 0xFF : 0);
            sb.append(abc.charAt(v >> 18)).append(abc.charAt(v >> 12 & 63));
            sb.append(i + 1 < d.length ? abc.charAt(v >> 6 & 63) : '=').append(i + 2 < d.length ? abc.charAt(v & 63) : '=');
        }
        return sb.toString();
    }

    private static void close(ServerSocket s) {
        try {
            if (s != null) s.close();
        } catch (IOException ignored) {
        }
    }

    private static void close(Socket s) {
        try {
            if (s != null) s.close();
        } catch (IOException ignored) {
        }
    }
}
