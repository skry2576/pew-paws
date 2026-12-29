package io.github.skry2576.pewpaws;

import android.app.*;
import android.os.Bundle;
import android.net.Uri;
import android.graphics.Color;
import android.view.*;
import android.webkit.*;
import java.io.*;
import org.json.JSONObject;

public final class Play extends Activity {
    private static final Uri ORIGIN=Uri.parse("https://appassets.androidplatform.net");
    private WebView web;
    private WebMessagePort port;
    private WifiPair pair;
    private Releases updates;
    private boolean menu=true,connected=false,foreground,showing;
    private String newVersion="",prompted="";
    // Run only in the visible menu. Leaving it cancels the next network check.
    private final Runnable refresh=new Runnable(){
        public void run(){
            if(!foreground||!connected||!menu||!updates.automatic())return;
            updates.check(false);
            web.postDelayed(this,60000L);
        }
    };
    private void refreshMenu(){
        web.removeCallbacks(refresh);
        refresh.run();
    }

    public void onCreate(Bundle saved){
        super.onCreate(saved);
        updates=new Releases(this);
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(29,17,52));
        setContentView(web);
        web.setOnApplyWindowInsetsListener((v,i)->{
            if(android.os.Build.VERSION.SDK_INT>=30){
                android.graphics.Insets in=i.getInsets(WindowInsets.Type.displayCutout());
                v.setPadding(in.left,in.top,in.right,in.bottom);
            }
            return i;
        });
        immersive();
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setBlockNetworkLoads(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setGeolocationEnabled(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        WebView.setWebContentsDebuggingEnabled(false);
        CookieManager.getInstance().setAcceptCookie(false);
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
            public void onPageFinished(WebView v,String url){
                if(connected||!url.equals(ORIGIN+"/index.html"))return;
                connected=true;
                WebMessagePort[] ports=v.createWebMessageChannel();
                port=ports[0];
                port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
                    public void onMessage(WebMessagePort channel,WebMessage msg){
                        String value=msg.getData();
                        if(value!=null&&value.length()<300000)receive(value);
                    }
                });
                v.postWebMessage(new WebMessage("pew-paws",new WebMessagePort[]{ports[1]}),ORIGIN);
            }
        });
        try(InputStream in=getAssets().open("index.html"); ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
            int n;byte[] buffer=new byte[32768];
            while((n=in.read(buffer))!=-1)bytes.write(buffer,0,n);
            web.loadDataWithBaseURL(ORIGIN+"/index.html",bytes.toString("UTF-8"),"text/html","UTF-8",null);
        }catch(IOException ex){finish();}
    }

    void send(String data){if(port!=null&&!isDestroyed())port.postMessage(new WebMessage(data));}
    private void options(){
        try{send("version "+getPackageManager().getPackageInfo(getPackageName(),0).versionName+" "+updates.automatic());}
        catch(Exception ignored){}
    }
    private void receive(String data){
        if(data.equals("init")){options();return;}
        if(data.equals("menu")){menu=true;present(false);refreshMenu();return;}
        if(data.equals("away")){menu=false;web.removeCallbacks(refresh);return;}
        if(data.equals("check")){updates.check(true);return;}
        if(data.equals("install")){if(menu&&foreground)updates.accept();return;}
        if(data.equals("toggle")){updates.toggle();options();refreshMenu();return;}
        if(data.equals("close")){disconnect();return;}
        if(data.equals("host")||data.startsWith("join ")){
            disconnect();pair=new WifiPair(this);pair.open(data);return;
        }
        if(pair!=null&&data.startsWith("packet "))pair.write(data.substring(7));
    }
    void disconnect(){if(pair!=null){pair.close();pair=null;}}
    void event(WifiPair from,String text){
        runOnUiThread(()->{if(pair==from)send(text);});
    }
    void offerUpdate(String name,boolean manual){
        newVersion=name;
        send("release "+name);
        present(manual);
    }
    private void present(boolean manual){
        if(newVersion.isEmpty()||showing||!foreground||isFinishing()||isDestroyed())return;
        if(!manual&&(!menu||!updates.automatic()||newVersion.equals(prompted)))return;
        prompted=newVersion;showing=true;
        new AlertDialog.Builder(this).setTitle("Вышла новая версия "+newVersion)
            .setMessage("Загрузить обновление Pew Paws с GitHub? Android попросит подтвердить установку.")
            .setOnDismissListener(d->showing=false)
            .setNegativeButton("Позже",null).setPositiveButton("Обновить",(d,w)->updates.accept()).show();
    }
    private void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
    public void onBackPressed(){if(menu)super.onBackPressed();else send("back");}
    protected void onResume(){super.onResume();web.onResume();foreground=true;updates.resume();present(false);refreshMenu();immersive();}
    protected void onPause(){foreground=false;web.removeCallbacks(refresh);updates.active(false);send("pause");web.onPause();super.onPause();}
    protected void onDestroy(){web.removeCallbacks(refresh);disconnect();if(port!=null){port.close();port=null;}web.destroy();super.onDestroy();}
}
