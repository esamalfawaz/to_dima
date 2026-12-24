(() => {
'use strict';
const el = id => document.getElementById(id);
if (typeof db === 'undefined' || !db) return;
async function call(name, payload) {
 const {data,error} = await db.rpc(name,payload);
 if(error || !data) throw new Error(error?.message || 'تعذر الاتصال');
 return data;
}
const admin = (action,args={})=>call('dima_location_admin',{action,...args});
const viewer = (action,credential)=>call('dima_location_viewer',{action,credential});
const place = () => new Promise((resolve,reject)=>{
 if(!navigator.geolocation) return reject(new Error('غير مدعوم'));
 navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,maximumAge:0,timeout:15000});
});
if(el('locationAdmin')){
 const out=el('locationAdminStatus'), panel=el('locationAdminBody'), open=el('locationAdminOpen'), start=el('locationStart'), stop=el('locationStop');
 let key=null,timer=null,busy=false,publishing=false,paired=false,deviceCount=0,generation=0;
 const message=text=>out.textContent=text;
 const nativeBox=el('locationNativeBox'),nativeCode=el('locationNativeCode');
 const hideNative=()=>{if(nativeBox)nativeBox.hidden=true;if(nativeCode)nativeCode.textContent='';};
 const controls=()=>{if(el('locationNativeIssue'))el('locationNativeIssue').disabled=!paired||busy;start.disabled=!paired||busy||!!key;el('locationGenerate').disabled=busy||deviceCount>=2;el('locationRevoke').disabled=busy;stop.disabled=busy;el('locationRefresh').disabled=busy;};
 async function refresh(){
   try { const s=await admin('status'); paired=s.paired; const devices=Array.isArray(s.devices)?s.devices:[];deviceCount=devices.length||Number(paired);if(!paired&&key)clearLocal();
    const list=el('locationDevices');if(list){list.replaceChildren();devices.forEach((d,i)=>{const row=document.createElement('div');row.className='location-actions';const label=document.createElement('span');label.textContent='جهاز '+(i+1).toLocaleString('ar-JO')+' — '+new Date(d.paired_at).toLocaleString('ar-JO');const remove=document.createElement('button');remove.type='button';remove.className='location-secondary';remove.textContent='إلغاء هذا الجهاز';remove.onclick=async()=>{if(busy||!window.confirm('إلغاء ربط هذا الجهاز فقط؟'))return;busy=true;controls();try{const result=await admin('revoke_device',{share_key:d.id});if(!result.ok)throw new Error('missing device');await refresh();}catch(e){message('تعذر إلغاء الجهاز. حاول مرة ثانية.');}finally{busy=false;controls();}};row.append(label,remove);list.append(row);});}
    if(!key)message(deviceCount.toLocaleString('ar-JO')+' من ٢ أجهزة مرتبطة. '+(s.sharing?'المشاركة نشطة.':s.code_pending?'بانتظار استخدام رمز الربط.':'المشاركة غير نشطة حاليا.'));
   } catch(e){message('تعذر التحقق من الربط. سجل دخولك وحاول مرة ثانية.');}
   controls();
 }
 function clearLocal(){hideNative();generation++;if(timer)clearInterval(timer);timer=null;key=null;publishing=false;controls();}
 async function publish(position,expected){
   if(!key||generation!==expected) return;
   await admin('publish',{share_key:key,latitude:position.coords.latitude,longitude:position.coords.longitude,metres:position.coords.accuracy});
   if(generation===expected)message('مشاركة موقعك مفعلة. آخر تحديث: '+new Date().toLocaleTimeString('ar-JO'));
 }
 async function tick(){
   if(!key||publishing||document.hidden)return;
   const expected=generation;publishing=true;
   try{const p=await place();await publish(p,expected);}
   catch(e){if(generation===expected){message('تعذر تحديث الموقع. إذا استمر الانقطاع سيختفي عن ديما تلقائيا.');}}
   finally{if(generation===expected)publishing=false;}
 }
 open.onclick=()=>{panel.hidden=!panel.hidden;open.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)refresh();};
 el('locationRefresh').onclick=refresh;
 el('locationGenerate').onclick=async()=>{
   if(!window.confirm('إنشاء رمز لجهاز جديد دون إلغاء الجهاز المربوط؟'))return;
   busy=true;controls();try{const s=await admin('pair_code');if(s.status==='full'){message('الحد الأقصى جهازان. ألغ ربط أحدهما أولا.');return;}if(!s.code)throw new Error('invalid code');el('locationCode').textContent=s.code;el('locationCodeBox').hidden=false;message('ابعث الرمز لديما على الخاص. صالح لعشر دقائق.');}catch(e){message('تعذر إنشاء الرمز. حاول مرة ثانية.');}finally{busy=false;controls();}
 };
 if(el('locationNativeIssue'))el('locationNativeIssue').onclick=async()=>{
 if(!paired||busy)return;
 if(!window.confirm('إنشاء رمز التطبيق يلغي جلسة المشاركة السابقة. الرمز خاص بجهازك أنت. متأكد؟'))return;
 clearLocal();busy=true;controls();
 try{const s=await call('dima_location_issue_native',{});if(!/^[0-9a-f]{64}$/.test(s.key))throw new Error('invalid key');nativeCode.textContent=s.key;nativeBox.hidden=false;message('انسخ الرمز والصقه بتطبيقك ثم فعّل المشاركة من التطبيق.');}
 catch(e){hideNative();message('تعذر إنشاء رمز التطبيق. تأكد من ربط جهاز ديما.');}
 finally{busy=false;controls();}
 };
 if(el('locationNativeCopy'))el('locationNativeCopy').onclick=async()=>{try{await navigator.clipboard.writeText(nativeCode.textContent);message('تم نسخ رمز التطبيق. الصقه بتطبيقك فقط.');hideNative();}catch(e){message('انسخ الرمز يدويا.');}};
 el('locationCopy').onclick=async()=>{try{await navigator.clipboard.writeText(el('locationCode').textContent);message('تم نسخ الرمز. ابعثه لديما على الخاص.');}catch(e){message('حدد الرمز وانسخه يدويا.');}};
 el('locationRevoke').onclick=async()=>{if(!window.confirm('تلغي ربط جميع أجهزة ديما وتوقف مشاركة موقعك؟'))return;clearLocal();busy=true;controls();try{await admin('revoke');paired=false;deviceCount=0;el('locationDevices')?.replaceChildren();el('locationCode').textContent='';el('locationCodeBox').hidden=true;message('تم إلغاء الربط ومحو الموقع المخزن.');}catch(e){message('تعذر تأكيد الإلغاء. حاول مرة ثانية.');}finally{busy=false;controls();}};
 start.onclick=async()=>{
  if(!paired||busy||key)return;
  hideNative();
  busy=true;controls();message('اسمح بالوصول لموقعك من نافذة المتصفح...');
  try{
   const p=await place();const s=await admin('start');key=s.share_key;const expected=++generation;
   await publish(p,expected);timer=setInterval(tick,25000);
  }catch(e){clearLocal();try{await admin('stop');}catch(_){}message('تعذر بدء المشاركة. تأكد من إذن الموقع واتصال الإنترنت.');}
  finally{busy=false;controls();}
 };
 stop.onclick=async()=>{clearLocal();busy=true;controls();try{await admin('stop');message('توقفت المشاركة وتم مسح الموقع المخزن.');}catch(e){message('تعذر تأكيد الإيقاف فورا. أعد المحاولة؛ ينتهي عرض الموقع بعد دقيقتين.');}finally{busy=false;controls();}};
 el('logoutBtn')?.addEventListener('click',()=>{const browserWasSharing=!!key;clearLocal();if(browserWasSharing)void admin('stop').catch(()=>{});},{capture:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(key)tick();else if(!panel.hidden)refresh();}});
 window.addEventListener('pageshow',()=>{if(!panel.hidden)refresh();});
 controls();
}
if(el('locationViewer')){
 const panel=el('locationViewerBody'),open=el('locationViewerOpen'),out=el('locationViewerStatus'),form=el('locationPairForm'),map=el('locationMapInfo'),link=el('locationMapLink'),forget=el('locationForget');
 const storageKey='dima-location-device-token-v1';
 let timer=null,inFlight=false,epoch=0,token=null;
 try{token=localStorage.getItem(storageKey);}catch(_){}
 const msg=t=>out.textContent=t;
 const phone=el('phonePresence');
 const clearPhone=()=>{if(phone){phone.hidden=true;['phoneState','phoneBattery','phoneCharge','phoneActive','phoneSeen'].forEach(id=>el(id).textContent='');}};
 const stamp=t=>t&&Number.isFinite(Date.parse(t))?new Date(t).toLocaleString('ar-JO',{timeZone:'Asia/Amman'}):'غير متاح';
 function renderPhone(s){
  if(!phone)return;
  if(!s||s.status==='unpaired'){clearPhone();return;}
  const freshness=Date.now()-Date.parse(s.last_seen);
  const live=s.status==='live'&&Number.isFinite(freshness)&&freshness<=120000;
  const offline=s.status==='offline'||(s.status==='live'&&!live);
  const states={active:'شاشة عاصم مفتوحة — النشاط غير معروف',recent:'عاصم نشط مؤخرا',open_idle:'الشاشة مفتوحة — بدون نشاط ملحوظ',open_unknown:'الشاشة مفتوحة — النشاط غير معروف',locked:'شاشة عاصم مضاءة والهاتف مقفل',idle:'هاتف عاصم في وضع الخمول'};
  el('phoneState').textContent=live?(states[s.screen_state]||'حالة الهاتف غير معروفة'):offline?'هاتف عاصم غير متصل بالمشاركة':'مشاركة حالة الهاتف غير متاحة حاليا';
  el('phoneDot').dataset.state=live?s.screen_state:'offline';
  el('phoneBattery').textContent=live&&Number.isInteger(s.battery)?'🔋 '+s.battery.toLocaleString('ar-JO')+'٪':'';
  el('phoneCharge').textContent=live&&typeof s.plugged==='boolean'?(s.plugged?'الهاتف متصل بالشاحن ⚡':'الهاتف غير متصل بالشاحن'):'';
  el('phoneActive').textContent=(live||offline)&&s.last_active?'آخر نشاط ملحوظ: '+stamp(s.last_active):'';
  el('phoneSeen').textContent=(live||offline)&&s.last_seen?'آخر اتصال: '+stamp(s.last_seen):'';
  phone.hidden=false;
 }
 const clearMap=()=>{map.hidden=true;link.removeAttribute('href');el('locationUpdated').textContent='';};
 function saveToken(value){token=value;try{if(value)localStorage.setItem(storageKey,value);else localStorage.removeItem(storageKey);}catch(_){}}
 function showUnpaired(){clearMap();clearPhone();form.hidden=false;forget.hidden=true;msg('اربطي جهازك برمز عاصم لمرة واحدة حتى تقدري تشوفي موقعه.');}
 async function refresh(){
  if(panel.hidden||document.hidden||inFlight)return;
  if(!token){showUnpaired();return;}
  const requested=token,requestEpoch=epoch;inFlight=true;
  try{
   const [s,phoneData]=await Promise.all([viewer('read',requested),call('dima_location_phone_view',{credential:requested}).catch(()=>null)]);
   if(panel.hidden||document.hidden||token!==requested||requestEpoch!==epoch)return;
   if(s.status==='unpaired'){saveToken(null);showUnpaired();return;}
   form.hidden=true;forget.hidden=false;renderPhone(phoneData);
   if(s.status!=='live'){clearMap();msg('عاصم مش مشارك موقعه حاليا. رح يظهر هون لما يفعّل المشاركة.');return;}
   if(!Number.isFinite(s.latitude)||!Number.isFinite(s.longitude)||!Number.isFinite(s.accuracy)||!s.updated_at){clearMap();msg('لا يوجد موقع متاح.');return;}
   const age=Date.now()-Date.parse(s.updated_at);
   if(!Number.isFinite(age)||age>120000){clearMap();msg('موقع عاصم مش محدث حاليا.');return;}
   link.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.latitude+','+s.longitude);
   el('locationUpdated').textContent='آخر تحديث: '+new Date(s.updated_at).toLocaleString('ar-JO')+' · الدقة التقريبية '+Math.round(s.accuracy).toLocaleString('ar-JO')+' متر';
   map.hidden=false;msg('عاصم مشارك موقعه معك ♡');
  }catch(e){if(requestEpoch===epoch&&!panel.hidden){clearMap();clearPhone();msg('تعذر تحديث الموقع. تأكدي من اتصال الإنترنت.');}}finally{inFlight=false;}
 }
 open.onclick=()=>{
   panel.hidden=!panel.hidden;open.setAttribute('aria-expanded',String(!panel.hidden));epoch++;
   if(panel.hidden){clearInterval(timer);timer=null;clearMap();clearPhone();}
   else{clearMap();clearPhone();refresh();timer=setInterval(refresh,15000);}
 };
 el('locationViewerRefresh').onclick=refresh;
 form.onsubmit=async e=>{
   e.preventDefault();
   const code=el('locationPairCode').value.trim().toLowerCase().replace(/[\s-]/g,'');
   if(!/^[0-9a-f]{32}$/.test(code)){msg('تأكدي من الرمز وحاولي مرة ثانية.');return;}
   el('locationPairButton').disabled=true;
   try{const s=await viewer('pair',code);if(s.status!=='paired'||!s.token){msg(s.status==='full'?'الجهازان مربوطان حاليا. اطلبي من عاصم إلغاء أحدهما.':'الرمز غير صالح أو انتهت صلاحيته. اطلبي رمز جديد.');return;}saveToken(s.token);el('locationPairCode').value='';form.hidden=true;forget.hidden=false;msg('تم الربط بنجاح ♡');await refresh();}
   catch(e){msg('تعذر الربط. حاولي مرة ثانية.');}finally{el('locationPairButton').disabled=false;}
 };
 forget.onclick=async()=>{if(!window.confirm('بدك تلغي ربط هذا الجهاز فقط؟'))return;forget.disabled=true;try{if(token)await viewer('forget',token);epoch++;saveToken(null);showUnpaired();}catch(e){msg('تعذر إلغاء الربط. حاولي مرة ثانية.');}finally{forget.disabled=false;}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){epoch++;clearMap();clearPhone();}else refresh();});
 // Clear a displayed map if the network stalls; never leave stale coordinates visible.
 setInterval(()=>{if((!map.hidden||(phone&&!phone.hidden))&&inFlight){clearMap();clearPhone();msg('جاري التحقق من آخر موقع...');}},20000);
 if(token){panel.hidden=false;open.setAttribute('aria-expanded','true');refresh();timer=setInterval(refresh,15000);}
}
})();