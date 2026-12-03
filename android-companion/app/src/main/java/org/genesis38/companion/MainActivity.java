package org.genesis38.companion;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public final class MainActivity extends Activity {
    private TextView status;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(32, 48, 32, 32);
        TextView title = new TextView(this);
        title.setText("Genesis38 Companion");
        title.setTextSize(26);
        root.addView(title);
        status = new TextView(this);
        status.setText("Enable display-over-other-apps permission to let your chosen pet float above other apps. You control when it runs.");
        root.addView(status);
        Button enable = new Button(this);
        enable.setText("Enable floating companion");
        enable.setOnClickListener(v -> {
            if (!Settings.canDrawOverlays(this)) {
                Intent permission = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getPackageName()));
                startActivity(permission);
            } else {
                startService();
            }
        });
        root.addView(enable);
        Button stop = new Button(this);
        stop.setText("Stop floating companion");
        stop.setOnClickListener(v -> stopService(new Intent(this, CompanionOverlayService.class)));
        root.addView(stop);
        setContentView(root);
    }
    @Override protected void onResume() {
        super.onResume();
        if (status != null && Settings.canDrawOverlays(this))
            status.setText("Overlay permission enabled. Tap Enable floating companion to start.");
    }
    private void startService() {
        Intent intent = new Intent(this, CompanionOverlayService.class);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent); else startService(intent);
        status.setText("Companion service requested. Use the floating pet bubble to open care controls.");
    }
}
