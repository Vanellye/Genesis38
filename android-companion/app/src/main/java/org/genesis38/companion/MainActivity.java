package org.genesis38.companion;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public final class MainActivity extends Activity {
    private static final String LATEST_RELEASE_API =
        "https://api.github.com/repos/Vanellye/Genesis38/releases/latest";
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
        status.setText("Your companion stays under your control. Enable overlay permission to show the pet above other apps.");
        root.addView(status);

        Button enable = new Button(this);
        enable.setText("Enable floating companion");
        enable.setOnClickListener(v -> {
            if (!Settings.canDrawOverlays(this)) {
                Intent permission = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + getPackageName()));
                startActivity(permission);
            } else {
                startCompanionService();
            }
        });
        root.addView(enable);

        Button stop = new Button(this);
        stop.setText("Stop floating companion");
        stop.setOnClickListener(v -> stopService(new Intent(this, CompanionOverlayService.class)));
        root.addView(stop);

        Button updates = new Button(this);
        updates.setText("Check for updates");
        updates.setOnClickListener(v -> checkForUpdates());
        root.addView(updates);

        TextView version = new TextView(this);
        version.setText("Installed version " + BuildConfig.VERSION_NAME);
        root.addView(version);
        setContentView(root);
    }

    @Override protected void onResume() {
        super.onResume();
        if (status != null && Settings.canDrawOverlays(this))
            status.setText("Overlay permission enabled. Tap Enable floating companion to start.");
    }

    private void startCompanionService() {
        Intent intent = new Intent(this, CompanionOverlayService.class);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent); else startService(intent);
        status.setText("Companion service requested. Use the floating pet bubble to open care controls.");
    }

    private void checkForUpdates() {
        status.setText("Checking the official Genesis38 release feed…");
        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                connection = (HttpURLConnection) new URL(LATEST_RELEASE_API).openConnection();
                connection.setRequestMethod("GET");
                connection.setConnectTimeout(8000);
                connection.setReadTimeout(8000);
                connection.setRequestProperty("Accept", "application/vnd.github+json");
                connection.setRequestProperty("User-Agent", "Genesis38-Companion");
                int code = connection.getResponseCode();
                if (code != 200) throw new IllegalStateException("Release service returned HTTP " + code);
                StringBuilder body = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(connection.getInputStream()))) {
                    String line;
                    while ((line = reader.readLine()) != null) body.append(line);
                }
                JSONObject release = new JSONObject(body.toString());
                String tag = release.optString("tag_name", "");
                String page = release.optString("html_url", "https://github.com/Vanellye/Genesis38/releases/latest");
                if (tag.isEmpty()) throw new IllegalStateException("Latest release has no version tag");
                runOnUiThread(() -> showUpdateResult(tag, page));
            } catch (Exception error) {
                runOnUiThread(() -> status.setText("Update check unavailable: " + error.getMessage()
                    + ". You can also visit github.com/Vanellye/Genesis38/releases."));
            } finally {
                if (connection != null) connection.disconnect();
            }
        }).start();
    }

    private void showUpdateResult(String latestTag, String releasePage) {
        String latest = latestTag.startsWith("v") ? latestTag.substring(1) : latestTag;
        if (latest.equals(BuildConfig.VERSION_NAME)) {
            status.setText("You are running the latest published version (" + latestTag + ").");
            new AlertDialog.Builder(this).setTitle("Up to date")
                .setMessage("Genesis38 Companion " + latestTag + " is already installed.")
                .setPositiveButton("OK", null).show();
            return;
        }
        status.setText("Update available: " + latestTag);
        new AlertDialog.Builder(this).setTitle("Genesis38 update available")
            .setMessage("Installed: " + BuildConfig.VERSION_NAME + "\nAvailable: " + latestTag
                + "\n\nOpen the official release page to download and install the update. Android will ask you to confirm installation.")
            .setNegativeButton("Later", null)
            .setPositiveButton("View update", (dialog, which) ->
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(releasePage))))
            .show();
    }
}
