package com.todima.location;
import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.location.*;
import android.os.*;
import org.json.JSONObject;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

public class LocationService extends Service implements LocationListener {
 static volatile boolean running=false; static volatile String status="المشاركة متوقفة";
 static final String ENDPOINT="https://fpbjfiaptjdtjbdotjdj.supabase.co/rest/v1/rpc/dima_location_native";
 static final String API_KEY="sb_publishable_IN0yPuNLotTvokSzL8F14w_i4kFc-mL";
 final Handler handler=new Handler(Looper.getMainLooper());
 final ExecutorService worker=Executors.newSingleThreadExecutor();
 LocationManager locations; Location latest; String key; boolean busy=false,stopping=false;
 Runnable tick=new Runnable(){public void run(){ if(!running||stopping)return;publish();handler.postDelayed(this,25000); }};
 Notification notice(String text){
 Intent open=new Intent(this,MainActivity.class);
 PendingIntent pi=PendingIntent.getActivity(this,1,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 PendingIntent stop=PendingIntent.getService(this,2,new Intent(this,LocationService.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 return new Notification.Builder(this,"share").setContentTitle("مشاركة موقعي مع ديما").setContentText(text).setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentIntent(pi).addAction(android.R.drawable.ic_menu_close_clear_cancel,"إيقاف",stop).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).build();
 }
 void message(String s){status=s;if(running)((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).notify(8,notice(s));}
 @Override public void onCreate(){super.onCreate();NotificationManager nm=getSystemService(NotificationManager.class);nm.createNotificationChannel(new NotificationChannel("share","مشاركة موقعك",NotificationManager.IMPORTANCE_LOW));locations=(LocationManager)getSystemService(LOCATION_SERVICE);}
 @Override public int onStartCommand(Intent i,int flags,int id){
 if(i==null){stopSelf();return START_NOT_STICKY;}
 if("stop".equals(i.getAction())){if(running)finishShare(true,"توقفت المشاركة");else stopSelf();return START_NOT_STICKY;}
 if(running)return START_REDELIVER_INTENT;
 String candidate=i.getStringExtra("key");
 if(candidate==null||!candidate.matches("[0-9a-f]{64}")){stopSelf();return START_NOT_STICKY;}
 key=candidate;running=true;stopping=false;status="بانتظار تحديد موقعك";
 try{
 if(Build.VERSION.SDK_INT>=29)startForeground(8,notice(status),ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION); else startForeground(8,notice(status));
 boolean registered=false;
 for(String provider:new String[]{LocationManager.GPS_PROVIDER,LocationManager.NETWORK_PROVIDER}){try{if(locations.isProviderEnabled(provider)){locations.requestLocationUpdates(provider,15000,0,this,Looper.getMainLooper());registered=true;}}catch(Exception ignored){}}
 if(!registered){finishShare(true,"فعّل خدمة الموقع وحاول برمز جديد");return START_NOT_STICKY;}
 handler.post(tick);
 }catch(Exception e){finishShare(true,"تعذر الوصول للموقع");return START_NOT_STICKY;}
 return START_REDELIVER_INTENT;
 }
 @Override public void onLocationChanged(Location l){if(l==null||stopping)return; boolean first=latest==null; if(first||l.getElapsedRealtimeNanos()>latest.getElapsedRealtimeNanos())latest=l;if(first)publish();}
 @Override public void onProviderEnabled(String provider){}
 @Override public void onProviderDisabled(String provider){message("خدمة الموقع غير متاحة لبعض المصادر");}
 @Override public void onStatusChanged(String p,int s,Bundle e){}
 void publish(){
 if(busy||stopping||!running)return;
 Location p=latest;
 if(p==null||SystemClock.elapsedRealtimeNanos()-p.getElapsedRealtimeNanos()>90000000000L){message("بانتظار إشارة موقع حديثة");return;}
 busy=true;String k=key;
 worker.execute(()->{
  String result=rpc("publish",k,p);
  handler.post(()->{busy=false;if(stopping||!running)return;if("ok".equals(result))message("آخر تحديث: "+java.text.DateFormat.getTimeInstance().format(new java.util.Date()));else if("invalid".equals(result))finishShare(false,"انتهى الربط؛ أنشئ رمز تطبيق جديد");else message("انقطع الاتصال، جاري المحاولة");});
 });
 }
 String rpc(String action,String credential,Location p){
 HttpURLConnection connection=null;
 try{
 JSONObject body=new JSONObject().put("action",action).put("credential",credential);
 if(p!=null){body.put("latitude",p.getLatitude()).put("longitude",p.getLongitude()).put("metres",Math.max(0,p.getAccuracy()));}
 connection=(HttpURLConnection)new URL(ENDPOINT).openConnection();connection.setConnectTimeout(10000);connection.setReadTimeout(10000);connection.setRequestMethod("POST");connection.setRequestProperty("apikey",API_KEY);connection.setRequestProperty("Content-Type","application/json");connection.setDoOutput(true);
 try(OutputStream out=connection.getOutputStream()){out.write(body.toString().getBytes(StandardCharsets.UTF_8));}
 int code=connection.getResponseCode();if(code!=200)return "network";
 try(InputStream in=connection.getInputStream();ByteArrayOutputStream buf=new ByteArrayOutputStream()){byte[] bytes=new byte[1024];int n;while((n=in.read(bytes))!=-1){buf.write(bytes,0,n);}return new JSONObject(buf.toString("UTF-8")).optString("status","network");}
 }catch(Exception e){return "network";}finally{if(connection!=null)connection.disconnect();}
 }
 void finishShare(boolean remote,String end){
 if(stopping)return;stopping=true;handler.removeCallbacks(tick);try{locations.removeUpdates(this);}catch(Exception ignored){}
 final String k=key; message("جاري إيقاف المشاركة");
 worker.execute(()->{String answer=remote?rpc("stop",k,null):"ok";handler.post(()->{status="network".equals(answer)?"توقفت المشاركة محليا؛ الموقع يختفي خلال دقيقتين":end;running=false;key=null;stopForeground(STOP_FOREGROUND_REMOVE);stopSelf();});});
 }
 @Override public void onDestroy(){handler.removeCallbacks(tick);try{locations.removeUpdates(this);}catch(Exception ignored){}running=false;key=null;latest=null;worker.shutdown();super.onDestroy();}
 @Override public IBinder onBind(Intent i){return null;}
}
