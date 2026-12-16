package org.genesis38.companion;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.Locale;

public final class CompanionOverlayService extends Service {
    private static final String CHANNEL = "genesis38_companion";
    public static final String ACTION_SELECT_PET = "org.genesis38.companion.SELECT_PET";
    public static final String EXTRA_PET_ID = "pet_id";
    private static final String[] IDS = {"001","002","003","004","005","006","007","008","009","010","011","012","013","014","015","016","017","018","019","020","021","022","023","024","025","026","027","028","029","030","031","032","033","034","035","036","037","038"};
    private static final String[] NAMES = {"Lûmi","Auri","Solé","Eira","Luma","Elara","Halo","Veya","Pi","Geo","Tess","Axîs","Orin","Theta","SîS","Kairo","Sîra","Rune","Echo","Silk","Vox","Lyra","Quill","Aeth","Nôva","Muse","Iris","Nyx","Opal","Astra","Fae","Canis","Cora","Terra","Sage","Vale","Ember","Pax"};
    private static final String[] GROUPS = {"Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Architects","Architects","Architects","Architects","Architects","Architects","Architects","Architects","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Guardians","Guardians","Guardians","Guardians","Guardians","Guardians","Guardians"};
    private static final String[] ICONS = {"🦊","🐰","🦦","🦌","🐱","🦋","🐻","🐦","🦉","🐢","🦝","🦎","🐙","🐬","🦔","🦊","🐈","🦉","🦇","🦢","🐦","🐈","🦫","🦋","🦄","🦊","🐇","🐈‍⬛","🦌","🦋","🧚","🐺","🐻","🦌","🦉","🦊","🐉","🐕"};
    private WindowManager window;
    private View bubble, panel;
    private WindowManager.LayoutParams bubbleParams;
    private TextView status, petFace, petName;
    private int selected = 0;
    private int hunger=70, happiness=70, clean=70, energy=70, wisdom=0, treats=0;
    private boolean dragged;
    private int touchStartX, touchStartY, startWindowX, startWindowY;

