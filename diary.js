(() => {
"use strict";
const $=id=>document.getElementById(id), legacyKey="dima.privateJournal.v1", storageKey="dima.privateJournal.v2";
const enc=new TextEncoder(),dec=new TextDecoder();

const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

let entries=[],editing=null,busy=false,initial={title:"",body:""};

const derive=async(password,s)=>crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:250000,hash:"SHA-256"},await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]),{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
async function persist(items){localStorage.setItem(storageKey,JSON.stringify(items));}
function showEntries(items){if(!Array.isArray(items))throw new Error("invalid");entries=items;$("gate").hidden=true;$("vault").hidden=false;editor();render();}
function init(){try{const saved=localStorage.getItem(storageKey);if(saved!==null){showEntries(JSON.parse(saved));return}if(localStorage.getItem(legacyKey)){$("gate").hidden=false;return}showEntries([])}catch(e){$("gate").hidden=false;$("unlockForm").hidden=true;$("gateTitle").textContent="تعذر فتح الدفتر";$("gateStatus").textContent="تأكدي إن التخزين متاح بالمتصفح."}}
function dirty(){return $("entryTitle").value!==initial.title||$("entryBody").value!==initial.body}
function discard(){return !dirty()||confirm("في كتابة ما انحفظت. تتركيها؟")}
function editor(entry=null){
 editing=entry?.id??null;initial={title:entry?.title||"",body:entry?.body||""};
 $("entryTitle").value=initial.title;$("entryBody").value=initial.body;$("saveStatus").textContent="";
}
function render(){
 const list=$("entries");list.replaceChildren();
 if(!entries.length){const p=document.createElement("p");p.className="empty";p.textContent="لسا ما كتبتي شي .. أول صفحة بتستناكي.";list.append(p);return}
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
$("unlockForm").addEventListener("submit",async e=>{
 e.preventDefault();if(busy)return;busy=true;$("unlockBtn").disabled=true;
 try{const saved=JSON.parse(localStorage.getItem(legacyKey));if(saved.version!==1)throw new Error("invalid");
 const key=await derive($("password").value,from64(saved.salt));
 const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(saved.iv)},key,from64(saved.ciphertext));
 const items=JSON.parse(dec.decode(plain));if(!Array.isArray(items))throw new Error("invalid");await persist(items);
 $("password").value="";showEntries(items);try{localStorage.removeItem(legacyKey)}catch(e){}
 }catch(e){$("gateStatus").textContent="ما قدرنا نسترجع الخواطر. تأكدي من كلمة السر والتخزين."}
 finally{busy=false;$("unlockBtn").disabled=false}
});
$("saveBtn").onclick=async()=>{
 if(busy)return;const title=$("entryTitle").value.trim(),body=$("entryBody").value;
 if(!body.trim()){$("saveStatus").textContent="اكتبي خاطرتك قبل الحفظ.";return}
 busy=true;$("saveBtn").disabled=true;
 try{const item={id:editing||crypto.randomUUID(),title,body,updated:Date.now()};const next=[...entries.filter(e=>e.id!==item.id),item];await persist(next);entries=next;editor(item);render();$("saveStatus").textContent="انحفظت كتابتك على هالمتصفح."}
 catch(e){$("saveStatus").textContent="لم يتم الحفظ. تأكدي من مساحة التخزين."}
 finally{busy=false;$("saveBtn").disabled=false}
};
$("newBtn").onclick=()=>{if(!busy&&discard()){editor();$("entryBody").focus()}};
window.addEventListener("beforeunload",e=>{if(!$("vault").hidden&&dirty()){e.preventDefault();e.returnValue=""}});
const cover=$("openBook"),book=$("book"),content=$("bookContent");
cover.onclick=()=>{book.classList.add("is-open");cover.setAttribute("aria-expanded","true");cover.tabIndex=-1;content.inert=false;$("closeBook").focus({preventScroll:true});};
$("closeBook").onclick=()=>{if(busy)return;book.classList.remove("is-open");cover.setAttribute("aria-expanded","false");cover.tabIndex=0;content.inert=true;cover.focus({preventScroll:true});};
init();
})();