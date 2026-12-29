package io.github.skry2576.pewpaws;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import java.util.*;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

final class Releases {
    private static final String ROOT="https://github.com/skry2576/pew-paws/releases/";
    private static final int MAX_APK=32*1024*1024;
    private static final ExecutorService IO=Executors.newSingleThreadExecutor();
    private final Play owner;
    private final SharedPreferences pref;
    private boolean checking,requested,downloading,waiting,active;
    private Release available,pending;
    private static final class Release {
        final int code;
        final String version,hash;
        Release(JSONObject meta) throws Exception {
            code=meta.getInt("versionCode");
            version=meta.getString("versionName");
            hash=meta.getString("sha256");
            if (code<1 || !version.matches("[0-9]{1,5}\\.[0-9]{1,5}\\.[0-9]{1,5}") ||
                !hash.matches("[a-f0-9]{64}")) throw new IOException("Bad metadata");
        }
    }
    Releases(Play a){ owner=a; pref=a.getSharedPreferences("release",0); }
    void active(boolean b){ active=b; }
    private boolean visible(){return active&&!owner.isFinishing()&&!owner.isDestroyed();}
    private void message(String text){
        if(visible())Toast.makeText(owner,text,Toast.LENGTH_LONG).show();
    }
    private PackageInfo installed() throws Exception {
        return owner.getPackageManager().getPackageInfo(owner.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
    }
    boolean automatic(){return pref.getBoolean("auto",true);}
    void toggle(){pref.edit().putBoolean("auto",!automatic()).apply();}
    // No persistent cooldown. A fresh start always queries the latest release.
    // A tap during a scheduled check joins that request and gets its result.
    void check(boolean manual){
        if(!visible()||(!manual&&!automatic()))return;
        if(downloading){if(manual)message("Обновление уже загружается");return;}
        if(manual){requested=true;message("Проверяем GitHub Releases…");}
        if(checking)return;
        checking=true;
        IO.execute(()->{
            try{
                ByteArrayOutputStream data=new ByteArrayOutputStream();
                fetchCurrent(data);
                Release candidate=new Release(new JSONObject(data.toString("UTF-8")));
                boolean newer=candidate.code>installed().getLongVersionCode();
                owner.runOnUiThread(()->{
                    boolean explicit=requested;
                    requested=false;checking=false;
                    if(owner.isDestroyed()||(!explicit&&!automatic()))return;
                    if(!newer){
                        available=null;owner.offerUpdate("",false);
                        if(explicit)message("Установлена последняя версия");
                        return;
                    }
                    available=candidate;
                    if(!downloading)owner.offerUpdate(candidate.version,explicit);
                });
            }catch(Exception e){
                owner.runOnUiThread(()->{
                    checking=false;
                    if(requested)message("Не удалось проверить обновления. Игра работает офлайн.");
                    requested=false;
                });
            }
        });
    }
    static void fetchCurrent(OutputStream out) throws Exception {
        fetch(ROOT+"latest/download/update.json?t="+System.currentTimeMillis(),out,8192);
    }
    void accept(){
        if(available==null){check(true);return;}
        download(available);
    }
    // Only fixed release paths are requested. Never follow redirects to arbitrary hosts.
    static String fetch(String start, OutputStream out, int limit) throws Exception {
        URL url=new URL(start);
        for(int i=0;i<5;i++){
            String h=url.getHost();
            if(!"https".equals(url.getProtocol())||url.getUserInfo()!=null||
              (url.getPort()!=-1&&url.getPort()!=443)||
              !(h.equals("github.com")||h.equals("release-assets.githubusercontent.com")||
                h.equals("objects.githubusercontent.com")||h.equals("github-releases.githubusercontent.com")))
                throw new IOException("Unexpected release host");
            if(h.equals("github.com")&&!url.toString().startsWith(ROOT))throw new IOException();
            HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(6000);c.setReadTimeout(12000);c.setUseCaches(false);
            c.setRequestProperty("User-Agent","PewPaws-Android");
            c.setRequestProperty("Accept-Encoding","identity");
            try{
                int status=c.getResponseCode();
                if(status==301||status==302||status==303||status==307||status==308){
                    url=new URL(url,c.getHeaderField("Location"));continue;
                }
                if(status!=200||c.getContentLengthLong()>limit)throw new IOException("Bad response");
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                try(InputStream in=c.getInputStream()){
                    int n,total=0;byte[] buf=new byte[32768];
                    while((n=in.read(buf))!=-1){
                        total+=n;if(total>limit)throw new IOException("Oversize response");
                        out.write(buf,0,n);digest.update(buf,0,n);
                    }
                }
                StringBuilder s=new StringBuilder();
                for(byte b:digest.digest())s.append(String.format(Locale.US,"%02x",b&255));
                return s.toString();
            }finally{c.disconnect();}
        }
        throw new IOException("Too many redirects");
    }
    void verify(File f,Release rel) throws Exception {
        PackageInfo old=installed();
        PackageInfo next=owner.getPackageManager().getPackageArchiveInfo(f.getPath(),PackageManager.GET_SIGNING_CERTIFICATES);
        if(next==null||!old.packageName.equals(next.packageName)||next.getLongVersionCode()<=old.getLongVersionCode()
           ||next.getLongVersionCode()!=rel.code||!rel.version.equals(next.versionName)
           ||next.signingInfo==null||old.signingInfo==null)throw new IOException("Unexpected package");
        Signature[] a=old.signingInfo.getApkContentsSigners(),b=next.signingInfo.getApkContentsSigners();
        if(a==null||b==null||a.length!=1||b.length!=1||!a[0].equals(b[0]))throw new IOException("Unexpected signer");
    }
    private void download(Release rel){
        if(downloading)return;
        downloading=true;message("Загружаем Pew Paws "+rel.version+"…");
        IO.execute(()->{
            File apk=UpdateFile.apk(owner);
            File tmp=new File(owner.getCacheDir(),"pending.apk");
            try{
                String hash;
                try(OutputStream out=new FileOutputStream(tmp)){
                    hash=fetch(ROOT+"download/v"+rel.version+"/Pew-Paws.apk",out,MAX_APK);
                }
                if(!rel.hash.equals(hash))throw new IOException("Checksum");
                verify(tmp,rel);
                if(!tmp.renameTo(apk))throw new IOException("Cannot move APK");
                owner.runOnUiThread(()->{downloading=false;pending=rel;if(visible())install();});
            }catch(Exception e){
                tmp.delete();
                owner.runOnUiThread(()->{downloading=false;message("Не удалось получить и проверить APK. Установка отменена.");});
            }
        });
    }
    private void install(){
        if(pending==null||!visible())return;
        try{
            if(!owner.getPackageManager().canRequestPackageInstalls()){
                new AlertDialog.Builder(owner).setTitle("Разрешение Android")
                  .setMessage("Для обновления разрешите установку из Pew Paws. Вернитесь в игру, чтобы подтвердить установку.")
                  .setOnCancelListener(d->pending=null)
                  .setNegativeButton("Отмена",(d,w)->pending=null).setPositiveButton("Настройки",(d,w)->{
                      try{
                          waiting=true;
                          owner.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+owner.getPackageName())));
                      }catch(Exception e){waiting=false;pending=null;message("Настройки недоступны");}
                  }).show();
                return;
            }
            verify(UpdateFile.apk(owner),pending);
            pending=null;
            Intent i=new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(UpdateFile.URI,UpdateFile.TYPE);
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            owner.startActivity(i);
        }catch(Exception e){pending=null;message("Не удалось запустить установку обновления");}
    }
    void resume(){
        active=true;
        if(waiting){
            waiting=false;
            if(owner.getPackageManager().canRequestPackageInstalls())install();
            else {pending=null;message("Обновление отменено");}
        }else if(pending!=null)install();
    }
}
