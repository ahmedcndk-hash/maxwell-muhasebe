package com.maxwelltech.proforma;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Hatırlatma alarmları, günlük sürüm denetimi ve telefon yeniden başlatıldığında yeniden kurulum. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(final Context ctx, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (a == null) return;
        if (Notifier.ACTION_REMIND.equals(a)) {
            String id = intent.getStringExtra("id");
            Notifier.show(ctx, id == null ? "r" : id, intent.getStringExtra("title"), intent.getStringExtra("body"),
                    intent.getStringExtra("route"), Notifier.CH_REMIND, null);
        } else if (Notifier.ACTION_UPDATE.equals(a)) {
            final PendingResult pr = goAsync();
            new Thread(() -> {
                try {
                    Notifier.checkUpdate(ctx);
                } finally {
                    pr.finish();
                }
            }).start();
        } else if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
            Notifier.reschedule(ctx);
        }
    }
}
