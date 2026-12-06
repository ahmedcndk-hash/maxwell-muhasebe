package com.maxwelltech.proforma;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.app.NotificationManager;
import android.os.Handler;
import android.os.Looper;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * MaxWell Ön Muhasebe: the web app in assets/www, served from a secure https origin
 * (https://appassets.androidplatform.net) so Firebase sign-in and storage work normally.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/assets/www/index.html";
    private static final int FILE_REQUEST = 4201;
    private static final int CAM_REQUEST = 4202;
    private static final int NOTIF_REQUEST = 4203;
    private Uri camUri;
    private String pendingRoute;
    private boolean pageReady;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(0xFF202020);
        getWindow().setNavigationBarColor(0xFF202020);

        web = new WebView(this);
        web.setBackgroundColor(0xFF1B1B1A);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(true);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                pageReady = true;
                deliverRoute();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (ActivityNotFoundException ignored) {
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    if (params.isCaptureEnabled()) {
                        File dir = new File(getCacheDir(), "cam");
                        if (!dir.exists()) dir.mkdirs();
                        File f = new File(dir, "fis_" + System.currentTimeMillis() + ".jpg");
                        camUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                        Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        cam.putExtra(MediaStore.EXTRA_OUTPUT, camUri);
                        cam.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(cam, CAM_REQUEST);
                        return true;
                    }
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    String[] mimes = mimesOf(params.getAcceptTypes());
                    if (mimes.length > 0) i.putExtra(Intent.EXTRA_MIME_TYPES, mimes);
                    if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(Intent.createChooser(i, "Dosya seçin"), FILE_REQUEST);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        pendingRoute = getIntent() != null ? getIntent().getStringExtra("route") : null;
        Notifier.ensureChannels(this);
        Notifier.scheduleUpdateCheck(this);
        web.loadUrl(START_URL);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_REQUEST || requestCode == CAM_REQUEST) {
            if (fileCallback != null) {
                Uri[] result = null;
                if (resultCode == RESULT_OK) {
                    if (requestCode == CAM_REQUEST) {
                        result = camUri != null ? new Uri[]{camUri} : null;
                    } else if (data != null) {
                        List<Uri> list = new ArrayList<>();
                        ClipData clip = data.getClipData();
                        if (clip != null) {
                            for (int i = 0; i < clip.getItemCount(); i++) list.add(clip.getItemAt(i).getUri());
                        } else if (data.getData() != null) {
                            list.add(data.getData());
                        }
                        if (!list.isEmpty()) result = list.toArray(new Uri[0]);
                    }
                }
                fileCallback.onReceiveValue(result);
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    private static String[] mimesOf(String[] accept) {
        List<String> out = new ArrayList<>();
        if (accept != null) {
            for (String a : accept) {
                if (a == null) continue;
                for (String t : a.split(",")) {
                    String x = t.trim().toLowerCase();
                    if (x.isEmpty()) continue;
                    if (x.equals(".pdf")) x = "application/pdf";
                    else if (x.equals(".xml")) { out.add("application/xml"); x = "text/xml"; }
                    else if (x.equals(".html") || x.equals(".htm")) x = "text/html";
                    else if (x.equals(".json")) { out.add("application/octet-stream"); out.add("text/plain"); x = "application/json"; }
                    else if (x.startsWith(".")) return new String[0];
                    if (!out.contains(x)) out.add(x);
                }
            }
        }
        return out.toArray(new String[0]);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String r = intent != null ? intent.getStringExtra("route") : null;
        if (r != null) {
            pendingRoute = r;
            deliverRoute();
        }
    }

    private void deliverRoute() {
        if (!pageReady || pendingRoute == null || web == null) return;
        final String r = pendingRoute.replaceAll("[^A-Za-z0-9:_-]", "");
        pendingRoute = null;
        web.evaluateJavascript("window.__openRoute?window.__openRoute('" + r + "'):(window.__pendRoute='" + r + "')", null);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        if (web != null) web.evaluateJavascript("window.__sysTheme&&window.__sysTheme()", null);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == NOTIF_REQUEST && web != null) {
            web.evaluateJavascript("window.__notifPerm&&window.__notifPerm()", null);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(window.__back&&window.__back())?'1':'0'", value -> {
            if (!"\"1\"".equals(value)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /** Called from the page as window.AndroidBridge. */
    private class Bridge {
        @JavascriptInterface
        public String saveFile(String name, String base64, String mime) {
            try {
                byte[] data = Base64.decode(base64, Base64.DEFAULT);
                String safe = name.replaceAll("[\\\\/:*?\"<>|]", "_");
                final Uri uri;
                String where;
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, safe);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/MaxWell");
                    uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return "err:Dosya oluşturulamadı";
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                        if (os == null) return "err:Dosya yazılamadı";
                        os.write(data);
                    }
                    where = "İndirilenler/MaxWell";
                } else {
                    File dir = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "MaxWell");
                    if (!dir.exists() && !dir.mkdirs()) return "err:Klasör oluşturulamadı";
                    File f = new File(dir, safe);
                    try (FileOutputStream os = new FileOutputStream(f)) {
                        os.write(data);
                    }
                    uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    where = f.getAbsolutePath();
                }
                runOnUiThread(() -> share(uri, mime));
                return "ok:" + where;
            } catch (Exception e) {
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public void print(String jobName) {
            final String job = (jobName == null || jobName.isEmpty()) ? "Proforma" : jobName;
            runOnUiThread(() -> {
                PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter adapter = web.createPrintDocumentAdapter(job);
                PrintAttributes attrs = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .build();
                pm.print(job, adapter, attrs);
            });
        }

        @JavascriptInterface
        public boolean isNight() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface
        public void setDark(final boolean dark) {
            runOnUiThread(() -> applyBars(dark));
        }

        @JavascriptInterface
        public String notifyPermission() {
            if (Build.VERSION.SDK_INT >= 33) {
                if (checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED) return "granted";
                return prefs().getBoolean("notifAsked", false) ? "denied" : "default";
            }
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            return nm == null || nm.areNotificationsEnabled() ? "granted" : "denied";
        }

        @JavascriptInterface
        public void requestNotify() {
            if (Build.VERSION.SDK_INT >= 33) {
                prefs().edit().putBoolean("notifAsked", true).apply();
                runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, NOTIF_REQUEST));
            }
        }

        @JavascriptInterface
        public void schedule(String json) {
            Notifier.scheduleAll(MainActivity.this, json);
        }

        @JavascriptInterface
        public void notifyNow(String title, String body, String route) {
            Notifier.show(MainActivity.this, "now" + System.currentTimeMillis(), title, body, route, Notifier.CH_REMIND, null);
        }

        /** TCMB günlük kurlarını arka planda okur; sonucu window.__tcmbCb(xml, hata) ile sayfaya verir. */
        @JavascriptInterface
        public void fetchTcmb() {
            new Thread(() -> {
                String xml = null, err = null;
                try {
                    java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL("https://www.tcmb.gov.tr/kurlar/today.xml").openConnection();
                    c.setConnectTimeout(15000);
                    c.setReadTimeout(15000);
                    c.setRequestProperty("User-Agent", "Mozilla/5.0 (Android) MaxWell-OnMuhasebe");
                    if (c.getResponseCode() == 200) {
                        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                        try (java.io.InputStream in = c.getInputStream()) {
                            byte[] buf = new byte[8192];
                            int n;
                            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                        }
                        xml = new String(bo.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
                    } else {
                        err = "HTTP " + c.getResponseCode();
                    }
                    c.disconnect();
                } catch (Exception e) {
                    err = e.getClass().getSimpleName();
                }
                final String js = "window.__tcmbCb&&window.__tcmbCb(" + (xml == null ? "null" : org.json.JSONObject.quote(xml)) + "," + org.json.JSONObject.quote(err == null ? "" : err) + ")";
                runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
            }).start();
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (ActivityNotFoundException ignored) {
                }
            });
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "";
            }
        }
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(Notifier.PREFS, MODE_PRIVATE);
    }

    @SuppressWarnings("deprecation")
    private void applyBars(boolean dark) {
        int bar = dark ? 0xFF111111 : 0xFFF3F4F0;
        // Alt sistem çubuğu, uygulamanın alt menüsüyle aynı renkte olsun
        int nav = dark ? 0xFF1A1A19 : (Build.VERSION.SDK_INT >= 26 ? 0xFFFFFFFF : 0xFF202020);
        getWindow().setStatusBarColor(bar);
        getWindow().setNavigationBarColor(nav);
        View d = getWindow().getDecorView();
        int f = d.getSystemUiVisibility();
        int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
        d.setSystemUiVisibility(dark ? (f & ~light) : (f | light));
        web.setBackgroundColor(bar);
    }

    private void share(Uri uri, String mime) {
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType(mime);
        send.putExtra(Intent.EXTRA_STREAM, uri);
        send.setClipData(ClipData.newRawUri("", uri));
        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            startActivity(Intent.createChooser(send, "Paylaş / kaydet"));
        } catch (ActivityNotFoundException ignored) {
        }
    }
}
