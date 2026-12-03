package org.genesis38.companion;

import android.content.Context;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.database.Cursor;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

public final class LocalLibrary {
    private static final int MAX_FILE_BYTES=5*1024*1024;
    private static final int MAX_TOTAL_BYTES=25*1024*1024;
    public static final class Entry {
        public final String id,name,text; public final long size;
        Entry(String id,String name,String text,long size){this.id=id;this.name=name;this.text=text;this.size=size;}
    }
    private final Context context;
    private final File root,indexFile;
    public LocalLibrary(Context c){context=c.getApplicationContext();root=new File(context.getFilesDir(),"local-library");root.mkdirs();indexFile=new File(root,"index.json");}

    public synchronized List<Entry> all(){
        List<Entry> out=new ArrayList<>();if(!indexFile.exists())return out;
        try(FileInputStream in=new FileInputStream(indexFile)){
            byte[] b=new byte[(int)Math.min(indexFile.length(),1024*1024)];int n=in.read(b);
            JSONArray a=new JSONArray(new String(b,0,Math.max(0,n),StandardCharsets.UTF_8));
            for(int i=0;i<a.length();i++){JSONObject o=a.getJSONObject(i);String id=o.getString("id");File f=new File(root,id+".txt");if(f.isFile())out.add(new Entry(id,o.getString("name"),readText(f),o.getLong("size")));}
        }catch(Exception ignored){}return out;
    }
    private String readText(File f)throws Exception{StringBuilder s=new StringBuilder();try(BufferedReader r=new BufferedReader(new InputStreamReader(new FileInputStream(f),StandardCharsets.UTF_8))){char[] b=new char[8192];int n;while((n=r.read(b))>0)s.append(b,0,n);}return s.toString();}

    public synchronized Entry importText(Uri uri)throws Exception{
        String name="Selected file";long size=-1;
        try(Cursor c=context.getContentResolver().query(uri,null,null,null,null)){if(c!=null&&c.moveToFirst()){int i=c.getColumnIndex(OpenableColumns.DISPLAY_NAME);if(i>=0)name=c.getString(i);int z=c.getColumnIndex(OpenableColumns.SIZE);if(z>=0&&!c.isNull(z))size=c.getLong(z);}}
        String lower=name.toLowerCase(Locale.ROOT);
        if(!(lower.endsWith(".txt")||lower.endsWith(".md")||lower.endsWith(".csv")||lower.endsWith(".json")||lower.endsWith(".xml")||lower.endsWith(".html")||lower.endsWith(".log")))throw new IllegalArgumentException("Supported formats: TXT, MD, CSV, JSON, XML, HTML, LOG.");
        if(size>MAX_FILE_BYTES)throw new IllegalArgumentException("Each file must be 5 MB or smaller.");
        String id=UUID.randomUUID().toString();
        File target=new File(root,id+".txt");long written=0;
        try(InputStream in=context.getContentResolver().openInputStream(uri);FileOutputStream out=new FileOutputStream(target)){
            byte[] buf=new byte[8192];int n;while((n=in.read(buf))>0){written+=n;if(written>MAX_FILE_BYTES)throw new IllegalArgumentException("Extracted text exceeds 5 MB.");out.write(buf,0,n);}
        }catch(Exception e){target.delete();throw e;}
        String body=readText(target);if(body.trim().isEmpty()){target.delete();throw new IllegalArgumentException("No readable text found.");}
        List<Entry> docs=all();long total=written;for(Entry e:docs)total+=new File(root,e.id+".txt").length();if(total>MAX_TOTAL_BYTES){target.delete();throw new IllegalArgumentException("Local library capacity is 25 MB.");}
        docs.add(new Entry(id,name,body,written));saveIndex(docs);return docs.get(docs.size()-1);
    }
    public synchronized void delete(String id){new File(root,id+".txt").delete();List<Entry> docs=all();saveIndex(docs);}
    private void saveIndex(List<Entry> docs){JSONArray a=new JSONArray();try{for(Entry e:docs){JSONObject o=new JSONObject();o.put("id",e.id);o.put("name",e.name);o.put("size",e.size);a.put(o);}try(FileOutputStream out=new FileOutputStream(indexFile)){out.write(a.toString().getBytes(StandardCharsets.UTF_8));}}catch(Exception e){throw new IllegalStateException("Could not update local library index.",e);}}

    public List<String> search(String query){
        String[] terms=query.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}_-]+");List<String> hits=new ArrayList<>();
        for(Entry d:all()){String body=d.text.toLowerCase(Locale.ROOT);int score=0,first=-1;
            for(String term:terms){if(term.length()<2)continue;int at=body.indexOf(term);if(at>=0){if(first<0||at<first)first=at;int pos=0;while((pos=body.indexOf(term,pos))>=0){score++;pos+=term.length();}}}
            if(score>0){int start=Math.max(0,first-180),end=Math.min(d.text.length(),start+500);hits.add("SOURCE: "+d.name+" (match score "+score+")\n"+d.text.substring(start,end).replaceAll("\\s+"," "));}
        }return hits;
    }
}
