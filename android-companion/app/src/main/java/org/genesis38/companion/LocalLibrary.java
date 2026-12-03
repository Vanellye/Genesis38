package org.genesis38.companion;

import android.content.Context;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.database.Cursor;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class LocalLibrary {
    private static final String PREFS = "genesis38_local_library";
    private static final String DOCS = "documents";
    private static final int MAX_FILE_BYTES = 5 * 1024 * 1024;
    private static final int MAX_TOTAL_CHARS = 2_000_000;

    public static final class Entry {
        public final String id, name, text;
        public final long size;
        Entry(String id, String name, String text, long size) {
            this.id=id; this.name=name; this.text=text; this.size=size;
        }
    }

    private final Context context;
    public LocalLibrary(Context context) { this.context=context.getApplicationContext(); }

    public synchronized List<Entry> all() {
        List<Entry> out=new ArrayList<>();
        String raw=context.getSharedPreferences(PREFS,0).getString(DOCS,"[]");
        try {
            JSONArray a=new JSONArray(raw);
            for(int i=0;i<a.length();i++){
                JSONObject o=a.getJSONObject(i);
                out.add(new Entry(o.getString("id"),o.getString("name"),o.getString("text"),o.getLong("size")));
            }
        } catch(Exception ignored) {}
        return out;
    }

    public synchronized Entry importText(Uri uri) throws Exception {
        String name="Selected file";
        long size=-1;
        try(Cursor c=context.getContentResolver().query(uri,null,null,null,null)){
            if(c!=null&&c.moveToFirst()){
                int ni=c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if(ni>=0)name=c.getString(ni);
                int si=c.getColumnIndex(OpenableColumns.SIZE);
                if(si>=0&&!c.isNull(si))size=c.getLong(si);
            }
        }
        String lower=name.toLowerCase(Locale.ROOT);
        if(!(lower.endsWith(".txt")||lower.endsWith(".md")||lower.endsWith(".csv")||lower.endsWith(".json")||lower.endsWith(".xml")||lower.endsWith(".html")||lower.endsWith(".log")))
            throw new IllegalArgumentException("Supported text formats: TXT, Markdown, CSV, JSON, XML, HTML and LOG.");
        if(size>MAX_FILE_BYTES)throw new IllegalArgumentException("File exceeds 5 MB.");
        StringBuilder text=new StringBuilder();
        try(InputStream in=context.getContentResolver().openInputStream(uri);
            BufferedReader reader=new BufferedReader(new InputStreamReader(in,StandardCharsets.UTF_8))){
            char[] buf=new char[8192];int n;while((n=reader.read(buf))>0){text.append(buf,0,n);if(text.length()>MAX_FILE_BYTES)throw new IllegalArgumentException("Extracted text exceeds 5 MB.");}
        }
        if(text.toString().trim().isEmpty())throw new IllegalArgumentException("No readable text found.");
        Entry entry=new Entry(java.util.UUID.randomUUID().toString(),name,text.toString(),Math.max(0,size));
        List<Entry> docs=all();docs.add(entry);save(docs);return entry;
    }

    public synchronized void delete(String id) { List<Entry> d=all();d.removeIf(x->x.id.equals(id));save(d); }

    private void save(List<Entry> docs) {
        JSONArray a=new JSONArray();int chars=0;
        try { for(Entry e:docs){chars+=e.text.length();if(chars>MAX_TOTAL_CHARS)throw new IllegalArgumentException("Local library limit reached (about 2 MB text).");JSONObject o=new JSONObject();o.put("id",e.id);o.put("name",e.name);o.put("text",e.text);o.put("size",e.size);a.put(o);} }
        catch(Exception e){throw new IllegalStateException(e.getMessage(),e);}
        context.getSharedPreferences(PREFS,0).edit().putString(DOCS,a.toString()).apply();
    }

    public List<String> search(String query) {
        String[] terms=query.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}_-]+");
        List<Entry> docs=all();List<String> hits=new ArrayList<>();
        for(Entry d:docs){String body=d.text.toLowerCase(Locale.ROOT);int score=0,first=-1;
            for(String term:terms){if(term.length()<2)continue;int at=body.indexOf(term);if(at>=0){if(first<0||at<first)first=at;int pos=0;while((pos=body.indexOf(term,pos))>=0){score++;pos+=term.length();}}}
            if(score>0){int start=Math.max(0,first-180),end=Math.min(d.text.length(),start+500);hits.add("SOURCE: "+d.name+" (match score "+score+")\\n"+d.text.substring(start,end).replaceAll("\\s+"," "));}
        }
        return hits;
    }
}
