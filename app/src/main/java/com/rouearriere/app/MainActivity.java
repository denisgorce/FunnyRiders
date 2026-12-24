package com.rouearriere.app;

import android.app.Activity;
import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.IOException;
import java.io.InputStream;

/** Écran du jeu sur la TV : une WebView plein écran, servie par le serveur local. */
public final class MainActivity extends Activity {
    private static GameServer server;
    private static int port;

    private final Handler main = new Handler(Looper.getMainLooper());
    private WebView web;
    private WifiManager.WifiLock wifi;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        try {
            web = new WebView(this);
        } catch (RuntimeException e) {
            Toast.makeText(this, "Android System WebView est absent ou en cours de mise à jour.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        prepareWeb();
        setContentView(web);
        hideBars();
        startServer();
    }

    private void prepareWeb() {
        web.setBackgroundColor(Color.rgb(31, 180, 196));
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setUseWideViewPort(true);
        web.addJavascriptInterface(new Bridge(), "TV");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"127.0.0.1".equals(r.getUrl().getHost());
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) main.postDelayed(new Runnable() {
                    @Override public void run() { load(); }
                }, 700);
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                recreate(); // mémoire insuffisante : on repart sur une vue neuve
                return true;
            }
        });
    }

    private void startServer() {
        if (server != null) {
            load();
            return;
        }
        final Context app = getApplicationContext();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    GameServer s = new GameServer(new GameServer.Assets() {
                        @Override public InputStream open(String path) throws IOException {
                            return app.getAssets().open(path);
                        }
                    }, app.getFilesDir());
                    port = s.start(8090, 8443);
                    server = s;
                    main.post(new Runnable() {
                        @Override public void run() { load(); }
                    });
                } catch (final IOException e) {
                    main.post(new Runnable() {
                        @Override public void run() {
                            Toast.makeText(app, "Serveur local impossible à démarrer : " + e.getMessage(), Toast.LENGTH_LONG).show();
                        }
                    });
                }
            }
        }, "demarrage").start();
    }

    private void load() {
        if (web != null && port > 0) web.loadUrl("http://127.0.0.1:" + port + "/tv/tv.html");
    }

    private final class Bridge {
        @JavascriptInterface
        public void quitter() {
            main.post(new Runnable() {
                @Override public void run() { finish(); }
            });
        }
    }

    private static String keyName(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_DPAD_UP: return "haut";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "bas";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "gauche";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "droite";
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_NUMPAD_ENTER:
            case KeyEvent.KEYCODE_BUTTON_A: return "ok";
            case KeyEvent.KEYCODE_BACK:
            case KeyEvent.KEYCODE_ESCAPE:
            case KeyEvent.KEYCODE_BUTTON_B: return "retour";
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_MENU:
            case KeyEvent.KEYCODE_BUTTON_START: return "pause";
            default: return null;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        final String k = keyName(e.getKeyCode());
        if (k == null || web == null) return super.dispatchKeyEvent(e);
        boolean arrow = !k.equals("ok") && !k.equals("retour") && !k.equals("pause");
        if (e.getAction() == KeyEvent.ACTION_DOWN && (e.getRepeatCount() == 0 || (arrow && e.getRepeatCount() % 3 == 0))) {
            web.evaluateJavascript("window.touche?(touche('" + k + "'),1):0", new ValueCallback<String>() {
                @Override public void onReceiveValue(String v) {
                    if (k.equals("retour") && !"1".equals(v)) finish(); // page non chargée
                }
            });
        }
        return true;
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            web.requestFocus();
            web.evaluateJavascript("window.auRetour&&auRetour()", null);
        }
        lockWifi();
    }

    @Override
    protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.enPause&&enPause()", null);
            web.onPause();
        }
        if (wifi != null && wifi.isHeld()) wifi.release();
        super.onPause();
    }

    /** Réduit la latence du Wi-Fi pendant le jeu. */
    @SuppressWarnings("deprecation")
    private void lockWifi() {
        try {
            if (wifi == null) {
                WifiManager m = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                if (m == null) return;
                wifi = m.createWifiLock(Build.VERSION.SDK_INT >= 29 ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                        : WifiManager.WIFI_MODE_FULL_HIGH_PERF, "RoueArriere");
                wifi.setReferenceCounted(false);
            }
            if (!wifi.isHeld()) wifi.acquire();
        } catch (RuntimeException ignored) {
        }
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
            web = null;
        }
        if (isFinishing() && server != null) {
            final GameServer old = server;
            server = null;
            port = 0;
            new Thread(new Runnable() {
                @Override public void run() { old.stop(); }
            }).start();
        }
        super.onDestroy();
    }
}
