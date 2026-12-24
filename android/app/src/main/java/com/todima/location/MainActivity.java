package com.todima.location;
import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.text.InputType;
import android.view.*;
import android.widget.*;

public class MainActivity extends Activity {
 EditText token; TextView status,usageStatus; Button start,stop;
 Handler handler = new Handler(Looper.getMainLooper());
 Runnable poll = new Runnable(){ public void run(){refresh();handler.postDelayed(this,1000);} };
 int wine=Color.rgb(84,28,46);
 int dp(int n){return (int)(n*getResources().getDisplayMetrics().density);}
 TextView text(String s,int size){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(wine);t.setPadding(0,dp(9),0,dp(9));return t;}
 Button button(String s){Button b=new Button(this);b.setText(s);b.setAllCaps(false);return b;}
 @Override public void onCreate(Bundle b){super.onCreate(b);
 ScrollView sc=new ScrollView(this); LinearLayout box=new LinearLayout(this);box.setOrientation(1);box.setPadding(dp(24),dp(45),dp(24),dp(32));box.setBackgroundColor(Color.rgb(255,245,233));box.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);sc.addView(box);setContentView(sc);
 TextView title=text("اطمني علي ♡",32);title.setGravity(Gravity.CENTER);box.addView(title);
 box.addView(text("مشاركة موقع وحالة هاتف عاصم مع جهاز ديما المربوط",18));
 box.addView(text("افتح إدارة موقع ديما وأنشئ رمز تطبيقك. الصق الرمز هنا فقط. هذا الرمز خاص فيك، لا ترسله لأي شخص.",16));
 Button admin=button("فتح إدارة الموقع");box.addView(admin);admin.setOnClickListener(v->startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://esamalfawaz.github.io/to_dima/admin.html"))));
 token=new EditText(this); token.setSingleLine(true);token.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);token.setHint("رمز تطبيق عاصم");token.setSaveEnabled(false);box.addView(token);
 box.addView(text("عند تفعيل المشاركة، يرسل التطبيق موقعك وحالة الشاشة والقفل ونسبة البطارية والاتصال بالشاحن وآخر نشاط ملحوظ عند تفعيل إذن الوصول إلى بيانات الاستخدام. يعمل مع إشعار ظاهر ويمكنك إيقاف المشاركة من الإشعار أو الإدارة. لا يقرأ الرسائل ولا يرسل أسماء التطبيقات أو سجلها.",15));
 box.addView(text("تمييز النشاط عن خمول الشاشة المفتوحة (اختياري): يحتاج إذن الوصول إلى بيانات الاستخدام. يتم تقدير النشاط خلال آخر دقيقة من أحداث أندرويد، وليس من كل لمسة.",15));
 usageStatus=text("",15);box.addView(usageStatus);
 Button usage=button("إعدادات إذن الوصول إلى بيانات الاستخدام");box.addView(usage);
 usage.setOnClickListener(v->{try{startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS));}catch(Exception e){status.setText("افتح الإعدادات ثم الوصول الخاص للتطبيقات ثم الوصول إلى بيانات الاستخدام.");}});
 start=button("تفعيل مشاركة موقعي وحالة هاتفي");stop=button("إيقاف المشاركة");box.addView(start);box.addView(stop);
 status=text("",16);box.addView(status);start.setOnClickListener(v->begin());stop.setOnClickListener(v->{if(LocationService.running)startService(new Intent(this,LocationService.class).setAction("stop"));});
 refresh();
 }
 void refresh(){boolean on=LocationService.running;start.setEnabled(!on);stop.setEnabled(on);token.setEnabled(!on);status.setText(LocationService.status);if(usageStatus!=null)usageStatus.setText(LocationService.hasUsageAccess(this)?"إذن تقدير النشاط مفعّل ✓":"إذن تقدير النشاط غير مفعّل — ستظهر حالة الشاشة فقط");}
 boolean has(String p){return checkSelfPermission(p)==PackageManager.PERMISSION_GRANTED;}
 void begin(){
 String k=token.getText().toString().trim().toLowerCase(java.util.Locale.ROOT);
 if(!k.matches("[0-9a-f]{64}")){token.setError("تأكد من رمز التطبيق الخاص فيك");return;}
 if(!has(Manifest.permission.ACCESS_FINE_LOCATION)&&!has(Manifest.permission.ACCESS_COARSE_LOCATION)){requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},1);return;}
 if(Build.VERSION.SDK_INT>=33&&!has(Manifest.permission.POST_NOTIFICATIONS)){requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},2);return;}
 if(!((android.app.NotificationManager)getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled()){status.setText("فعّل إشعارات التطبيق لتشغيل مشاركة الموقع بوضوح.");return;}
 Intent i=new Intent(this,LocationService.class).setAction("start").putExtra("key",k);
 try{startForegroundService(i);token.setText("");status.setText("جاري تشغيل المشاركة...");}catch(Exception e){status.setText("تعذر التشغيل، افتح التطبيق وحاول مرة ثانية.");}
 }
 @Override public void onRequestPermissionsResult(int r,String[] p,int[] g){super.onRequestPermissionsResult(r,p,g);if(g.length>0&&(has(Manifest.permission.ACCESS_FINE_LOCATION)||has(Manifest.permission.ACCESS_COARSE_LOCATION))&&(r!=2||has(Manifest.permission.POST_NOTIFICATIONS)))begin();else status.setText("لا يمكن المشاركة بدون إذن الموقع والإشعار.");}
 @Override protected void onResume(){super.onResume();handler.post(poll);}
 @Override protected void onPause(){handler.removeCallbacks(poll);super.onPause();}
}