    @Override public void onCreate() {
        super.onCreate();
        createChannel();
        Notification n = new Notification.Builder(this, CHANNEL)
            .setContentTitle("Genesis38 companion is active")
            .setContentText("Drag your companion anywhere. Tap for care and file actions.")
            .setSmallIcon(android.R.drawable.ic_menu_info_details).setOngoing(true).build();
        startForeground(38,n);
        if (!Settings.canDrawOverlays(this)) { stopSelf(); return; }
        window=(WindowManager)getSystemService(WINDOW_SERVICE);
        showBubble();
    }
    private void createChannel() {
        if(Build.VERSION.SDK_INT>=26) {
            NotificationChannel c=new NotificationChannel(CHANNEL,"Genesis38 Companion",NotificationManager.IMPORTANCE_LOW);
            ((NotificationManager)getSystemService(Context.NOTIFICATION_SERVICE)).createNotificationChannel(c);
        }
    }
    private WindowManager.LayoutParams params(int w,int h) {
        int type=Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE;
        return new WindowManager.LayoutParams(w,h,type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,PixelFormat.TRANSLUCENT);
    }
    private GradientDrawable shape(int color,int radius,int stroke) {
        GradientDrawable d=new GradientDrawable(); d.setColor(color); d.setCornerRadius(radius);
        d.setStroke(2,stroke); return d;
    }
    private TextView text(String value,int size,int color) {
        TextView t=new TextView(this); t.setText(value); t.setTextSize(size); t.setTextColor(color);
        t.setPadding(12,8,12,8); return t;
    }
    private void showBubble() {
        LinearLayout pet=new LinearLayout(this); pet.setOrientation(LinearLayout.VERTICAL); pet.setGravity(Gravity.CENTER);
        pet.setBackground(shape(0xfff6e8ff,64,0xffb98bd4)); pet.setElevation(12);
        petFace=text(ICONS[selected],29,0xff382548); petFace.setGravity(Gravity.CENTER);
        petName=text(NAMES[selected],10,0xff382548); petName.setGravity(Gravity.CENTER);
        pet.addView(petFace); pet.addView(petName);
        bubbleParams=params(82,86); bubbleParams.gravity=Gravity.TOP|Gravity.START; bubbleParams.x=20; bubbleParams.y=220;
        pet.setOnTouchListener((v,e)->{
            switch(e.getAction()) {
                case MotionEvent.ACTION_DOWN:
                    dragged=false; touchStartX=(int)e.getRawX(); touchStartY=(int)e.getRawY();
                    startWindowX=bubbleParams.x; startWindowY=bubbleParams.y; return true;
                case MotionEvent.ACTION_MOVE:
                    int dx=(int)e.getRawX()-touchStartX, dy=(int)e.getRawY()-touchStartY;
                    if(Math.abs(dx)>5||Math.abs(dy)>5) dragged=true;
                    if(dragged) {
                        bubbleParams.x=Math.max(0,startWindowX+dx); bubbleParams.y=Math.max(0,startWindowY+dy);
                        clampToScreen(); window.updateViewLayout(bubble,bubbleParams);
                    }
                    return true;
                case MotionEvent.ACTION_UP:
                    if(!dragged) togglePanel();
                    return true;
            }
            return true;
        });
        bubble=pet; window.addView(bubble,bubbleParams);
    }
    private void clampToScreen() {
        android.util.DisplayMetrics dm=getResources().getDisplayMetrics();
        bubbleParams.x=Math.min(bubbleParams.x,Math.max(0,dm.widthPixels-90));
        bubbleParams.y=Math.min(bubbleParams.y,Math.max(0,dm.heightPixels-120));
    }
    private void togglePanel() {
        if(panel!=null){window.removeView(panel);panel=null;return;}
        LinearLayout root=new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(12,12,12,12); root.setBackground(shape(0xfffbf4ff,24,0xffb98bd4)); root.setElevation(16);
        petName=text(ICONS[selected]+"  "+NAMES[selected]+" · "+GROUPS[selected],20,0xff382548); root.addView(petName);
        status=text(summary(),13,0xff382548); root.addView(status);
        TextView pick=text("Choose your companion",14,0xff49325d);root.addView(pick);
        HorizontalScrollView rail=new HorizontalScrollView(this);
        LinearLayout picks=new LinearLayout(this);picks.setOrientation(LinearLayout.HORIZONTAL);
        for(int i=0;i<NAMES.length;i++){final int index=i;Button p=new Button(this);p.setText(ICONS[i]+"\n"+NAMES[i]);p.setTextSize(11);
            p.setOnClickListener(v->select(index));picks.addView(p);}
        rail.addView(picks);root.addView(rail);
        LinearLayout care=new LinearLayout(this);care.setOrientation(LinearLayout.HORIZONTAL);
        addAction(care,"🥕 Feed",()->{hunger=clamp(hunger+24);happiness=clamp(happiness+5);});
        addAction(care,"✨ Groom",()->{clean=clamp(clean+28);happiness=clamp(happiness+10);});
        addAction(care,"🎾 Play",()->{happiness=clamp(happiness+22);energy=clamp(energy-12);});
        root.addView(care);
        LinearLayout care2=new LinearLayout(this);care2.setOrientation(LinearLayout.HORIZONTAL);
        addAction(care2,"🌙 Rest",()->energy=clamp(energy+25));
        addAction(care2,"📚 Teach",()->{wisdom=clamp(wisdom+3);happiness=clamp(happiness+4);});
        addAction(care2,"🍓 Treat",()->{treats++;hunger=clamp(hunger+10);happiness=clamp(happiness+12);});
        root.addView(care2);
        TextView files=text("Local AI file inbox",16,0xff382548);root.addView(files);
        TextView hint=text("Use Add files to choose files from this device. Files stay on-device until you explicitly send them to a connected local AI provider.",12,0xff49325d);root.addView(hint);
        Button add=new Button(this);add.setText("＋ Add files / open inbox");
        add.setOnClickListener(v->{Intent i=new Intent(this,MainActivity.class);i.setAction(MainActivity.ACTION_OPEN_FILES);i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);startActivity(i);});
        root.addView(add);
        Button close=new Button(this);close.setText("Close companion panel");close.setOnClickListener(v->closePanel());root.addView(close);
        ScrollView scroller=new ScrollView(this);scroller.addView(root);
        WindowManager.LayoutParams p=params(335,WindowManager.LayoutParams.WRAP_CONTENT);
        p.gravity=Gravity.TOP|Gravity.START;p.x=Math.min(bubbleParams.x,20);p.y=Math.min(bubbleParams.y+96,250);
        panel=scroller;window.addView(panel,p);
    }
    private void select(int index) {
        selected=index; petFace.setText(ICONS[index]);petName.setText(NAMES[index]);status.setText(summary());
        if(panel!=null) {
            TextView heading=(TextView)((LinearLayout)((ScrollView)panel).getChildAt(0)).getChildAt(0);
            heading.setText(ICONS[index]+"  "+NAMES[index]+" · "+GROUPS[index]);
        }
    }
    private void closePanel(){if(panel!=null){window.removeView(panel);panel=null;}}
    private void addAction(LinearLayout parent,String label,Runnable action) {
        Button b=new Button(this);b.setText(label);b.setTextSize(11);
        b.setOnClickListener(v->{action.run();if(status!=null)status.setText(summary());});parent.addView(b);
    }
    private String summary(){return String.format(Locale.US,"Hunger %d%% · Happiness %d%% · Clean %d%% · Energy %d%% · Wisdom %d%% · Treats %d",hunger,happiness,clean,energy,wisdom,treats);}
    private int clamp(int n){return Math.max(0,Math.min(100,n));}
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        if(intent!=null&&ACTION_SELECT_PET.equals(intent.getAction())) {
            String id=intent.getStringExtra(EXTRA_PET_ID);
            for(int i=0;i<IDS.length;i++)if(IDS[i].equals(id)){selected=i;if(bubble!=null){petFace.setText(ICONS[i]);petName.setText(NAMES[i]);}closePanel();break;}
        }
        return START_STICKY;
    }
    @Override public void onDestroy(){if(window!=null){closePanel();if(bubble!=null)window.removeView(bubble);}super.onDestroy();}
    @Override public IBinder onBind(Intent intent){return null;}
}
