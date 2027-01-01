'use strict';
(async()=>{
 const cfg=self.RELEASE_CONFIG,status=document.getElementById('status'),button=document.getElementById('google'),logout=document.getElementById('logout');
 const scope=new URL(cfg.scopePath,location.origin),allowed=new Set(['','index.html','admin.html','access.html','asem.html','cinema.html','diary.html','home.html','knowledge.html','fun.html','letters.html','our-dream.html','private-calendar.html']);
 const nativeApp=/\bAsemDiwanNative\/2\b/.test(navigator.userAgent);
 if(nativeApp){button.hidden=true;document.title='ديوان عاصم';status.textContent='جاري فتح الديوان…';}
 let nativeForm=null;
 const RETRY='private-release-retry-v1',FLOW='private-release-google-flow-v1',OLD_FLOW='dima-google-flow-v1',TAB='dima-private-tab-session-v1';
 function validPath(url){const u=new URL(url,scope);const name=u.pathname.startsWith(scope.pathname)?u.pathname.slice(scope.pathname.length):null;return u.origin===scope.origin&&allowed.has(name)?u:null;}
 function safeTarget(url){const u=validPath(url);if(!u)return new URL('',scope);const v=new URL(u.pathname,scope);if(u.searchParams.get('preview')==='asem'){v.searchParams.set('preview','asem');v.searchParams.set('from','site');if(u.searchParams.get('ramadan')==='preview')v.searchParams.set('ramadan','preview');if(u.pathname.endsWith('/private-calendar.html')&&u.searchParams.get('demoRole')==='viewer')v.searchParams.set('demoRole','viewer')}if(u.pathname.endsWith('/cinema.html')&&/^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get('v')||''))v.searchParams.set('v',u.searchParams.get('v'));if(['#cinemaChat','#locationViewer','#shareVisit'].includes(u.hash))v.hash=u.hash;return v;}
 function fail(msg){status.textContent=msg;button.disabled=false;if(nativeForm)nativeForm.hidden=false;}
 if(window.top!==window.self||location.origin!==cfg.allowedOrigin){button.hidden=true;fail('المحتوى مغلق.');return;}
 if(!navigator.serviceWorker||!window.supabase){button.hidden=true;fail('يلزم متصفح يدعم الحماية.');return;}
 const db=window.supabase.createClient(cfg.base,cfg.anonKey,{auth:{flowType:'pkce',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true,storageKey:cfg.storageKey}});
 const reg=await navigator.serviceWorker.register(new URL('sw.js',scope),{scope:scope.pathname,updateViaCache:'none'});try{await reg.update()}catch(_){}await navigator.serviceWorker.ready;
 function askWorker(sw,data,ms=6500){return new Promise((resolve,reject)=>{const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error('worker timeout'))},ms);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};try{sw.postMessage(data,[ch.port2])}catch(error){clearTimeout(timer);ch.port1.close();reject(error)}})}
 async function controller(){const deadline=Date.now()+18000;while(Date.now()<deadline){const sw=navigator.serviceWorker.controller;if(sw){try{const reply=await askWorker(sw,{type:'HELLO'},1200);if(reply?.ok&&reply.release===cfg.release)return sw;}catch(_){}}await new Promise(r=>setTimeout(r,350));}throw Error('current protection worker not activated');}
 async function workerMessage(data){return askWorker(await controller(),data);}

 const here=new URL(location.href),callback=here.pathname===new URL('access.html',scope).pathname&&(here.searchParams.has('code')||here.searchParams.has('error'));
 let target=safeTarget(here);if(here.pathname.endsWith('/access.html')&&!callback){const n=here.searchParams.get('next');target=n&&allowed.has(n)&&n!=='access.html'?safeTarget(n+(here.searchParams.get('preview')==='asem'?'?preview=asem':'')):new URL('',scope);}
 function saveFlow(){sessionStorage.setItem(FLOW,JSON.stringify({when:Date.now(),target:target.pathname+target.search+target.hash}));}
 if(callback){let flow;try{flow=JSON.parse(sessionStorage.getItem(FLOW)||'null')}catch(_){}if(flow?.when&&Date.now()-flow.when>=0&&Date.now()-flow.when<1800000)target=safeTarget(flow.target);else{try{const old=JSON.parse(sessionStorage.getItem(OLD_FLOW)||'null');if(old?.when&&Date.now()-old.when>=0&&Date.now()-old.when<1800000)target=safeTarget((allowed.has(old.next)?old.next:'index.html')+(old.preview?'?preview=asem':''));}catch(_){target=new URL('',scope)}}}
 function clearTab(){sessionStorage.removeItem(TAB);sessionStorage.removeItem(RETRY);sessionStorage.removeItem(FLOW);sessionStorage.removeItem(OLD_FLOW);}
 async function lock(){clearTab();try{await workerMessage({type:'CLEAR'})}catch(_){}}
 async function unlock(session){if(!session?.access_token||!session.user?.id)throw Error('no session');
 if(nativeForm){nativeForm.hidden=true;status.textContent='جاري استعادة جلستك…';}
 const [actual,resp]=await Promise.all([db.auth.getUser(session.access_token),fetch(cfg.base+'/rest/v1/cinema_chat_members_v1?select=user_id,seat&user_id=eq.'+encodeURIComponent(session.user.id),{headers:{apikey:cfg.anonKey,Authorization:'Bearer '+session.access_token},cache:'no-store',redirect:'error',credentials:'omit'})]);if(actual.error||actual.data?.user?.id!==session.user.id)throw Error('identity verification failed');
 if(!resp.ok)throw Error('member verification failed');const rows=await resp.json(),m=rows.find(x=>x.user_id===session.user.id&&['dima','asem'].includes(x.seat));if(!m||(nativeApp&&m.seat!=='asem'))throw Error('not approved');
 const expires=Math.min(Number(session.expires_at)*1000,Date.now()+3600000);if(!(expires>Date.now()+5000))throw Error('expired');
 const result=await workerMessage({type:'AUTH',token:session.access_token});if(!result?.ok||result.seat!==m.seat)throw Error('asset permission denied');
 sessionStorage.setItem(TAB,JSON.stringify({token:session.access_token,uid:session.user.id,email:String(actual.data.user.email||'').toLowerCase(),seat:m.seat,expires}));
 sessionStorage.removeItem(FLOW);sessionStorage.removeItem(OLD_FLOW);sessionStorage.setItem(RETRY,nativeApp?String(Date.now()):'1');
 const file=target.pathname.slice(scope.pathname.length);if(m.seat==='dima'&&(file==='admin.html'||file==='asem.html'||target.searchParams.has('preview')))target=new URL('',scope);
 if(m.seat==='asem'&&(file===''||file==='index.html')&&!target.searchParams.has('preview'))target=new URL('admin.html',scope);
 location.replace(target.href);
 }

 function setupNativeOtp(){
   if(!nativeApp)return;
   // The user-agent only chooses the login UI. Authorization remains the server membership and asset-key checks above.
   document.title='ديوان عاصم';
   const main=document.querySelector('main'), heading=main.querySelector('h1'), intro=main.querySelector('p');
   heading.textContent='ديوان عاصم';intro.textContent='مساحتك الخاصة .. سجل دخولك بالبريد المعتمد ورمز التحقق.';
   button.hidden=true;
   const form=document.createElement('form');form.id='nativeOtp';form.autocomplete='off';form.hidden=true;nativeForm=form;
   const emailLabel=document.createElement('label');emailLabel.textContent='بريدك الالكتروني';emailLabel.htmlFor='nativeEmail';
   const email=document.createElement('input');email.id='nativeEmail';email.type='email';email.required=true;email.autocomplete='email';email.dir='ltr';email.placeholder='name@example.com';
   const request=document.createElement('button');request.type='button';request.textContent='ارسال رمز الدخول';
   const codeLabel=document.createElement('label');codeLabel.textContent='رمز التحقق من البريد';codeLabel.htmlFor='nativeCode';codeLabel.hidden=true;
   const code=document.createElement('input');code.type='text';code.id='nativeCode';code.inputMode='numeric';code.autocomplete='one-time-code';code.maxLength=10;code.dir='ltr';code.hidden=true;code.placeholder='رمز التحقق';
   const verify=document.createElement('button');verify.type='submit';verify.textContent='دخول الديوان';verify.hidden=true;
   form.append(emailLabel,email,request,codeLabel,code,verify);main.insertBefore(form,logout);
   let sentEmail='', sending=false, verifying=false, cooldownUntil=0;
   function cleanDigits(s){return s.trim().replace(/[٠-٩]/g,n=>String(n.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,n=>String(n.charCodeAt(0)-0x6f0))}
   function requestState(){request.disabled=sending||verifying||Date.now()<cooldownUntil;}
   email.addEventListener('input',()=>{if(email.value.trim().toLowerCase()!==sentEmail){code.value='';code.hidden=true;codeLabel.hidden=true;verify.hidden=true;}});
   request.addEventListener('click',async()=>{
     if(sending||verifying||Date.now()<cooldownUntil||!email.reportValidity())return;
     const address=email.value.trim().toLowerCase();sending=true;requestState();status.textContent='جاري طلب الرمز…';
     try{await lock();const result=await db.auth.signInWithOtp({email:address,options:{shouldCreateUser:false}});if(result.error)throw result.error;
       sentEmail=address;cooldownUntil=Date.now()+60000;code.hidden=false;codeLabel.hidden=false;verify.hidden=false;status.textContent='اذا كان البريد معتمدا سيصلك رمز. افتح بريدك وادخل الرمز هنا.';code.focus();
       setTimeout(()=>requestState(),60500);
     }catch(error){status.textContent=error?.status===429?'انتظر قليلا قبل طلب رمز آخر.':'تعذر ارسال رمز الدخول. تأكد من البريد المعتمد وحاول لاحقا.';}
     finally{sending=false;requestState();}
   });
   form.addEventListener('submit',async e=>{
     e.preventDefault();if(verifying||sending||!sentEmail||email.value.trim().toLowerCase()!==sentEmail)return;
     const token=cleanDigits(code.value);if(!/^\d{6,10}$/.test(token)){status.textContent='ادخل الرمز الذي وصلك بالبريد.';return;}
     verifying=true;requestState();verify.disabled=true;status.textContent='جاري التحقق…';
     try{const result=await db.auth.verifyOtp({email:sentEmail,token,type:'email'});if(result.error)throw result.error;
       code.value='';target=safeTarget('admin.html');await unlock(result.data.session);
     }catch(error){await lock();try{await db.auth.signOut({scope:'local'})}catch(_){}fail('الرمز غير صحيح أو انتهت صلاحيته أو الحساب غير مصرح له. حاول مرة ثانية.');}
     finally{verifying=false;verify.disabled=false;requestState();}
   });
 }
 setupNativeOtp();

 button.addEventListener('click',async()=>{button.disabled=true;status.textContent='جارٍ التحقق…';try{await lock();saveFlow();const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL('access.html',scope).href,queryParams:{prompt:'select_account'}}});if(error)throw error;}catch(_){fail('تعذر فتح تسجيل الدخول. حاولي مجددًا.');}});
 logout.addEventListener('click',async()=>{await lock();try{await db.auth.signOut({scope:'local'})}finally{location.replace(scope.href)}});
 navigator.serviceWorker.addEventListener('message',async e=>{if(e.data?.type==='LOGOUT_SIGNAL'){clearTab();try{await db.auth.signOut({scope:'local'})}catch(_){}location.replace(scope.href)}});
 try{
   if(callback){await workerMessage({type:'CLEAR'});sessionStorage.removeItem(RETRY);if(here.searchParams.has('error')||!here.searchParams.get('code'))throw Error('OAuth callback failed');const r=await db.auth.exchangeCodeForSession(here.searchParams.get('code'));if(r.error)throw r.error;await unlock(r.data.session);}
   else{const r=await db.auth.getSession();const previous=sessionStorage.getItem(RETRY);if(r.data?.session){logout.hidden=false;if(previous&&(!nativeApp||(Date.now()-Number(previous)>=0&&Date.now()-Number(previous)<15000))){sessionStorage.removeItem(RETRY);fail(nativeApp?'تعذر فتح الديوان مؤقتا. أعد فتح التطبيق أو سجل الدخول مجددا.':'تعذر فتح المحتوى المحمي. اضغطي للدخول مجددًا.');return;}await unlock(r.data.session);}else if(nativeForm){nativeForm.hidden=false;status.textContent='سجل دخولك بالبريد المعتمد.';}}
 }catch(_){await lock();fail('هذا الحساب غير مصرح له، أو انتهت الجلسة.');}
})().catch(()=>{document.getElementById('status').textContent='تعذر تشغيل الحماية. المحتوى مغلق.';});
