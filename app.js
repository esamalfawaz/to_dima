const cfg=window.APP_CONFIG||{};
const configured=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY&&cfg.SUPABASE_ANON_KEY!=="YOUR_SUPABASE_ANON_KEY";
const db=configured?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const $=id=>document.getElementById(id);
let currentFeeling=null,currentEntries=[],currentIndex=0;
const icons=["♡","☁","✿","☀","☆","❀","☾","♥"];
function showSetup(){ $("feelings").innerHTML='<p class="muted">الموقع جاهز للتصميم، وباقي ربط قاعدة البيانات من ملف config.js وتشغيل ملف setup.sql. راجع دليل التشغيل داخل الحزمة.</p>'; }
async function init(){
 if(!db){showSetup();return;}
 const {data,error}=await db.from("feelings").select("id,name,sort_order").order("sort_order");
 if(error){$("feelings").innerHTML='<p class="muted">تعذّر تحميل المشاعر. تأكد من إعداد قاعدة البيانات.</p>';return;}
 $("feelings").innerHTML="";
 if(!data.length){$("feelings").innerHTML='<p class="muted">لسه ما انضافت المشاعر. صاحب الموقع بقدر يضيفها من لوحة الإدارة.</p>';return;}
 data.forEach((f,i)=>{const b=document.createElement("button");b.className="feeling-btn";b.innerHTML=`<span class="feeling-icon">${icons[i%icons.length]}</span>${escapeHtml(f.name)}`;b.onclick=()=>openFeeling(f);$("feelings").appendChild(b);});
}
async function openFeeling(f){
 currentFeeling=f;
 const {data,error}=await db.from("entries").select("id,verse_text,verse_ref,message,slot").eq("feeling_id",f.id).order("slot");
 if(error){alert("صار خطأ بتحميل الرسائل.");return;}
 currentEntries=(data||[]).filter(x=>x.verse_text?.trim()&&x.message?.trim());
 if(!currentEntries.length){alert("لسه ما في رسائل جاهزة بهذا الشعور. ارجعي قريباً ♡");return;}
 const key="diema_progress_"+f.id;
 const saved=Number(localStorage.getItem(key)||0);
 currentIndex=saved%currentEntries.length;
 $("feelingsView").classList.add("hidden");$("messageView").classList.remove("hidden");
 $("feelingLabel").textContent=f.name;
 renderEntry();
}
function renderEntry(){
 const e=currentEntries[currentIndex];
 $("verseText").textContent=e.verse_text;$("verseRef").textContent=e.verse_ref||"";
 $("personalMessage").textContent=e.message;
 $("progressText").textContent=`رسالتك ${currentIndex+1} من ${currentEntries.length}`;
 $("progressFill").style.width=((currentIndex+1)/currentEntries.length*100)+"%";
}
$("nextBtn").onclick=()=>{
 const key="diema_progress_"+currentFeeling.id;
 currentIndex=(currentIndex+1)%currentEntries.length;
 localStorage.setItem(key,String(currentIndex));renderEntry();
};
$("backBtn").onclick=()=>{$("messageView").classList.add("hidden");$("feelingsView").classList.remove("hidden");currentFeeling=null;};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
init();