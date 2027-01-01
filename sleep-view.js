;(() => {
 'use strict';
 if(location.origin!=='https://esamalfawaz.github.io'||!location.pathname.startsWith('/to_dima/')||new URLSearchParams(location.search).has('preview'))return;
 const ready=()=>{const gate=window.DIMA_GATE_READY; if(gate&&typeof gate.then==='function')gate.then(ok=>{if(ok)mount()});else mount();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
 function mount(){
   const panel=document.getElementById('locationViewerBody'),phone=document.getElementById('phonePresence');
   if(!panel||!phone||document.getElementById('sleepPresence'))return;
   const row=document.createElement('p');row.id='sleepPresence';row.hidden=true;row.setAttribute('role','status');row.setAttribute('aria-live','polite');row.className='phone-sleep-estimate';row.style.margin='12px 0 0';row.style.color='inherit';phone.append(row);
   const token=()=>{try{return localStorage.getItem('dima-location-device-token-v1')}catch(_){return null}};
   const clear=()=>{row.hidden=true;row.textContent='';};
   let busy=false,epoch=0,lastLive=0;
   async function update(){
     const t=token();if(document.hidden||panel.hidden||phone.hidden||!t||!/^[0-9a-f]{64}$/.test(t)){epoch++;clear();return;}
     if(busy)return;let requestEpoch=epoch;busy=true;
     try{
       if(typeof db==='undefined'||!db){clear();return;}
       // Server requires Dima's authenticated seat AND current paired device token.
       const {data,error}=await db.rpc('dima_location_sleep_view',{credential:t});
       if(requestEpoch!==epoch||document.hidden||panel.hidden||phone.hidden||t!==token()){clear();return;}
       const seen=Date.parse(data?.seen_at);
       if(error||data?.status!=='live'||!Number.isFinite(seen)||Date.now()-seen>120000){clear();return;}
       lastLive=Date.now();
       if(data.state==='sleep_likely'){
         let since=Date.parse(data.sleep_since);
         row.textContent='🌙 عاصم غالبا نايم'+(Number.isFinite(since)?' من حوالي '+new Date(since).toLocaleTimeString('ar-JO',{timeZone:'Asia/Amman',hour:'numeric',minute:'2-digit'}):'')+' (تقدير الهاتف)';
       }else if(data.state==='awake_likely')row.textContent='☀️ عاصم غالبا مستيقظ (تقدير الهاتف)';
       else if(data.state==='unknown')row.textContent='🌙 حالة نوم عاصم غير واضحة حاليا';
       else{clear();return;}
       row.hidden=false;
     }catch(_){clear();}finally{busy=false;}
   }
   const reset=()=>{epoch++;clear();if(!document.hidden&&!panel.hidden&&!phone.hidden)update();};
   document.addEventListener('visibilitychange',reset);
   window.addEventListener('pagehide',()=>{epoch++;clear();});
   new MutationObserver(reset).observe(panel,{attributes:true,attributeFilter:['hidden']});
   new MutationObserver(reset).observe(phone,{attributes:true,attributeFilter:['hidden']});
   document.getElementById('locationViewerRefresh')?.addEventListener('click',update);
   setInterval(()=>{if(lastLive&&Date.now()-lastLive>120000)clear();if(document.hidden||panel.hidden||phone.hidden||!token())clear();else update();},15000);
   update();
 }
})();
