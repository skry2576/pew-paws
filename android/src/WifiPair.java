package io.github.skry2576.pewpaws;

import android.net.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.concurrent.*;

// A single, user-initiated match on a trusted local Wi-Fi network. Never a web/file server.
final class WifiPair {
    private static final int PORT=41873;
    // Both devices must understand timed danger zones and their exact shape.
    private static final String PROTOCOL="PP/6 ";
    private final Play owner;
    private final BlockingQueue<String> queue=new ArrayBlockingQueue<>(15);
    private volatile boolean closed;
    private volatile Socket peer;
    private volatile ServerSocket listener;
    private volatile Thread sender;
    private boolean host;
    private Network wifi;
    private Inet4Address local;
    private int prefix;

    WifiPair(Play owner){this.owner=owner;}
    void open(String command){new Thread(()->connect(command),"local-match").start();}
    private void findWifi() throws IOException {
        ConnectivityManager m=owner.getSystemService(ConnectivityManager.class);
        for(Network n:m.getAllNetworks()){
            NetworkCapabilities c=m.getNetworkCapabilities(n);
            if(c==null||!c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)||!c.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN))continue;
            LinkProperties info=m.getLinkProperties(n);
            if(info==null)continue;
            for(LinkAddress link:info.getLinkAddresses()){
                InetAddress a=link.getAddress();
                if(a instanceof Inet4Address&&a.isSiteLocalAddress()&&link.getPrefixLength()>=8){
                    wifi=n;local=(Inet4Address)a;prefix=link.getPrefixLength();return;
                }
            }
        }
        throw new IOException();
    }
    private boolean sameSubnet(InetAddress remote){
        if(!(remote instanceof Inet4Address)||!remote.isSiteLocalAddress()||remote.equals(local))return false;
        byte[] a=local.getAddress(),b=remote.getAddress();
        for(int i=0;i<prefix;i++)if(((a[i/8]^b[i/8])&(128>>(i%8)))!=0)return false;
        return true;
    }
    static InetAddress parseIPv4(String ip)throws IOException{
        if(!ip.matches("[0-9]{1,3}(\\.[0-9]{1,3}){3}"))throw new IOException();
        byte[] bytes=new byte[4];int i=0;
        for(String s:ip.split("\\.")){
            int j=Integer.parseInt(s);if(j>255)throw new IOException();bytes[i++]=(byte)j;
        }
        return InetAddress.getByAddress(bytes);
    }
    private void connect(String command){
        try{
            findWifi();if(closed)return;
            host=command.equals("host");
            if(host){
                String pin=String.valueOf(new SecureRandom().nextInt(900000)+100000);
                listener=new ServerSocket();
                listener.setReuseAddress(true);
                listener.bind(new InetSocketAddress(local,PORT),1);listener.setSoTimeout(150000);
                owner.event(this,"room "+local.getHostAddress()+" "+pin);
                for(int i=0;i<6&&!closed;i++){
                    Socket s=listener.accept();peer=s;
                    try{
                        s.setSoTimeout(3500);
                        if(sameSubnet(s.getInetAddress())&&read(new DataInputStream(s.getInputStream()),48).equals(PROTOCOL+pin)){
                            send(new DataOutputStream(s.getOutputStream()),PROTOCOL+"OK");break;
                        }
                    }catch(IOException ignored){}
                    s.close();peer=null;
                }
                listener.close();if(peer==null||closed)throw new IOException();
            }else{
                String[] arg=command.split(" ");
                if(arg.length!=3||!arg[2].matches("[0-9]{6}"))throw new IOException();
                InetAddress ip=parseIPv4(arg[1]);if(!sameSubnet(ip))throw new IOException();
                peer=wifi.getSocketFactory().createSocket();
                peer.connect(new InetSocketAddress(ip,PORT),6000);peer.setSoTimeout(5000);
                send(new DataOutputStream(peer.getOutputStream()),PROTOCOL+arg[2]);
                if(!read(new DataInputStream(peer.getInputStream()),48).equals(PROTOCOL+"OK"))throw new IOException();
            }
            if(closed)return;
            peer.setTcpNoDelay(true);peer.setSoTimeout(15000);
            DataInputStream in=new DataInputStream(new BufferedInputStream(peer.getInputStream()));
            DataOutputStream out=new DataOutputStream(new BufferedOutputStream(peer.getOutputStream()));
            sender=new Thread(()->{
                try{while(!closed)send(out,queue.take());}
                catch(Exception e){if(!closed)closePeer();}
            },"match-send");
            sender.start();owner.event(this,"connected");
            long interval=System.nanoTime();int count=0;
            while(!closed){
                String payload=read(in,host?2048:280000);
                if(System.nanoTime()-interval>1000000000L){count=0;interval=System.nanoTime();}
                if(++count>95)throw new IOException();
                owner.event(this,"packet "+payload);
            }
        }catch(Exception e){/* No private network data in logs. */}
        finally{
            if(!closed)owner.event(this,"disconnected");
            close();
        }
    }
    static String read(DataInputStream in,int max)throws IOException{
        int n=in.readInt();if(n<1||n>max)throw new IOException();
        byte[] data=new byte[n];in.readFully(data);
        return new String(data,StandardCharsets.UTF_8);
    }
    static void send(DataOutputStream out,String s)throws IOException{
        byte[] buf=s.getBytes(StandardCharsets.UTF_8);
        out.writeInt(buf.length);out.write(buf);out.flush();
    }
    void write(String s){if(!closed&&!queue.offer(s))closePeer();}
    private void closePeer(){try{if(peer!=null)peer.close();}catch(IOException ignored){}}
    void close(){
        closed=true;
        if(sender!=null)sender.interrupt();
        closePeer();
        try{if(listener!=null)listener.close();}catch(IOException ignored){}
    }
}
