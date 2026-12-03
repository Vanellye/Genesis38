package org.genesis38.companion;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.provider.Settings;
import java.util.Locale;

public final class CompanionOverlayService extends Service {
    private static final String CHANNEL = "genesis38_companion";
    private WindowManager window;
    private View bubble;
    private View panel;
    private WindowManager.LayoutParams bubbleParams;
    private int hunger = 70, happiness = 70, clean = 70, energy = 70, wisdom = 0, treats = 0;
    private TextView status;

    @Override public void onCreate() {
        super.onCreate();
        createChannel();
        Notification notification = new Notification.Builder(this, CHANNEL)
            .setContentTitle("Genesis38 companion is active")
            .setContentText("Tap the floating pet to open care controls.")
            .setSmallIcon(android.R.drawable.ic_menu_info_details)
            .setOngoing(true).build();
        startForeground(38, notification);
        if (!Settings.canDrawOverlays(this)) { stopSelf(); return; }
        window = (WindowManager) getSystemService(WINDOW_SERVICE);
        showBubble();
    }
    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CHANNEL, "Genesis38 Companion",
                NotificationManager.IMPORTANCE_LOW);
            ((NotificationManager)getSystemService(Context.NOTIFICATION_SERVICE)).createNotificationChannel(c);
        }
    }
    private WindowManager.LayoutParams params(int w, int h) {
        int type = Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY :
            WindowManager.LayoutParams.TYPE_PHONE;
        return new WindowManager.LayoutParams(w, h, type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT);
    }
    private TextView text(String value, int size) {
        TextView t = new TextView(this); t.setText(value); t.setTextSize(size);
        t.setTextColor(0xff173b2a); t.setPadding(12, 8, 12, 8); return t;
    }
    private void showBubble() {
        TextView b = text("✦", 26); b.setTextColor(0xffffffff); b.setGravity(Gravity.CENTER);
        b.setBackgroundColor(0xff236b4b);
        bubbleParams = params(64, 64); bubbleParams.gravity = Gravity.TOP | Gravity.END;
        bubbleParams.x = 12; bubbleParams.y = 240;
        b.setOnClickListener(v -> togglePanel());
        b.setOnTouchListener(new View.OnTouchListener() {
            private int sx, sy, wx, wy; private long down;
            @Override public boolean onTouch(View v, MotionEvent e) {
                if (e.getAction()==MotionEvent.ACTION_DOWN) { sx=(int)e.getRawX(); sy=(int)e.getRawY(); wx=bubbleParams.x; wy=bubbleParams.y; down=System.currentTimeMillis(); return false; }
                if (e.getAction()==MotionEvent.ACTION_MOVE) {
                    bubbleParams.x=Math.max(0,wx+sx-(int)e.getRawX());
                    bubbleParams.y=Math.max(0,wy+(int)e.getRawY()-sy);
                    window.updateViewLayout(bubble,bubbleParams); return true;
                }
                return false;
            }
        });
        bubble=b; window.addView(bubble,bubbleParams);
    }
    private void togglePanel() {
        if (panel != null) { window.removeView(panel); panel=null; return; }
        LinearLayout box = new LinearLayout(this); box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(14,14,14,14); box.setBackgroundColor(0xffe6f2e8);
        box.addView(text("Genesis38 · Lûmi",20));
        status=text(summary(),14); box.addView(status);
        LinearLayout actions=new LinearLayout(this); actions.setOrientation(LinearLayout.VERTICAL);
        addAction(actions,"Feed",()->{hunger=clamp(hunger+24);happiness=clamp(happiness+5);});
        addAction(actions,"Pamper / groom",()->{clean=clamp(clean+28);happiness=clamp(happiness+10);});
        addAction(actions,"Play",()->{happiness=clamp(happiness+22);energy=clamp(energy-12);});
        addAction(actions,"Rest",()->energy=clamp(energy+25));
        addAction(actions,"Teach / explore",()->{wisdom=clamp(wisdom+3);happiness=clamp(happiness+4);});
        addAction(actions,"Give moonberry treat",()->{treats++;hunger=clamp(hunger+10);happiness=clamp(happiness+12);});
        addAction(actions,"Give crunchy carrot",()->{treats++;hunger=clamp(hunger+10);happiness=clamp(happiness+12);});
        addAction(actions,"Give honey-oat biscuit",()->{treats++;hunger=clamp(hunger+10);happiness=clamp(happiness+12);});
        addAction(actions,"Close",()->{if(panel!=null){window.removeView(panel);panel=null;}});
        box.addView(actions);
        panel=box; WindowManager.LayoutParams p=params(280,WindowManager.LayoutParams.WRAP_CONTENT);
        p.gravity=Gravity.TOP|Gravity.END;p.x=12;p.y=315;window.addView(panel,p);
    }
    private void addAction(LinearLayout parent,String label,Runnable action) {
        Button b=new Button(this);b.setText(label);b.setOnClickListener(v->{action.run();if(status!=null)status.setText(summary());});
        parent.addView(b);
    }
    private String summary() {
        return String.format(Locale.US,"Hunger %d%% · Happiness %d%% · Clean %d%% · Energy %d%% · Wisdom %d%% · Treats %d",hunger,happiness,clean,energy,wisdom,treats);
    }
    private int clamp(int n){return Math.max(0,Math.min(100,n));}
    @Override public int onStartCommand(Intent intent,int flags,int startId){return START_STICKY;}
    @Override public void onDestroy(){if(window!=null){if(panel!=null)window.removeView(panel);if(bubble!=null)window.removeView(bubble);}super.onDestroy();}
    @Override public IBinder onBind(Intent intent){return null;}
}
