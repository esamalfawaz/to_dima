const cfg=window.APP_CONFIG||{};
const configured=cfg.SUPABASE_URL?.startsWith("https://")&&cfg.SUPABASE_ANON_KEY&&cfg.SUPABASE_ANON_KEY!=="YOUR_SUPABASE_ANON_KEY";
const db=configured?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const $=id=>document.getElementById(id);
let feelings=[],selected=null;
const setStatus=t=>$("adminStatus").textContent=t;
async function boot(){
 if(!db){$("loginStatus").textContent="أولاً اربط Supabase من ملف config.js وشغّل setup.sql.";return;}
 const {data:{session}}=await db.auth.getSession();
 if(session) await showAdmin();
}
$("emailForm").onsubmit=async e=>{e.preventDefault();if(!db)return;const email=$("emailInput").value.trim();const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});$("loginStatus").textContent=error?error.message:"تم إرسال رمز التحقق إلى إيميلك.";if(!error){$("otpForm").classList.remove("hidden");}};
$("otpForm").onsubmit=async e=>{e.preventDefault();const {error}=await db.auth.verifyOtp({email:$("emailInput").value.trim(),token:$("otpInput").value.trim(),type:"email"});$("loginStatus").textContent=error?error.message:"";if(!error)await showAdmin();};
$("logoutBtn").onclick=async()=>{await db.auth.signOut();location.reload();};
async function showAdmin(){
 const {data:{user}}=await db.auth.getUser();
 const {data:admin}=await db.from("admins").select("user_id").eq("user_id",user.id).maybeSingle();
 if(!admin){$("loginPanel").classList.remove("hidden");$("loginStatus").textContent="هذا الإيميل غير مضاف كمدير. أضف User ID الخاص بك إلى جدول admins حسب الدليل.";await db.auth.signOut();return;}
 $("loginPanel").classList.add("hidden");$("adminPanel").classList.remove("hidden");await loadFeelings();
}
async function loadFeelings(){
 const {data,error}=await db.from("feelings").select("*").order("sort_order");
 if(error){setStatus(error.message);return;}feelings=data||[];renderFeelings();
 if(selected){selected=feelings.find(x=>x.id===selected.id)||null;if(selected)await renderEntries();}
}
function renderFeelings(){
 $("adminFeelings").innerHTML="";
 feelings.forEach(f=>{const b=document.createElement("button");b.className="feeling-admin"+(selected?.id===f.id?" active":"");b.textContent=f.name;b.onclick=async()=>{selected=f;$("editorHeading").textContent=f.name;$("deleteFeelingBtn").classList.remove("hidden");$("emptyEditor").classList.add("hidden");$("entriesEditor").classList.remove("hidden");renderFeelings();await renderEntries();};$("adminFeelings").appendChild(b);});
}
$("addFeelingBtn").onclick=async()=>{const name=prompt("اسم الشعور الجديد:");if(!name?.trim())return;const {data,error}=await db.from("feelings").insert({name:name.trim(),sort_order:feelings.length}).select().single();if(error){setStatus(error.message);return;}selected=data;await loadFeelings();$("editorHeading").textContent=selected.name;$("entriesEditor").classList.remove("hidden");$("emptyEditor").classList.add("hidden");await renderEntries();};
$("deleteFeelingBtn").onclick=async()=>{if(!selected||!confirm("متأكد إنك بدك تحذف الشعور وكل العشرين خانة التابعة إله؟"))return;const {error}=await db.from("feelings").delete().eq("id",selected.id);if(error){setStatus(error.message);return;}selected=null;$("entriesEditor").classList.add("hidden");$("deleteFeelingBtn").classList.add("hidden");$("emptyEditor").classList.remove("hidden");$("editorHeading").textContent="اختَر شعوراً";await loadFeelings();};
async function renderEntries(){
 const {data,error}=await db.from("entries").select("*").eq("feeling_id",selected.id).order("slot");if(error){setStatus(error.message);return;}
 const map=new Map((data||[]).map(x=>[x.slot,x]));
 $("entriesList").innerHTML="";
 for(let slot=1;slot<=20;slot++){
  const e=map.get(slot)||{slot,verse_text:"",verse_ref:"",message:""};
  const card=document.createElement("div");card.className="entry-card";
  card.innerHTML=`<div class="entry-card-head"><strong>الخانة ${slot} من 20</strong><span class="muted small">${e.id?"محفوظة":"فارغة"}</span></div>
  <div class="entry-fields">
   <label>الآية الكريمة<input class="verse-input" maxlength="1500" placeholder="اكتب نص الآية كما هو من المصحف" value="${esc(e.verse_text)}"></label>
   <label>مرجع الآية<input class="ref-input" maxlength="100" placeholder="مثال: سورة الشرح، الآية 5" value="${esc(e.verse_ref)}"></label>
   <label class="wide">رسالتك لديما التي تربط الآية فيها<textarea class="message-input" maxlength="3000" placeholder="اكتب كلماتك أنت...">${esc(e.message)}</textarea></label>
  </div><div class="entry-actions"><button class="delete-entry">مسح الخانة</button><button class="save-entry">حفظ الخانة</button></div>`;
  card.querySelector(".save-entry").onclick=()=>saveEntry(e,card);
  card.querySelector(".delete-entry").onclick=()=>clearEntry(e,card);
  $("entriesList").appendChild(card);
 }
}
async function saveEntry(old,card){
 const payload={feeling_id:selected.id,slot:old.slot,verse_text:card.querySelector(".verse-input").value.trim(),verse_ref:card.querySelector(".ref-input").value.trim(),message:card.querySelector(".message-input").value.trim()};
 const {error}=await db.from("entries").upsert(payload,{onConflict:"feeling_id,slot"});
 setStatus(error?error.message:`تم حفظ الخانة ${old.slot} ♡`);if(!error)await renderEntries();
}
async function clearEntry(old,card){
 if(!confirm("تمسح الآية والرسالة من هذه الخانة؟"))return;
 const {error}=await db.from("entries").delete().eq("feeling_id",selected.id).eq("slot",old.slot);
 setStatus(error?error.message:`تم مسح الخانة ${old.slot}.`);if(!error)await renderEntries();
}
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
boot();