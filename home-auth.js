'use strict';
(async()=>{
 const isAsem=new URLSearchParams(location.search).get('player')==='asem';
 const gate=document.getElementById('authGate'),game=document.getElementById('gameWrap'),tabs=document.getElementById('tabs');
 const deny=(message)=>{gate.hidden=false;gate.querySelector('p').textContent=message;game.hidden=true;tabs.hidden=true};
 const load=src=>new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=()=>reject(Error('تعذر تحميل اللعبة'));document.body.append(script)});
 try{
 if(isAsem){
 deny('جاري التحقق من دخول عاصم...');
 const cfg=window.APP_CONFIG||{};if(!window.supabase||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)throw Error('تعذر الاتصال بالإدارة');
 const db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
 const {data:{user},error}=await db.auth.getUser();
 if(error||!user){deny('لازم تسجل دخولك للإدارة بحساب عاصم أولاً.');return}
 const {data:admin,error:adminError}=await db.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
 if(adminError||!admin){deny('هاي الشخصية مخصصة لعاصم بعد تسجيل الدخول بحساب الإدارة.');return}
 window.HOME_ADMIN=db;window.HOME_PLAYER='asem';
 db.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){window.HOME_ADMIN=null;deny('انتهى تسجيل الدخول. ارجع للإدارة.');location.replace('admin.html')}});
 document.getElementById('backHome').href='admin.html';document.getElementById('backHome').textContent='العودة للإدارة';
 }else window.HOME_PLAYER='dima';
 gate.hidden=true;game.hidden=false;tabs.hidden=false;
 await load('home.js?v=4');await load('home3d.js?v=3');
 }catch(e){deny(e.message||'تعذر فتح اللعبة. حاول مرة ثانية.')}
})();
