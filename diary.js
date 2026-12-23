(() => {
"use strict";
const $=id=>document.getElementById(id), storageKey="dima.privateJournal.v1";
const enc=new TextEncoder(),dec=new TextDecoder();
const to64=arr=>btoa(Array.from(new Uint8Array(arr),v=>String.fromCharCode(v)).join(""));
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const random=n=>crypto.getRandomValues(new Uint8Array(n));
let key=null,salt=null,entries=[],editing=null,busy=false,initial={title:"",body:""};
const getVault=()=>localStorage.getItem(storageKey);
const derive=async(password,s)=>crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:250000,hash:"SHA-256"},await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
async function persist(items){
 const iv=random(12);const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(items)));
 localStorage.setItem(storageKey,JSON.stringify({version:1,salt:to64(salt),iv:to64(iv),ciphertext:to64(data)}));
}
function gate(){
 let has=false;try{has=Boolean(getVault())}catch(e){$("gateStatus").textContent="التخزين غير متاح في هذا المتصفح."; $("unlockBtn").disabled=true;return}
 $("gateTitle").textContent=has?"افتحي دفترك":"اختاري كلمة سر لدفترك";
 $("gateHint").textContent=has?"اكتبي كلمة السر اللي اخترتيها.":"اختاري كلمة سر خاصة فيكي، 8 أحرف على الأقل.";
 $("confirmWrap").hidden=has;$("confirmPass").required=!has;
 $("unlockBtn").textContent=has?"فتح الدفتر":"إنشاء الدفتر";
}
function dirty(){return $("entryTitle").value!==initial.title||$("entryBody").value!==initial.body}
function discard(){return !dirty()||confirm("في كتابة ما انحفظت. تتركيها؟")}
function editor(entry=null){
 editing=entry?.id??null;initial={title:entry?.title||"",body:entry?.body||""};
 $("entryTitle").value=initial.title;$("entryBody").value=initial.body;$("saveStatus").textContent="";
}
function render(){
 const list=$("entries");list.replaceChildren();
 if(!entries.length){const p=document.createElement("p");p.className="empty";p.textContent="لسه ما كتبتي شي .. أول صفحة بتستناكي.";list.append(p);return}
 for(const entry of [...entries].sort((a,b)=>b.updated-a.updated)){
  const el=document.createElement("div");el.className="entry";const info=document.createElement("div");info.className="entrytext";
  const title=document.createElement("strong");title.textContent=entry.title||entry.body.slice(0,42)||"بدون عنوان";
  const date=document.createElement("small");date.textContent=new Date(entry.updated).toLocaleString("ar-JO",{dateStyle:"medium",timeStyle:"short"});
  info.append(title,date);const actions=document.createElement("div");actions.className="entry-actions";
  const open=document.createElement("button");open.type="button";open.className="secondary";open.textContent="فتح";open.onclick=()=>{if(!busy&&discard()){editor(entry);$("entryBody").focus()}};
  const remove=document.createElement("button");remove.type="button";remove.className="secondary";remove.textContent="حذف";remove.onclick=async()=>{if(busy||!confirm("متأكدة بدك تحذفي هالصفحة؟"))return;busy=true;try{const next=entries.filter(e=>e.id!==entry.id);await persist(next);entries=next;if(editing===entry.id)editor();render();$("saveStatus").textContent="تم حذف الصفحة."}catch(e){$("saveStatus").textContent="ما قدرنا نحذف الصفحة."}finally{busy=false}};
  actions.append(open,remove);el.append(info,actions);list.append(el);
 }
}
function lock(force=false){if(busy||(!force&&!discard()))return;key=null;salt=null;entries=[];editor();$("entries").replaceChildren();$("vault").hidden=true;$("gate").hidden=false;$("password").value="";$("confirmPass").value="";$("gateStatus").textContent="دفترك مقفل.";gate();}
$("unlockForm").addEventListener("submit",async e=>{
 e.preventDefault();if(busy)return;const password=$("password").value;
 busy=true;$("unlockBtn").disabled=true;$("gateStatus").textContent="لحظة صغيرة...";
 try{
   const existing=getVault();if(existing){const saved=JSON.parse(existing);if(saved.version!==1)throw new Error("unsupported");salt=from64(saved.salt);key=await derive(password,salt);const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(saved.iv)},key,from64(saved.ciphertext));entries=JSON.parse(dec.decode(plain));if(!Array.isArray(entries))throw new Error("invalid");}
   else{if(password.length<8)throw new Error("short");if(password!==$("confirmPass").value)throw new Error("mismatch");salt=random(16);key=await derive(password,salt);entries=[];await persist(entries);}
   $("password").value="";$("confirmPass").value="";$("gateStatus").textContent="";$("gate").hidden=true;$("vault").hidden=false;editor();render();$("entryBody").focus();
 }catch(e){key=null;salt=null;entries=[];$("gateStatus").textContent=e.message==="short"?"اختاري كلمة سر من 8 أحرف على الأقل.":e.message==="mismatch"?"كلمتا السر مش متطابقتين.":"ما قدرنا نفتح الدفتر. تأكدي من كلمة السر والتخزين.";}
 finally{busy=false;$("unlockBtn").disabled=false}
});
$("saveBtn").onclick=async()=>{
 if(!key||busy)return;const title=$("entryTitle").value.trim(),body=$("entryBody").value;
 if(!body.trim()){$("saveStatus").textContent="اكتبي خاطرتك قبل الحفظ.";return}
 busy=true;$("saveBtn").disabled=true;
 try{const item={id:editing||crypto.randomUUID(),title,body,updated:Date.now()};const next=[...entries.filter(e=>e.id!==item.id),item];await persist(next);entries=next;editor(item);render();$("saveStatus").textContent="انحفظت كتابتك بأمان."}
 catch(e){$("saveStatus").textContent="لم يتم الحفظ. تأكدي من مساحة التخزين."}
 finally{busy=false;$("saveBtn").disabled=false}
};
$("newBtn").onclick=()=>{if(!busy&&discard()){editor();$("entryBody").focus()}};
$("lockBtn").onclick=()=>lock();
window.addEventListener("pageshow",e=>{if(e.persisted)lock(true)});
window.addEventListener("beforeunload",e=>{if(key&&dirty()){e.preventDefault();e.returnValue=""}});
if(!window.crypto?.subtle){$("unlockBtn").disabled=true;$("gateStatus").textContent="التشفير غير متاح في هذا المتصفح."}else gate();
})();