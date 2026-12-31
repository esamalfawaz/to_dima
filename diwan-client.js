'use strict';
(()=>{const same=location.origin==='https://esamalfawaz.github.io'&&location.pathname.startsWith('/to_dima/');if(!same)return;
 const native=/\bAsemDiwanNative\/2\b/.test(navigator.userAgent),scope=new URL('/to_dima/',location.origin),workerURL=new URL('sw.js',scope).href;
 const worker=()=>navigator.serviceWorker&&navigator.serviceWorker.controller;
 let pending=false,last=0,prefetched=false;
 function session(){try{const s=JSON.parse(sessionStorage.getItem('dima-private-tab-session-v1')||'null');return s?.seat==='asem'&&s.token&&s.expires>Date.now()+5000?s:null;}catch(_){return null;}}
 function ask(type,token){return new Promise((resolve,reject)=>{const sw=worker();if(!sw||sw.scriptURL!==workerURL)return reject(Error('worker'));const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error('timeout'))},7000);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};sw.postMessage(token?{type,token}:{type},[ch.port2]);});}
 async function warm(){if(!native||prefetched||!new URL(location.href).searchParams.has('preview'))return;prefetched=true;try{await ask('PREFETCH')}catch(_){}}
 async function update(){if(!native||document.hidden||pending||Date.now()-last<120000)return;pending=true;last=Date.now();try{const reg=await navigator.serviceWorker.getRegistration(scope.href);if(reg&&reg.active?.scriptURL===workerURL)await reg.update();}catch(_){}finally{pending=false;}}
 if(native&&navigator.serviceWorker){navigator.serviceWorker.addEventListener('controllerchange',async()=>{const s=session();if(s)try{await ask('AUTH',s.token)}catch(_){};prefetched=false;warm()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){update();warm()}});setTimeout(()=>{update();warm()},900);setInterval(update,120000);}

 if(native)return;
 const splash=document.getElementById('diwan-loading');if(!splash)return;
 let timeout=0,finishTimer=0,shownAt=0;
 const minDisplay=2000;
 function hideNow(){clearTimeout(timeout);clearTimeout(finishTimer);splash.hidden=true;shownAt=0;}
 function hide(){clearTimeout(finishTimer);if(splash.hidden)return;const remaining=Math.max(0,minDisplay-(Date.now()-shownAt));if(remaining)finishTimer=setTimeout(hideNow,remaining);else hideNow();}
 function show(){clearTimeout(timeout);clearTimeout(finishTimer);shownAt=Date.now();splash.hidden=false;timeout=setTimeout(hideNow,5000);}
 show();
 if(document.readyState==='complete')hide();else window.addEventListener('load',hide,{once:true});
 window.addEventListener('pageshow',e=>{if(e.persisted)hideNow()});
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||a.download||a.target&&a.target!=='_self'||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;let u;try{u=new URL(a.href,location.href)}catch(_){return}if(u.origin===location.origin&&u.pathname.startsWith('/to_dima/')&&(u.pathname!==location.pathname||u.search!==location.search)){setTimeout(()=>{if(!e.defaultPrevented)show()},0);}},false);
})();