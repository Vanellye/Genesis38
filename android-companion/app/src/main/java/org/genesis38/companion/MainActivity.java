package org.genesis38.companion;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.ArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    public static final String ACTION_OPEN_FILES = "org.genesis38.companion.OPEN_FILES";
    private static final int PICK_FILES = 7401;
    private static final String[] IDS={"001","002","003","004","005","006","007","008","009","010","011","012","013","014","015","016","017","018","019","020","021","022","023","024","025","026","027","028","029","030","031","032","033","034","035","036","037","038"};
    private static final String[] NAMES={"Lûmi","Auri","Solé","Eira","Luma","Elara","Halo","Veya","Pi","Geo","Tess","Axîs","Orin","Theta","SîS","Kairo","Sîra","Rune","Echo","Silk","Vox","Lyra","Quill","Aeth","Nôva","Muse","Iris","Nyx","Opal","Astra","Fae","Canis","Cora","Terra","Sage","Vale","Ember","Pax"};
    private static final String[] GROUPS={"Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Lightkeepers","Architects","Architects","Architects","Architects","Architects","Architects","Architects","Architects","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Archivists","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Dreamers","Guardians","Guardians","Guardians","Guardians","Guardians","Guardians","Guardians"};
    private static final String[] ICONS={"🦊","🐰","🦦","🦌","🐱","🦋","🐻","🐦","🦉","🐢","🦝","🦎","🐙","🐬","🦔","🦊","🐈","🦉","🦇","🦢","🐦","🐈","🦫","🦋","🦄","🦊","🐇","🐈‍⬛","🦌","🦋","🧚","🐺","🐻","🦌","🦉","🦊","🐉","🐕"};
    private LinearLayout root;
    private TextView status, inbox, chatLog;
    private EditText query, endpoint, model;
    private LocalLibrary library;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private int selected=0;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        library=new LocalLibrary(this);
        buildHome();
        if(ACTION_OPEN_FILES.equals(getIntent().getAction())) openFilePicker();
    }

    private TextView label(String value,int size) {
        TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setPadding(0,10,0,7);return t;
    }
    private Button button(String value,Runnable run) {
        Button b=new Button(this);b.setText(value);b.setOnClickListener(v->run.run());return b;
    }
    private EditText edit(String hint,String value) {
        EditText e=new EditText(this);e.setSingleLine(true);e.setHint(hint);e.setText(value);return e;
    }
    private void buildHome() {
        ScrollView scroller=new ScrollView(this);
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setPadding(24,32,24,32);
        TextView title=label("Genesis38 Companion Atelier",27);root.addView(title);
        TextView intro=label("Local-first companions · offline library · local model · optional cloud",13);root.addView(intro);
        root.addView(button("Enable floating companion",()->{if(!Settings.canDrawOverlays(this))startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));else startCompanion();}));
        root.addView(button("Stop floating companion",()->stopService(new Intent(this,CompanionOverlayService.class))));
        root.addView(label("THE GENESIS 38 REGISTRY",18));
        for(int i=0;i<NAMES.length;i++){final int index=i;root.addView(button(ICONS[i]+"  "+NAMES[i]+" · "+GROUPS[i],()->selectPet(index)));}
        root.addView(label("LOCAL FILE LIBRARY",18));
        root.addView(button("＋ Add text files",this::openFilePicker));
        inbox=label("",11);root.addView(inbox);refreshInbox();
        root.addView(button("Refresh local library",this::refreshInbox));
        root.addView(button("Offline search",this::offlineSearch));
        root.addView(label("LOCAL MODEL CONNECTION",18));
        String savedEndpoint=getPreferences(0).getString("local_endpoint","http://127.0.0.1:11434/v1");
        String savedModel=getPreferences(0).getString("local_model","llama3.2");
        endpoint=edit("Local model base URL",savedEndpoint);root.addView(endpoint);
        model=edit("Model name",savedModel);root.addView(model);
        root.addView(button("Save and test local endpoint",this::testLocalEndpoint));
        query=edit("Ask from your local documents…","");root.addView(query);
        root.addView(button("Ask local model",this::askLocal));
        chatLog=label("No conversation yet.",12);root.addView(chatLog);
        root.addView(label("CLOUD AI · OPTIONAL",18));
        root.addView(label("Cloud access is disabled by default. Configure a trusted gateway in a later integration step. The local library remains private unless you explicitly approve a cloud request.",11));
        root.addView(button("Cloud AI — review consent",this::showCloudConsent));
        root.addView(label("PRIVACY",16));
        root.addView(label("Text documents are saved on-device in app-private storage. Local keyword search makes no network request. The local model endpoint receives only the question and selected excerpts. This app does not request microphone, contacts, location or broad file permissions.",10));
        TextView version=label("Genesis38 · Android "+Build.VERSION.SDK_INT+" · R&D build",9);root.addView(version);
        scroller.addView(root);setContentView(scroller);
    }

    private void startCompanion(){Intent i=new Intent(this,CompanionOverlayService.class);if(Build.VERSION.SDK_INT>=26)startForegroundService(i);else startService(i);statusText("Floating companion active. Drag it anywhere; tap for its care panel.");}
    private void statusText(String value){if(status!=null)status.setText(value);else Toast.makeText(this,value,Toast.LENGTH_SHORT).show();}
    private void selectPet(int index){selected=index;Intent i=new Intent(this,CompanionOverlayService.class);i.setAction(CompanionOverlayService.ACTION_SELECT_PET);i.putExtra(CompanionOverlayService.EXTRA_PET_ID,IDS[index]);if(Build.VERSION.SDK_INT>=26)startForegroundService(i);else startService(i);statusText(NAMES[index]+" selected.");}

    private void openFilePicker(){
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("text/*");i.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"text/plain","text/markdown","text/csv","application/json","text/html","application/xml"});
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);startActivityForResult(i,PICK_FILES);
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
        super.onActivityResult(requestCode,resultCode,data);if(requestCode!=PICK_FILES||resultCode!=RESULT_OK||data==null)return;
        List<Uri> uris=new ArrayList<>();ClipData clip=data.getClipData();
        if(clip!=null){for(int i=0;i<clip.getItemCount();i++)uris.add(clip.getItemAt(i).getUri());}else if(data.getData()!=null)uris.add(data.getData());
        if(uris.isEmpty())return;
        statusText("Importing "+uris.size()+" local document(s)…");
        worker.execute(()->{int ok=0;StringBuilder errors=new StringBuilder();for(Uri u:uris){try{getContentResolver().takePersistableUriPermission(u,data.getFlags()&Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(Exception ignored){}try{library.importText(u);ok++;}catch(Exception e){errors.append("\n").append(e.getMessage());}}
            final int count=ok;final String detail=errors.toString();runOnUiThread(()->{statusText(count+" document(s) extracted and stored locally."+detail);refreshInbox();});});
    }
    private void refreshInbox(){
        List<LocalLibrary.Entry> docs=library.all();StringBuilder out=new StringBuilder();
        out.append(docs.size()).append(" documents in local library\n");
        for(LocalLibrary.Entry d:docs)out.append("• ").append(d.name).append(" · ").append(d.text.length()).append(" chars\n");
        if(docs.isEmpty())out.append("No documents indexed yet.");
        if(inbox!=null)inbox.setText(out.toString());
    }
    private void offlineSearch(){
        String q=query==null?"":query.getText().toString().trim();if(q.isEmpty()){statusText("Enter a search phrase first.");return;}
        List<String> hits=library.search(q);StringBuilder out=new StringBuilder("OFFLINE LOCAL SEARCH · "+hits.size()+" hit(s)\n");
        for(String h:hits)out.append("\n").append(h).append("\n");
        if(chatLog!=null)chatLog.setText(out.toString());
        statusText("Searched app-private storage. No network request was made.");
    }
    private void saveModelSettings(){
        getPreferences(0).edit().putString("local_endpoint",endpoint.getText().toString().trim()).putString("local_model",model.getText().toString().trim()).apply();
    }
    private void testLocalEndpoint(){
        saveModelSettings();String base=endpoint.getText().toString().trim().replaceAll("/+$","");
        statusText("Checking local model endpoint…");
        worker.execute(()->{HttpURLConnection c=null;try{c=(HttpURLConnection)new URL(base+"/models").openConnection();c.setConnectTimeout(4500);c.setReadTimeout(4500);int code=c.getResponseCode();if(code<200||code>=300)throw new IllegalStateException("HTTP "+code);runOnUiThread(()->statusText("Local model endpoint is reachable."));}catch(Exception e){runOnUiThread(()->statusText("Local model not reachable: "+e.getMessage()));}finally{if(c!=null)c.disconnect();}});
    }
    private void askLocal(){
        saveModelSettings();String q=query.getText().toString().trim();if(q.isEmpty()){statusText("Enter a question first.");return;}
        List<String> hits=library.search(q);StringBuilder context=new StringBuilder();for(String h:hits)context.append(h).append("\n\n");
        if(context.length()==0){statusText("No matching local sources. Add or search another document.");return;}
        final String sourceContext=context.toString(),base=endpoint.getText().toString().trim(),modelName=model.getText().toString().trim();
        statusText("Sending selected excerpts to the configured LOCAL model only…");
        worker.execute(()->{try{String answer=LocalModelClient.complete(base,modelName,q,sourceContext);runOnUiThread(()->{chatLog.setText("LOCAL MODEL ANSWER\n\n"+answer+"\n\n"+sourceContext);statusText("Completed by local endpoint. No cloud provider was used.");});}catch(Exception e){runOnUiThread(()->statusText("Local model error: "+e.getMessage()));}});
    }
    private void showCloudConsent(){
        new AlertDialog.Builder(this).setTitle("Cloud AI is not connected")
            .setMessage("The cloud route is a reserved integration point. No content will be sent. To enable it, a secure gateway and server-side credential must be configured first. Your local documents remain on this device.")
            .setNegativeButton("Keep local only",null).setPositiveButton("Review architecture",(d,w)->statusText("Cloud adapter remains disabled pending secure gateway configuration.")).show();
    }
    @Override protected void onDestroy(){worker.shutdownNow();super.onDestroy();}
}
