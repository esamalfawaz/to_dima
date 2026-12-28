'use strict';
(async()=>{
 const cfg=self.RELEASE_CONFIG,status=document.getElementById('status'),button=document.getElementById('google'),logout=document.getElementById('logout');
 const scope=new URL(cfg.scopePath,location.origin),allowed=new Set(['','index.html','admin.html','access.html','asem.html','cinema.html','diary.html','home.html','knowledge.html','letters.html','our-dream.html','private-calendar.html']);
 const RETRY='private-release-retry-v1',FLOW='private-release-google-flow-v1',OLD_FLOW='dima-google-flow-v1',TAB='dima-private-tab-session-v1';
 function validPath(url){const u=new URL(url,scope);const name=u.pathname.startsWith(scope.pathname)?u.pathname.slice(scope.pathname.length):null;return u.origin===scope.origin&&allowed.has(name)?u:null;}
 function safeTarget(url){const u=validPath(url);if(!u)return new URL('',scope);const v=new URL(u.pathname,scope);if(u.searchParams.get('preview')==='asem'){v.searchParams.set('preview','asem');v.searchParams.set('from','site')}return v;}
 function fail(msg){status.textContent=msg;button.disabled=false;}
 if(window.top!==window.self||location.origin!==cfg.allowedOrigin){button.hidden=true;fail('المحتوى مغلق.');return;}
 if(!navigator.serviceWorker||!window.supabase){button.hidden=true;fail('يلزم متصفح يدعم الحماية.');return;}
 const db=window.supabase.createClient(cfg.base,cfg.anonKey,{auth:{flowType:'pkce',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true,storageKey:cfg.storageKey}});
 const reg=await navigator.serviceWorker.register(new URL('sw.js',scope),{scope:scope.pathname,updateViaCache:'none'});try{await reg.update()}catch(_){}await navigator.serviceWorker.ready;
 function controller(){if(navigator.serviceWorker.controller)return Promise.resolve(navigator.serviceWorker.controller);return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('controller timeout')),7000);navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve(navigator.serviceWorker.controller)},{once:true});});}
 async function workerMessage(data){const sw=await controller(),ch=new MessageChannel();return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('worker timeout')),6500);ch.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};sw.postMessage(data,[ch.port2]);});}
 const here=new URL(location.href),callback=here.pathname===new URL('access.html',scope).pathname&&(here.searchParams.has('code')||here.searchParams.has('error'));
 let target=safeTarget(here);if(here.pathname.endsWith('/access.html')&&!callback){const n=here.searchParams.get('next');target=n&&allowed.has(n)&&n!=='access.html'?safeTarget(n+(here.searchParams.get('preview')==='asem'?'?preview=asem':'')):new URL('',scope);}
 function saveFlow(){sessionStorage.setItem(FLOW,JSON.stringify({when:Date.now(),target:target.pathname+target.search}));}
 if(callback){let flow;try{flow=JSON.parse(sessionStorage.getItem(FLOW)||'null')}catch(_){}if(flow?.when&&Date.now()-flow.when>=0&&Date.now()-flow.when<1800000)target=safeTarget(flow.target);else{try{const old=JSON.parse(sessionStorage.getItem(OLD_FLOW)||'null');if(old?.when&&Date.now()-old.when>=0&&Date.now()-old.when<1800000)target=safeTarget((allowed.has(old.next)?old.next:'index.html')+(old.preview?'?preview=asem':''));}catch(_){target=new URL('',scope)}}}
 function clearTab(){sessionStorage.removeItem(TAB);sessionStorage.removeItem(RETRY);sessionStorage.removeItem(FLOW);sessionStorage.removeItem(OLD_FLOW);}
 async function lock(){clearTab();try{await workerMessage({type:'CLEAR'})}catch(_){}}
 async function unlock(session){if(!session?.access_token||!session.user?.id)throw Error('no session');
 const actual=await db.auth.getUser(session.access_token);if(actual.error||actual.data?.user?.id!==session.user.id)throw Error('identity verification failed');
 const resp=await fetch(cfg.base+'/rest/v1/cinema_chat_members_v1?select=user_id,seat&user_id=eq.'+encodeURIComponent(session.user.id),{headers:{apikey:cfg.anonKey,Authorization:'Bearer '+session.access_token},cache:'no-store',redirect:'error',credentials:'omit'});
 if(!resp.ok)throw Error('member verification failed');const rows=await resp.json(),m=rows.find(x=>x.user_id===session.user.id&&['dima','asem'].includes(x.seat));if(!m)throw Error('not approved');
 const expires=Math.min(Number(session.expires_at)*1000,Date.now()+3600000);if(!(expires>Date.now()+5000))throw Error('expired');
 const result=await workerMessage({type:'AUTH',token:session.access_token});if(!result?.ok||result.seat!==m.seat)throw Error('asset permission denied');
 sessionStorage.setItem(TAB,JSON.stringify({token:session.access_token,uid:session.user.id,email:String(actual.data.user.email||'').toLowerCase(),seat:m.seat,expires}));
 sessionStorage.removeItem(FLOW);sessionStorage.removeItem(OLD_FLOW);sessionStorage.setItem(RETRY,'1');
 const file=target.pathname.slice(scope.pathname.length);if(m.seat==='dima'&&(file==='admin.html'||file==='asem.html'||target.searchParams.has('preview')))target=new URL('',scope);
 if(m.seat==='asem'&&(file===''||file==='index.html')&&!target.searchParams.has('preview'))target=new URL('admin.html',scope);
 location.replace(target.href);
 }
 button.addEventListener('click',()=>{status.textContent='سجّل الدخول بالموقع الحالي ثم ارجع لهذه الصفحة التجريبية.';location.assign('https://esamalfawaz.github.io/to_dima/access.html');});
 logout.addEventListener('click',async()=>{await lock();try{await db.auth.signOut({scope:'local'})}finally{location.replace(scope.href)}});
 navigator.serviceWorker.addEventListener('message',async e=>{if(e.data?.type==='LOGOUT_SIGNAL'){clearTab();try{await db.auth.signOut({scope:'local'})}catch(_){}location.replace(scope.href)}});
 try{
   if(callback){await workerMessage({type:'CLEAR'});sessionStorage.removeItem(RETRY);if(here.searchParams.has('error')||!here.searchParams.get('code'))throw Error('OAuth callback failed');const r=await db.auth.exchangeCodeForSession(here.searchParams.get('code'));if(r.error)throw r.error;await unlock(r.data.session);}
   else{const r=await db.auth.getSession();const previous=sessionStorage.getItem(RETRY);if(r.data?.session){logout.hidden=false;if(previous){sessionStorage.removeItem(RETRY);fail('تعذر فتح المحتوى المحمي. اضغطي للدخول مجددًا.');return;}await unlock(r.data.session);}}
 }catch(_){await lock();fail('هذا الحساب غير مصرح له، أو انتهت الجلسة.');}
})().catch(()=>{document.getElementById('status').textContent='تعذر تشغيل الحماية. المحتوى مغلق.';});
