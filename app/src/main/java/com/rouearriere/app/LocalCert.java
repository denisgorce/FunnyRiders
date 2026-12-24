package com.rouearriere.app;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.math.BigInteger;
import java.net.InetAddress;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.SecureRandom;
import java.security.Signature;
import java.security.cert.Certificate;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.security.spec.ECGenParameterSpec;
import java.text.SimpleDateFormat;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

import javax.net.ssl.KeyManagerFactory;
import javax.net.ssl.SSLContext;

/**
 * Certificat HTTPS autosigné, généré sur la TV au premier lancement.
 * Le HTTPS est obligatoire : les navigateurs bloquent le gyroscope en http.
 * La clé privée reste dans le stockage privé de l'application.
 */
final class LocalCert {
    private static final String ALIAS = "tv";
    private static final long DAY = 86400000L;

    private LocalCert() {}

    static SSLContext context(File dir, String ip) throws Exception {
        File file = new File(dir, "tv-cert.p12");
        char[] pass = dir.getAbsolutePath().toCharArray(); // exigé par le format ; le fichier est déjà privé
        KeyStore ks = load(file, pass, ip);
        if (ks == null) {
            ks = create(pass, ip);
            try (FileOutputStream out = new FileOutputStream(file)) {
                ks.store(out, pass);
            }
        }
        KeyManagerFactory kmf = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
        kmf.init(ks, pass);
        SSLContext ctx = SSLContext.getInstance("TLS");
        ctx.init(kmf.getKeyManagers(), null, new SecureRandom());
        return ctx;
    }

    private static KeyStore load(File file, char[] pass, String ip) {
        if (!file.exists()) return null;
        try (FileInputStream in = new FileInputStream(file)) {
            KeyStore ks = KeyStore.getInstance("PKCS12");
            ks.load(in, pass);
            X509Certificate c = (X509Certificate) ks.getCertificate(ALIAS);
            if (c == null || c.getNotAfter().getTime() < System.currentTimeMillis() + 7 * DAY) return null;
            Collection<List<?>> sans = c.getSubjectAlternativeNames();
            if (sans != null) for (List<?> san : sans) if (ip.equals(String.valueOf(san.get(1)))) return ks;
        } catch (Exception ignored) {
        }
        return null;
    }

    private static KeyStore create(char[] pass, String ip) throws Exception {
        KeyPairGenerator gen = KeyPairGenerator.getInstance("EC");
        gen.initialize(new ECGenParameterSpec("secp256r1"), new SecureRandom());
        KeyPair pair = gen.generateKeyPair();
        X509Certificate cert = selfSigned(pair, ip);
        KeyStore ks = KeyStore.getInstance("PKCS12");
        ks.load(null, pass);
        PrivateKey key = pair.getPrivate();
        ks.setKeyEntry(ALIAS, key, pass, new Certificate[]{cert});
        return ks;
    }

    private static X509Certificate selfSigned(KeyPair pair, String ip) throws Exception {
        byte[] ecdsaSha256 = seq(oid(1, 2, 840, 10045, 4, 3, 2));
        byte[] name = seq(tlv(0x31, seq(oid(2, 5, 4, 3), tlv(0x0C, "Roue Arriere TV".getBytes("UTF-8")))));
        long now = System.currentTimeMillis();
        byte[] validity = seq(time(now - 2 * DAY), time(now + 800 * DAY));
        byte[] san = seq(tlv(0x87, InetAddress.getByName(ip).getAddress()), tlv(0x82, "localhost".getBytes("US-ASCII")));
        byte[] ext = tlv(0xA3, seq(
                extension(oid(2, 5, 29, 17), false, san),
                extension(oid(2, 5, 29, 19), true, seq()),
                extension(oid(2, 5, 29, 15), true, tlv(0x03, new byte[]{7, (byte) 0x80})),
                extension(oid(2, 5, 29, 37), false, seq(oid(1, 3, 6, 1, 5, 5, 7, 3, 1)))));
        byte[] serial = new BigInteger(120, new SecureRandom()).add(BigInteger.ONE).toByteArray();
        byte[] tbs = seq(
                tlv(0xA0, tlv(0x02, new byte[]{2})),
                tlv(0x02, serial),
                ecdsaSha256, name, validity, name,
                pair.getPublic().getEncoded(),
                ext);
        Signature s = Signature.getInstance("SHA256withECDSA");
        s.initSign(pair.getPrivate());
        s.update(tbs);
        byte[] der = seq(tbs, ecdsaSha256, tlv(0x03, concat(new byte[]{0}, s.sign())));
        return (X509Certificate) CertificateFactory.getInstance("X.509")
                .generateCertificate(new ByteArrayInputStream(der));
    }

    // Mini encodeur DER
    private static byte[] extension(byte[] oid, boolean critical, byte[] value) throws IOException {
        byte[] octets = tlv(0x04, value);
        return critical ? seq(oid, tlv(0x01, new byte[]{(byte) 0xFF}), octets) : seq(oid, octets);
    }

    private static byte[] time(long t) throws IOException {
        SimpleDateFormat f = new SimpleDateFormat("yyMMddHHmmss'Z'", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        return tlv(0x17, f.format(new Date(t)).getBytes("US-ASCII"));
    }

    private static byte[] seq(byte[]... parts) throws IOException {
        return tlv(0x30, concat(parts));
    }

    private static byte[] concat(byte[]... parts) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        for (byte[] p : parts) o.write(p);
        return o.toByteArray();
    }

    private static byte[] tlv(int tag, byte[] v) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        o.write(tag);
        if (v.length < 128) {
            o.write(v.length);
        } else if (v.length < 256) {
            o.write(0x81);
            o.write(v.length);
        } else {
            o.write(0x82);
            o.write(v.length >> 8);
            o.write(v.length & 0xFF);
        }
        o.write(v);
        return o.toByteArray();
    }

    private static byte[] oid(int... n) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        o.write(n[0] * 40 + n[1]);
        for (int i = 2; i < n.length; i++) {
            int v = n[i];
            int shift = 28;
            boolean started = false;
            for (; shift > 0; shift -= 7) {
                int b = (v >> shift) & 0x7F;
                if (b != 0 || started) {
                    o.write(b | 0x80);
                    started = true;
                }
            }
            o.write(v & 0x7F);
        }
        return tlv(0x06, o.toByteArray());
    }
}
