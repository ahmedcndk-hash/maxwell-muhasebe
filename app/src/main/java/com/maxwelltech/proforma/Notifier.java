package com.maxwelltech.proforma;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Yerel bildirimler: uygulamanın hesapladığı hatırlatmalar (ödeme, çek, maaş, mali mühür)
 * AlarmManager ile zamanlanır; ayrıca günde iki kez GitHub'daki son sürüm denetlenir.
 * Sunucu gerektirmez.
 */
final class Notifier {
    static final String PREFS = "mw";
    static final String CH_REMIND = "remind";
    static final String CH_UPDATE = "update";
    static final String ACTION_REMIND = "com.maxwelltech.proforma.REMIND";
    static final String ACTION_UPDATE = "com.maxwelltech.proforma.UPDATE_CHECK";
    private static final int MAX = 60;

    private Notifier() {
    }

    static void ensureChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel r = new NotificationChannel(CH_REMIND, "Hatırlatmalar", NotificationManager.IMPORTANCE_DEFAULT);
        r.setDescription("Yaklaşan ödemeler, çek vadeleri, maaş günü ve mali mühür süresi");
        nm.createNotificationChannel(r);
        NotificationChannel u = new NotificationChannel(CH_UPDATE, "Güncellemeler", NotificationManager.IMPORTANCE_DEFAULT);
        u.setDescription("Yeni sürüm yayınlandığında");
        nm.createNotificationChannel(u);
    }

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    }

    private static Intent remindIntent(Context ctx, String id) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction(ACTION_REMIND);
        i.setData(Uri.parse("mw://remind/" + Uri.encode(id)));
        return i;
    }

    /** JSON: [{id, at (ms), title, body, route}] — öncekilerin hepsini iptal edip yenilerini kurar. */
    static void scheduleAll(Context ctx, String json) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        String old = sp.getString("remIds", "");
        for (String id : old.split("\n")) {
            if (id.isEmpty()) continue;
            PendingIntent pi = PendingIntent.getBroadcast(ctx, 0, remindIntent(ctx, id), PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
            if (pi != null) {
                am.cancel(pi);
                pi.cancel();
            }
        }
        StringBuilder ids = new StringBuilder();
        JSONArray kept = new JSONArray();
        try {
            JSONArray arr = new JSONArray(json == null ? "[]" : json);
            long now = System.currentTimeMillis();
            for (int i = 0; i < arr.length() && kept.length() < MAX; i++) {
                JSONObject o = arr.getJSONObject(i);
                long at = o.optLong("at", 0);
                String id = o.optString("id", "");
                if (at <= now || id.isEmpty()) continue;
                Intent it = remindIntent(ctx, id);
                it.putExtra("id", id);
                it.putExtra("title", o.optString("title", "MaxWell"));
                it.putExtra("body", o.optString("body", ""));
                it.putExtra("route", o.optString("route", ""));
                PendingIntent pi = PendingIntent.getBroadcast(ctx, 0, it, flags());
                if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                else am.set(AlarmManager.RTC_WAKEUP, at, pi);
                ids.append(id).append('\n');
                kept.put(o);
            }
        } catch (Exception ignored) {
        }
        sp.edit().putString("remIds", ids.toString()).putString("remJson", kept.toString()).apply();
    }

    /** Telefon yeniden başladığında ya da uygulama güncellendiğinde kayıtlı hatırlatmaları yeniden kurar. */
    static void reschedule(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        scheduleAll(ctx, sp.getString("remJson", "[]"));
        scheduleUpdateCheck(ctx);
    }

    static void scheduleUpdateCheck(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction(ACTION_UPDATE);
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 1, i, flags());
        am.setInexactRepeating(AlarmManager.RTC, System.currentTimeMillis() + 20 * 60 * 1000L, AlarmManager.INTERVAL_HALF_DAY, pi);
    }

    static boolean allowed(Context ctx) {
        if (Build.VERSION.SDK_INT >= 33 && ctx.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    @SuppressWarnings("deprecation")
    static void show(Context ctx, String id, String title, String body, String route, String channel, Intent tapIntent) {
        if (!allowed(ctx)) return;
        ensureChannels(ctx);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        Intent open = tapIntent;
        PendingIntent cpi;
        if (open == null) {
            open = new Intent(ctx, MainActivity.class);
            open.putExtra("route", route == null ? "" : route);
            open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        } else {
            open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        }
        cpi = PendingIntent.getActivity(ctx, id.hashCode(), open, flags());
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, channel) : new Notification.Builder(ctx);
        b.setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setColor(0xFF8A7E00)
                .setAutoCancel(true)
                .setContentIntent(cpi);
        nm.notify(id.hashCode(), b.build());
    }

    // ----- sürüm denetimi -----
    private static String readAll(InputStream in) throws Exception {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            String line;
            while ((line = r.readLine()) != null) sb.append(line).append('\n');
        }
        return sb.toString();
    }

    static int[] parts(String v) {
        String[] p = (v == null ? "" : v.replaceFirst("^[vV]", "")).split("\\.");
        int[] o = new int[3];
        for (int i = 0; i < 3 && i < p.length; i++) {
            try {
                o[i] = Integer.parseInt(p[i].replaceAll("[^0-9]", ""));
            } catch (Exception ignored) {
            }
        }
        return o;
    }

    static boolean newer(String a, String b) {
        int[] x = parts(a), y = parts(b);
        for (int i = 0; i < 3; i++) if (x[i] != y[i]) return x[i] > y[i];
        return false;
    }

    /** Arka planda çağrılır (ana iş parçacığında değil). */
    static void checkUpdate(Context ctx) {
        try {
            JSONObject build = new JSONObject(readAll(ctx.getAssets().open("www/build.json")));
            String repo = build.optString("repo", "");
            if (repo.isEmpty()) return;
            String cur = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0).versionName;
            HttpURLConnection c = (HttpURLConnection) new URL("https://api.github.com/repos/" + repo + "/releases/latest").openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(15000);
            c.setRequestProperty("Accept", "application/vnd.github+json");
            c.setRequestProperty("User-Agent", "MaxWell-OnMuhasebe");
            if (c.getResponseCode() != 200) return;
            String latest = new JSONObject(readAll(c.getInputStream())).optString("tag_name", "").replaceFirst("^[vV]", "");
            c.disconnect();
            SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            if (latest.isEmpty() || !newer(latest, cur) || latest.equals(sp.getString("updNotified", ""))) return;
            Intent dl = new Intent(Intent.ACTION_VIEW, Uri.parse("https://github.com/" + repo + "/releases/latest/download/MaxWell-OnMuhasebe.apk"));
            show(ctx, "upd" + latest, "Yeni sürüm hazır: " + latest,
                    "MaxWell Ön Muhasebe güncellemesini indirmek için dokunun. İndirilen dosyayı açıp Güncelle'yi seçin.", null, CH_UPDATE, dl);
            sp.edit().putString("updNotified", latest).apply();
        } catch (Exception ignored) {
        }
    }
}
