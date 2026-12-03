package org.genesis38.companion;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.database.Cursor;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    public static final String ACTION_OPEN_FILES = "org.genesis38.companion.OPEN_FILES";
    private static final int PICK_FILES = 7401;
    private static final String LATEST_RELEASE_API = "https://api.github.com/repos/Vanellye/Genesis38/releases/latest";
    private static final String[] IDS={"001","002","003","004","005","006","007","008","009","010","011","012","013","014","015","016","017","018","019","020","021","022","023","024","025","026","027","028","029","030","031","032","033","034","035","036","037","038"};
    private static final String[] NAMES={"Lûmi","Auri","Solé","Eira","Luma","Elara","Halo","Veya","Pi","Geo","Tess","Axîs","Orin","Theta","SîS","Kairo","Sîra","Rune","Echo","Silk","Vox","Lyra","Quill","Aeth","Nôva","Muse","Iris","Nyx","Opal","Astra","Fae","Canis","Cora","Terra","Sage","Vale","Ember","Pax"};
    private static final String[] GROUPS={"Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Architects","Architects","Architects","Architects","Architects","Architects","Architects","Architects","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Guardians","Guardians","Guardians","Guardians","Guardians","Guardians","Guardians"};
    private static final String[] ICONS={"🦊","🐰","🦦","🦌","🐱","🦋","🐻","🐦","🦉","🐢","🦝","🦎","🐙","🐬","🦔","🦊","🐈","🦉","🦇","🦢","🐦","🐈","🦫","🦋","🦄","🦊","🐇","🐈‍⬛","🦌","🦋","🧚","🐺","🐻","🦌","🦉","🦊","🐉","🐕"};
    private LinearLayout root;
    private TextView status, inbox;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        buildHome();
        if(ACTION_OPEN_FILES.equals(getIntent().getAction())) openFilePicker();
    }
    private void buildHome() {
        ScrollView scroller=new ScrollView(this);
        root=new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(28,40,28,32);
        TextView title=new TextView(this); title.setText("Genesis38 Companion"); title.setTextSize(26); root.addView(title);
        TextView intro=new TextView(this); intro.setText("Choose a character, meet your floating friend, and add files to the local AI inbox."); root.addView(intro);
        Button enable=new Button(this); enable.setText("Enable floating companion");
        enable.setOnClickListener(v->{if(!Settings.canDrawOverlays(this))startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));else startCompanion();}); root.addView(enable);
        Button stop=new Button(this); stop.setText("Stop floating companion"); stop.setOnClickListener(v->stopService(new Intent(this,CompanionOverlayService.class))); root.addView(stop);
        Button files=new Button(this); files.setText("＋ Add files to local AI inbox"); files.setOnClickListener(v->openFilePicker()); root.addView(files);
        status=new TextView(this); status.setText("Selected files stay on this device. This build does not transmit file contents."); root.addView(status);
        inbox=new TextView(this); inbox.setText("No files selected yet."); inbox.setPadding(0,12,0,12); root.addView(inbox);
        TextView rosterTitle=new TextView(this); rosterTitle.setText("Choose your companion · Genesis 38"); rosterTitle.setTextSize(19); root.addView(rosterTitle);
        for(int i=0;i<NAMES.length;i++){final int index=i;Button pick=new Button(this);pick.setText(ICONS[i]+"  "+NAMES[i]+" · "+GROUPS[i]);pick.setOnClickListener(v->selectPet(index));root.addView(pick);}
        TextView privacy=new TextView(this);privacy.setText("Local-first file handling uses Android's document picker. A local model runtime must be configured separately before selected files can be processed by AI.");root.addView(privacy);
        Button updates=new Button(this); updates.setText("Check for updates"); updates.setOnClickListener(v->checkForUpdates()); root.addView(updates);
        TextView version=new TextView(this); version.setText("Installed version "+BuildConfig.VERSION_NAME); root.addView(version);
        scroller.addView(root); setContentView(scroller);
    }
    private void startCompanion(){Intent i=new Intent(this,CompanionOverlayService.class);if(Build.VERSION.SDK_INT>=26)startForegroundService(i);else startService(i);status.setText("Floating companion started. Drag the pet to move it; tap to open its panel.");}
    private void selectPet(int index){
        Intent i=new Intent(this,CompanionOverlayService.class);i.setAction(CompanionOverlayService.ACTION_SELECT_PET);i.putExtra(CompanionOverlayService.EXTRA_PET_ID,IDS[index]);
        if(Build.VERSION.SDK_INT>=26)startForegroundService(i);else startService(i);
        status.setText(NAMES[index]+" selected.");
    }
    private void openFilePicker(){
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("*/*");i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);startActivityForResult(i,PICK_FILES);
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode!=PICK_FILES||resultCode!=RESULT_OK||data==null)return;
        StringBuilder picked=new StringBuilder();int count=0;ClipData clip=data.getClipData();
        if(clip!=null){for(int i=0;i<clip.getItemCount();i++){Uri u=clip.getItemAt(i).getUri();retain(u,data);appendFile(picked,u);count++;}}
        else if(data.getData()!=null){retain(data.getData(),data);appendFile(picked,data.getData());count++;}
        inbox.setText(count+" local file reference(s):\n"+picked);
        status.setText("File references added locally. No contents were sent to an AI or network service.");
    }
    private void retain(Uri uri,Intent data){try{int flags=data.getFlags()&Intent.FLAG_GRANT_READ_URI_PERMISSION;getContentResolver().takePersistableUriPermission(uri,flags);}catch(Exception ignored){}}
    private void appendFile(StringBuilder out,Uri uri){
        String name=uri.getLastPathSegment();long size=-1;
        try(Cursor c=getContentResolver().query(uri,null,null,null,null)){if(c!=null&&c.moveToFirst()){int ni=c.getColumnIndex(OpenableColumns.DISPLAY_NAME);if(ni>=0)name=c.getString(ni);int si=c.getColumnIndex(OpenableColumns.SIZE);if(si>=0&&!c.isNull(si))size=c.getLong(si);}}catch(Exception ignored){}
        out.append("• ").append(name==null?"Selected file":name);if(size>=0)out.append(" (").append(size/1024).append(" KB)");out.append("\n");
    }
    private void checkForUpdates(){
        status.setText("Checking official Genesis38 releases…");
        new Thread(()->{HttpURLConnection c=null;try{
            c=(HttpURLConnection)new URL(LATEST_RELEASE_API).openConnection();c.setRequestMethod("GET");c.setConnectTimeout(8000);c.setReadTimeout(8000);
            c.setRequestProperty("Accept","application/vnd.github+json");c.setRequestProperty("User-Agent","Genesis38-Companion");
            int code=c.getResponseCode();if(code!=200)throw new IllegalStateException("Release service HTTP "+code);
            StringBuilder body=new StringBuilder();try(BufferedReader reader=new BufferedReader(new InputStreamReader(c.getInputStream()))){String line;while((line=reader.readLine())!=null)body.append(line);}
            JSONObject release=new JSONObject(body.toString());String tag=release.optString("tag_name","");String page=release.optString("html_url","https://github.com/Vanellye/Genesis38/releases/latest");
            if(tag.isEmpty())throw new IllegalStateException("No published release tag");runOnUiThread(()->showUpdate(tag,page));
        }catch(Exception e){runOnUiThread(()->status.setText("Update check unavailable: "+e.getMessage()));}finally{if(c!=null)c.disconnect();}}).start();
    }
    private void showUpdate(String tag,String page){
        String latest=tag.startsWith("v")?tag.substring(1):tag;
        if(latest.equals(BuildConfig.VERSION_NAME)){status.setText("You have the latest version ("+tag+").");return;}
        status.setText("Update available: "+tag);
        new AlertDialog.Builder(this).setTitle("Genesis38 update available").setMessage("Installed: "+BuildConfig.VERSION_NAME+"\nAvailable: "+tag+"\nOpen the official release page to install the update.")
            .setNegativeButton("Later",null).setPositiveButton("View update",(d,w)->startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(page)))).show();
    }
}
