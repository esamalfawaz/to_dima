package com.todima.location;
import android.app.*;
import android.app.usage.UsageStatsManager;
import android.app.usage.UsageEvents;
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
 static final String PHONE_ENDPOINT="https://fpbjfiaptjdtjbdotjdj.supabase.co/rest/v1/rpc/dima_location_phone_v2";
 static final String API_KEY="sb_publishable_IN0yPuNLotTvokSzL8F14w_i4kFc-mL";
 final Handler handler=new Handler(Looper.getMainLooper());
 final ExecutorService worker=Executors.newSingleThreadExecutor();
 LocationManager locations; Location latest; String key; boolean busy=false,stopping=false;
 boolean receiverRegistered=false;
 long sessionStartedAt;
 static final int IDLE_SECONDS=60;
 static boolean hasUsageAccess(Context context){
  try { AppOpsManager ops=context.getSystemService(AppOpsManager.class);return ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,android.os.Process.myUid(),context.getPackageName())==AppOpsManager.MODE_ALLOWED; }catch(Exception e){return false;}
 }
 final BroadcastReceiver changes=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){publish();}};
 Runnable tick=new Runnable(){public void run(){ if(!running||stopping)return;publish();handler.postDelayed(this,25000); }};
 Notification notice(String text){
 Intent open=new Intent(this,MainActivity.class);
 PendingIntent pi=PendingIntent.getActivity(this,1,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 PendingIntent stop=PendingIntent.getService(this,2,new Intent(this,LocationService.class).setAction("stop"),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
 return new Notification.Builder(this,"share").setContentTitle("مشاركة موقعي وحالة هاتفي مع ديما").setContentText(text).setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentIntent(pi).addAction(android.R.drawable.ic_menu_close_clear_cancel,"إيقاف",stop).setOngoing(true).setOnlyAlertOnce(true).setVisibility(Notification.VISIBILITY_PRIVATE).build();
 }
 void message(String s){status=s;if(running)((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).notify(8,notice(s));}
 @Override public void onCreate(){super.onCreate();NotificationManager nm=getSystemService(NotificationManager.class);nm.createNotificationChannel(new NotificationChannel("share","مشاركة موقعك وحالة هاتفك",NotificationManager.IMPORTANCE_LOW));locations=(LocationManager)getSystemService(LOCATION_SERVICE);}
 @Override public int onStartCommand(Intent i,int flags,int id){
 if(i==null){stopSelf();return START_NOT_STICKY;}
 if("stop".equals(i.getAction())){if(running)finishShare(true,"توقفت المشاركة");else stopSelf();return START_NOT_STICKY;}
 if(running)return START_NOT_STICKY;
 String candidate=i.getStringExtra("key");
 if(candidate==null||!candidate.matches("[0-9a-f]{64}")){stopSelf();return START_NOT_STICKY;}
 key=candidate;sessionStartedAt=System.currentTimeMillis();running=true;stopping=false;status="بانتظار تحديد موقعك";
 try{
 if(Build.VERSION.SDK_INT>=29)startForeground(8,notice(status),ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION); else startForeground(8,notice(status));
 boolean registered=false;
 for(String provider:new String[]{LocationManager.GPS_PROVIDER,LocationManager.NETWORK_PROVIDER}){try{if(locations.isProviderEnabled(provider)){locations.requestLocationUpdates(provider,15000,0,this,Looper.getMainLooper());registered=true;}}catch(Exception ignored){}}
 if(!registered)message("الموقع غير متاح؛ حالة الهاتف ما زالت مفعلة");
 IntentFilter changesFilter=new IntentFilter();
 changesFilter.addAction(Intent.ACTION_SCREEN_ON);changesFilter.addAction(Intent.ACTION_SCREEN_OFF);changesFilter.addAction(Intent.ACTION_USER_PRESENT);
 changesFilter.addAction(Intent.ACTION_POWER_CONNECTED);changesFilter.addAction(Intent.ACTION_POWER_DISCONNECTED);
 if(Build.VERSION.SDK_INT>=33)registerReceiver(changes,changesFilter,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(changes,changesFilter);
 receiverRegistered=true;
 handler.post(tick);
 }catch(Exception e){finishShare(true,"تعذر الوصول للموقع");return START_NOT_STICKY;}
 return START_NOT_STICKY;
 }
 @Override public void onLocationChanged(Location l){if(l==null||stopping)return; boolean first=latest==null; if(first||l.getElapsedRealtimeNanos()>latest.getElapsedRealtimeNanos())latest=l;if(first)publish();}
 @Override public void onProviderEnabled(String provider){}
 @Override public void onProviderDisabled(String provider){message("خدمة الموقع غير متاحة لبعض المصادر");}
 @Override public void onStatusChanged(String p,int s,Bundle e){}
 void publish(){
 if(busy||stopping||!running)return;
 Location p=latest;
 if(p!=null&&SystemClock.elapsedRealtimeNanos()-p.getElapsedRealtimeNanos()>90000000000L)p=null;
 final Location fresh=p;
 final long sessionStart=sessionStartedAt;
 Intent batteryIntent=registerReceiver(null,new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
 int level=batteryIntent==null?-1:batteryIntent.getIntExtra(BatteryManager.EXTRA_LEVEL,-1);
 int scale=batteryIntent==null?-1:batteryIntent.getIntExtra(BatteryManager.EXTRA_SCALE,-1);
 final Integer battery=level>=0&&scale>0?Math.min(100,Math.round(100f*level/scale)):null;
 int power=batteryIntent==null?-1:batteryIntent.getIntExtra(BatteryManager.EXTRA_PLUGGED,-1);
 final Boolean plugged=power<0?null:power!=0;
 busy=true;String k=key;
 worker.execute(()->{
  ActivitySample sample=screenState(sessionStart);
  String result=rpc("phone",k,fresh,sample,battery,plugged);
  handler.post(()->{busy=false;if(stopping||!running)return;if("ok".equals(result))message("آخر تحديث: "+java.text.DateFormat.getTimeInstance().format(new java.util.Date()));else if("invalid".equals(result))finishShare(false,"انتهى الربط؛ أنشئ رمز تطبيق جديد");else message("انقطع الاتصال، جاري المحاولة");});
 });
 }
 static final class ActivitySample{
  final String state; final boolean available; final Integer ageSeconds;
  ActivitySample(String s,boolean a,Integer age){state=s;available=a;ageSeconds=age;}
 }
 ActivitySample screenState(long sessionStart){
  PowerManager pm=getSystemService(PowerManager.class);
  KeyguardManager km=getSystemService(KeyguardManager.class);
  String base=!pm.isInteractive()?"idle":km.isKeyguardLocked()?"locked":"open_unknown";
  if(!hasUsageAccess(this))return new ActivitySample(base,false,null);
  try{
   long now=System.currentTimeMillis(), since=Math.max(sessionStart,now-300000L), last=0;
   UsageStatsManager usage=getSystemService(UsageStatsManager.class);
   UsageEvents events=usage.queryEvents(Math.min(since,now),now+1);
   if(events==null)return new ActivitySample(base,false,null);
   UsageEvents.Event event=new UsageEvents.Event();
   while(events.hasNextEvent()){
    if(!events.getNextEvent(event))break;
    int type=event.getEventType();
    // Only event types and timestamps are used. Package/class names are never read or sent.
    if(type==UsageEvents.Event.USER_INTERACTION || type==UsageEvents.Event.MOVE_TO_FOREGROUND || (Build.VERSION.SDK_INT>=28&&type==UsageEvents.Event.KEYGUARD_HIDDEN)){
     long t=event.getTimeStamp();if(t>=since&&t<=now)last=Math.max(last,t);
    }
   }
   Integer age=last==0?null:(int)((now-last)/1000L);
   if("open_unknown".equals(base))base=age!=null&&age<IDLE_SECONDS?"recent":"open_idle";
   return new ActivitySample(base,true,age);
  }catch(Exception e){return new ActivitySample(base,false,null);}
 }
 String rpc(String action,String credential,Location p){return rpc(action,credential,p,null,null,null);}
 String rpc(String action,String credential,Location p,ActivitySample sample,Integer battery,Boolean plugged){
 HttpURLConnection connection=null;
 try{
 boolean phone="phone".equals(action);
 JSONObject body=new JSONObject().put("credential",credential);
 if(phone){body.put("screen_state",sample.state);body.put("activity_available",sample.available);body.put("activity_age_seconds",sample.ageSeconds==null?JSONObject.NULL:sample.ageSeconds);body.put("battery",battery==null?JSONObject.NULL:battery);body.put("plugged",plugged==null?JSONObject.NULL:plugged);}
 else body.put("action",action);
 if(p!=null){body.put("latitude",p.getLatitude()).put("longitude",p.getLongitude()).put("metres",Math.max(0,p.getAccuracy()));}
 connection=(HttpURLConnection)new URL(phone?PHONE_ENDPOINT:ENDPOINT).openConnection();connection.setConnectTimeout(10000);connection.setReadTimeout(10000);connection.setRequestMethod("POST");connection.setRequestProperty("apikey",API_KEY);connection.setRequestProperty("Content-Type","application/json");connection.setDoOutput(true);
 try(OutputStream out=connection.getOutputStream()){out.write(body.toString().getBytes(StandardCharsets.UTF_8));}
 int code=connection.getResponseCode();if(code!=200)return "network";
 try(InputStream in=connection.getInputStream();ByteArrayOutputStream buf=new ByteArrayOutputStream()){byte[] bytes=new byte[1024];int n;while((n=in.read(bytes))!=-1){buf.write(bytes,0,n);}return new JSONObject(buf.toString("UTF-8")).optString("status","network");}
 }catch(Exception e){return "network";}finally{if(connection!=null)connection.disconnect();}
 }
 void finishShare(boolean remote,String end){
 if(stopping)return;stopping=true;handler.removeCallbacks(tick);try{locations.removeUpdates(this);}catch(Exception ignored){}
 final String k=key; message("جاري إيقاف المشاركة");
 worker.execute(()->{String answer=remote?rpc("stop",k,null):"ok";handler.post(()->{status="network".equals(answer)?"توقفت المشاركة محليا؛ الموقع وحالة الهاتف يتوقف تحديثهما خلال دقيقتين":end;running=false;key=null;stopForeground(STOP_FOREGROUND_REMOVE);stopSelf();});});
 }
 @Override public void onDestroy(){if(receiverRegistered){unregisterReceiver(changes);receiverRegistered=false;}handler.removeCallbacks(tick);try{locations.removeUpdates(this);}catch(Exception ignored){}running=false;key=null;latest=null;worker.shutdown();super.onDestroy();}
 @Override public IBinder onBind(Intent i){return null;}
}
