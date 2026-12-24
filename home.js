'use strict';
const $=id=>document.getElementById(id), c=$('world'), g=c.getContext('2d');
const ar=n=>Number(n).toLocaleString('ar-JO'), esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const KEY='our-home-v1', CODE='our-home-code';
const people={dima:'ديما',asem:'عاصم',hala:'هالة'};
const rooms={bed:[30,30,410,180],nursery:[460,30,410,180],living:[30,225,410,195],kitchen:[460,225,410,195],garden:[30,440,840,185]};
const centers={bed:[230,145],nursery:[665,150],living:[250,367],kitchen:[655,367],garden:[455,555]};
const initial=()=>({coins:500,stock:{بيض:3,حليب:2,طحين:2,رز:3,بندورة:3,خيار:2,دجاج:1},meals:{},animals:{},plants:[],decor:0,clean:75,hala:80,flowers:0,lessons:[],notes:[],log:['أهلاً في بيت عاصم وديما وهالة ♡'],pos:{dima:[595,364],asem:[710,364],hala:[180,355]},acts:{}});
function restore(){try{return JSON.parse(localStorage.getItem(KEY))||initial()}catch{return initial()}}
let state=restore(),role=window.HOME_PLAYER==='asem'?'asem':'dima',tab='home',roomCode=localStorage.getItem(CODE)||'', connection=null,busy=false,version=0,sharedState=null,actionTime=0;
$('role').textContent='شخصيتي: '+people[role]; const other=()=>role==='dima'?'asem':'dima';
const items=[['بيض','🥚',5],['حليب','🥛',8],['طحين','🌾',6],['رز','🍚',8],['بندورة','🍅',5],['خيار','🥒',5],['دجاج','🍗',15],['بطاطا','🥔',5],['لحمة','🥩',22],['لبن','🥣',7],['سكر','🍬',5],['زبدة','🧈',8]];
const recipes=[['سلطة','🥗',{'بندورة':1,'خيار':1}],['مقلوبة','🍲',{'رز':1,'دجاج':1,'بطاطا':1}],['منسف','🍛',{'رز':1,'لحمة':1,'لبن':1}],['كيك','🍰',{'بيض':1,'طحين':1,'حليب':1,'سكر':1}],['فطور','🍳',{'بيض':1,'حليب':1}],['خبز','🥖',{'طحين':1,'زبدة':1}]];
const animalList=[['دجاجة','🐔',45,'بيض'],['بقرة','🐄',120,'حليب'],['خروف','🐑',85,'لبن'],['أرنب','🐇',35,null],['قطة','🐈',40,null]];
const seeds=[['بندورة','🍅',8],['خيار','🥒',8],['بطاطا','🥔',9],['قمح','🌾',10]];
const tabs=[['home','🏠','البيت'],['care','💕','اهتمام'],['cook','🍳','الطبخ'],['shop','🛒','السوق'],['farm','🌱','المزرعة'],['family','👧','هالة'],['quran','📖','القرآن'],['notes','💌','رسائل']];
const clone=x=>JSON.parse(JSON.stringify(x));
const add=(s,k,n=1)=>s.stock[k]=(s.stock[k]||0)+n;
function log(s,m){s.log=[m,...s.log].slice(0,20)}
function spend(s,n){if(s.coins<n)throw Error('ما معكم عملات كافية');s.coins-=n}
function use(s,k,n=1){if((s.stock[k]||0)<n)throw Error('ناقصكم '+k);add(s,k,-n)}
function event(s,actor,text,room,kind,target){if(room){const p=centers[room];if(target&&target!=='hala'&&['brush','heart'].includes(kind)){const t=s.pos[target];s.pos[actor]=[Math.max(55,Math.min(845,t[0]+(actor==='asem'?35:-35))),t[1]]}else{s.pos[actor]=[p[0]+(actor==='asem'?45:-45),p[1]];if(target==='hala')s.pos.hala=[p[0],p[1]]}}s.acts[actor]={text,kind:kind||'heart',until:actionTime+(['feed','brush'].includes(kind)?10000:5500),target};log(s,people[actor]+' '+text);}
function apply(s,a){actionTime=Number(a.at)||Date.now();const actor=a.actor, partner=actor==='dima'?'asem':'dima';switch(a.type){
case 'move':if(!Array.isArray(a.p)||a.p.length!==2||!a.p.every(Number.isFinite)||a.p[0]<30||a.p[0]>870||a.p[1]<30||a.p[1]>625)throw Error('مكان غير متاح');s.pos[actor]=a.p;break;
case 'buy':{const item=items.find(x=>x[0]===a.key);if(!item)throw Error('مكون غير موجود');spend(s,item[2]);add(s,item[0]);log(s,people[actor]+' اشترى '+item[0]);break}
case 'sell':{use(s,a.key);s.coins+=4;log(s,'تم بيع '+a.key);break}
case 'cook':{const r=recipes.find(x=>x[0]===a.key);if(!r)throw Error('وصفة غير موجودة');for(const [k,n] of Object.entries(r[2]))if((s.stock[k]||0)<n)throw Error('ناقصكم '+k+' من السوق');for(const [k,n] of Object.entries(r[2]))use(s,k,n);s.meals[a.key]=(s.meals[a.key]||0)+1;s.coins+=8;event(s,actor,'حضّر '+a.key,'kitchen','cook');break}
case 'eat':if(!s.meals[a.key])throw Error('الوجبة خلصت');s.meals[a.key]--;event(s,actor,'شارك '+a.key+' مع العائلة','living','heart',partner);break;
case 'clean':s.clean=Math.min(100,s.clean+12);s.coins+=6;event(s,actor,'رتّب البيت','living','clean');break;
case 'laundry':s.clean=Math.min(100,s.clean+8);s.coins+=5;event(s,actor,'غسل الملابس','bed','clean');break;
case 'dishes':s.clean=Math.min(100,s.clean+8);s.coins+=5;event(s,actor,'غسل الصحون','kitchen','clean');break;
case 'decor':spend(s,30);s.decor=(s.decor+1)%4;event(s,actor,'غيّر تنسيق الأثاث','living','heart');break;
case 'work':s.coins+=25;event(s,actor,'أنهى مهمة للبيت','garden','heart');break;
case 'care':{const events={brush:['مشّط شعر ديما','bed','brush','dima'],coffee:['حضّر قهوة لشريكه','kitchen','coffee',partner],hug:['حضن شريكه','living','heart',partner],hands:['مسك إيد شريكه','garden','heart',partner],rest:['اهتم براحة شريكه','living','heart',partner],gift:['أهدى وردة لشريكه','garden','heart',partner],walk:['تمشّى مع شريكه','garden','heart',partner]};const e=events[a.key];if(!e)throw Error('تفاعل غير موجود');if(a.key==='brush'&&actor!=='asem')throw Error('اختاري عاصم حتى يمشط شعر ديما');if(a.key==='gift'){spend(s,10);s.flowers++}event(s,actor,...e);break}
case 'family':{const e={feed:['أطعم هالة','kitchen','feed'],play:['لعب مع هالة','nursery','heart'],sleep:['قرأ قصة لهالة ونوّمها','nursery','heart'],wash:['اعتنى بهالة','nursery','clean'] }[a.key];if(!e)throw Error('تفاعل غير موجود');if(a.key==='feed')use(s,'حليب');s.hala=Math.min(100,s.hala+8);event(s,actor,...e,'hala');break}
case 'animal':{const e=animalList.find(x=>x[0]===a.key);if(!e)throw Error('حيوان غير موجود');spend(s,e[2]);if(!s.animals[e[0]])s.animals[e[0]]={count:0,hay:0,last:0};s.animals[e[0]].count++;event(s,actor,'اشترى '+a.key,'garden','heart');break}
case 'feedAnimal':{const e=s.animals[a.key];if(!e)throw Error('اشتري الحيوان أولاً');spend(s,3);e.hay+=1;event(s,actor,'اعتنى بـ '+a.key,'garden','heart');break}
case 'collect':{const e=s.animals[a.key],it=animalList.find(x=>x[0]===a.key);if(!e?.hay||!it?.[3])throw Error('اعتنِ بالحيوان قبل الجمع');if(actionTime-e.last<30000)throw Error('انتظر شوي حتى يجهز المنتج');e.hay--;e.last=actionTime;add(s,it[3],e.count);event(s,actor,'جمع '+it[3],'garden','heart');break}
case 'plant':{const e=seeds.find(x=>x[0]===a.key);if(!e||typeof a.id!=='string'||a.id.length>80)throw Error('بذور غير متاحة');if(s.plants.length>=8)throw Error('الحديقة ممتلئة');spend(s,e[2]);s.plants.push({id:a.id,key:a.key,water:0,grown:0});event(s,actor,'زرع '+a.key,'garden','heart');break}
case 'water':{const p=s.plants.find(x=>x.id===a.id);if(!p||p.grown)throw Error('النبتة جاهزة للحصاد');p.water++;if(p.water===2)p.grown=actionTime+15000;event(s,actor,'سقى الزرع','garden','heart');break}
case 'harvest':{const p=s.plants.find(x=>x.id===a.id);if(!p?.grown||p.grown>actionTime)throw Error('لسا المحصول مش جاهز');s.plants=s.plants.filter(x=>x.id!==a.id);add(s,p.key==='قمح'?'طحين':p.key,3);event(s,actor,'حصد '+p.key,'garden','heart');break}
case 'lesson':if(!['الفاتحة','الإخلاص','الفلق','الناس','العصر','الكوثر'].includes(a.key))throw Error('سورة غير متاحة');if(!s.lessons.includes(a.key)){s.lessons.push(a.key);s.flowers++;s.coins+=12}event(s,actor,'راجع '+a.key,'bed','heart',partner);break;
case 'note':if(typeof a.text!=='string'||!a.text.trim()||a.text.length>300)throw Error('اكتب رسالة من ١ إلى ٣٠٠ حرف');s.notes=[{from:actor,text:a.text,at:actionTime},...s.notes].slice(0,30);event(s,actor,'ترك رسالة حب','living','heart');break;
default:throw Error('عملية غير معروفة')}return s}
const bytes=s=>new TextEncoder().encode(s),hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''),hash=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function connect(code){if(!/^[a-f0-9]{40}$/.test(code))throw Error('رمز الربط غير صحيح');const token='home-v1-'+await hash('access:'+code),id=await hash(token),key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',bytes('encrypt:'+code)),'AES-GCM',false,['encrypt','decrypt']);return {token,id,key}}
async function encrypt(s,conn){const iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},conn.key,bytes(JSON.stringify(s)));return b64(iv)+'.'+b64(data)}
async function decrypt(p,conn){const [iv,data]=p.split('.');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(iv)},conn.key,un64(data))))}
async function api(conn,table,method='GET',body=null,query=''){
 const cfg=window.APP_CONFIG||{};if(!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)throw Error('الاتصال غير متوفر');
 let url=cfg.SUPABASE_URL+'/rest/v1/'+table+(method==='GET'?'?room_id=eq.'+conn.id+query:'');
 const headers={apikey:cfg.SUPABASE_ANON_KEY,'x-client-info':conn.token,'Content-Type':'application/json',Prefer:'return=representation'};
 if(role==='asem'){const auth=window.HOME_ADMIN;if(!auth)throw Error('ادخل من الإدارة');const {data,error}=await auth.auth.getSession();if(error||!data.session)throw Error('انتهى تسجيل الدخول، افتح الإدارة');headers.Authorization='Bearer '+data.session.access_token}
 else if(cfg.SUPABASE_ANON_KEY.startsWith('ey'))headers.Authorization='Bearer '+cfg.SUPABASE_ANON_KEY;
 const r=await fetch(url,{method,headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)});
 if(!r.ok){const e=Error(r.status===409?'حدا غيرك عمل حركة، بنعيد المحاولة':'تعذر الاتصال بالبيت ('+r.status+')');e.status=r.status;throw e}
 return r.json()
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function setState(s){state=s;save();render()}
async function pull(conn,reset=false){
 if(reset||!sharedState){const [row]=await api(conn,'home_game_rooms_v1');if(!row)throw Error('البيت المشترك غير موجود');sharedState=await decrypt(row.payload,conn);version=0}
 let changed=reset;while(true){const rows=await api(conn,'home_game_actions_v1','GET',null,'&seq=gt.'+version+'&order=seq.asc&limit=250');
 for(const row of rows){try{const a=await decrypt(row.payload,conn);sharedState=apply(clone(sharedState),{...a,actor:row.actor,at:Date.parse(row.created_at)})}catch(e){console.warn('Skipped invalid game event',row.seq)}version=row.seq;changed=true}
 if(rows.length<250)break}
 if(changed||state!==sharedState)setState(sharedState);
}
async function dispatch(type,extra={}){
 if(busy)return toast('لحظة، بنحفظ التغيير');
 if(role==='asem'&&!window.HOME_ADMIN)return toast('ادخل من الإدارة');
 const a={type,...extra,actor:role,at:Date.now()};try{busy=true;
 if(!roomCode){setState(apply(clone(state),a));return}
 if(!connection)connection=await connect(roomCode);
 for(let k=0;k<4;k++){await pull(connection);apply(clone(sharedState),a);try{
 await api(connection,'home_game_actions_v1','POST',{room_id:connection.id,seq:version+1,actor:role,payload:await encrypt({type,...extra},connection)});
 await pull(connection);$('status').textContent='متصل بالبيت المشترك';return
 }catch(e){if(e.status!==409)throw e}}
 throw Error('تغيّر البيت، جرّب مرة ثانية')
 }catch(e){toast(e.message);if(roomCode)$('status').textContent='تحقق من الاتصال أو أعد المحاولة'}finally{busy=false}
}
async function poll(){if(!roomCode||busy||document.hidden)return;busy=true;try{connection??=await connect(roomCode);await pull(connection);$('status').textContent='متصل بالبيت المشترك'}catch{$('status').textContent='غير متصل • نعيد المحاولة'}finally{busy=false}}
setInterval(poll,2500);poll();
$('pair').onclick=()=>{$('modal').hidden=false;$('roomCode').value=roomCode;$('pairResult').textContent=roomCode?'هذا الجهاز مربوط بالبيت المشترك.':role==='asem'?'أنشئ البيت وأرسل رمز الربط لديما.':'الصقي رمز الربط اللي بعثلك إياه عاصم.'};
$('closeModal').onclick=()=>$('modal').hidden=true;
async function pair(create){if(busy)return;busy=true;try{
 if(create&&role!=='asem')throw Error('عاصم ينشئ البيت من الإدارة');
 if(create&&roomCode)throw Error('افصل البيت الحالي قبل إنشاء بيت جديد');
 const code=create?hex(crypto.getRandomValues(new Uint8Array(20))):$('roomCode').value.trim().toLowerCase();const conn=await connect(code);
 if(create)await api(conn,'home_game_rooms_v1','POST',{room_id:conn.id,payload:await encrypt(state,conn),revision:0});
 await pull(conn,true);roomCode=code;connection=conn;localStorage.setItem(CODE,code);$('roomCode').value=code;$('pairResult').textContent=role==='asem'?'تم الربط. انسخ الرمز وأرسله لديما بشكل خاص.':'تم الربط. أهلاً في بيتكم المشترك ♡';$('status').textContent='متصل بالبيت المشترك'
 }catch(e){$('pairResult').textContent=e.message;sharedState=null;version=0}finally{busy=false}}
$('createRoom').hidden=role!=='asem';$('createRoom').onclick=()=>pair(true);$('joinRoom').onclick=()=>pair(false);
$('copyRoom').onclick=async()=>{if(!roomCode)return toast('أنشئ بيتاً أولاً');try{await navigator.clipboard.writeText(roomCode);$('pairResult').textContent='تم نسخ الرمز'}catch{$('roomCode').select();$('pairResult').textContent='حدد الرمز وانسخه يدوياً'}};
$('leaveRoom').onclick=()=>{if(busy)return;if(!confirm('فصل هذا الجهاز؟ ستبقى نسخة البيت محفوظة عليه، ويمكن إعادة الربط بالرمز.'))return;roomCode='';connection=null;sharedState=null;version=0;localStorage.removeItem(CODE);$('roomCode').value='';$('status').textContent='حفظ على هذا الجهاز';$('pairResult').textContent='تم الفصل؛ احتفظ بالرمز الخاص إن أردت إعادة الربط.'};
let toastTime;function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').style.display='none',3200)}
function act(icon,title,type,extra={},small='',disabled=false){const b=document.createElement('button');b.className='action';b.disabled=disabled;b.innerHTML='<b>'+icon+'</b>'+esc(title)+(small?'<small>'+esc(small)+'</small>':'');b.onclick=()=>dispatch(type,extra);return b}
function render(){ $('coins').textContent='🪙 '+ar(state.coins);$('tabs').replaceChildren(...tabs.map(([id,icon,name])=>{const b=document.createElement('button');b.className=tab===id?'active':'';b.innerHTML='<b>'+icon+'</b>'+name;b.onclick=()=>{tab=id;render()};return b}));const draft=$('msg')?.value||'';const p=$('panel');const selected=tabs.find(x=>x[0]===tab);p.innerHTML='<h2>'+selected[1]+' '+selected[2]+'</h2><p id="description"></p><div class="actions" id="actions"></div><div id="extra"></div><div class="log"><strong>آخر لحظاتنا</strong>'+state.log.slice(0,5).map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>';
const box=$('actions'),extra=$('extra'),desc=$('description'),push=(...args)=>box.append(act(...args)),tags=()=>{
extra.innerHTML='<p>المخزون</p><div class="inventory">'+items.filter(([k])=>state.stock[k]>0).map(([k,i])=>'<span class="tag">'+i+' '+k+' × '+ar(state.stock[k])+'</span>').join('')+'</div>'};
if(tab==='home'){desc.textContent='نظافة البيت '+ar(state.clean)+'٪ • اختاروا شغلة تعملوها سوا';push('🧹','ترتيب البيت','clean');push('🧺','غسيل الملابس','laundry');push('🫧','غسيل الصحون','dishes');push('🛋️','تغيير الأثاث','decor',{},'٣٠ عملة');push('🪙','مهمة وكسب عملات','work',{},'+٢٥');push('☕','قهوة لشريكي','care',{key:'coffee'});}
if(tab==='care'){desc.textContent='لحظات صغيرة تفرح '+people[other()]+' ♡';for(const [k,i,n] of [['brush','🪮','تمشيط شعر ديما'],['hug','🫂','حضن'],['hands','🤝','مسك الإيد'],['coffee','☕','تحضير قهوة'],['rest','🛋️','الراحة والدلال'],['gift','🌷','هدية ورد'],['walk','🚶','جولة بالحديقة']])push(i,n,'care',{key:k},k==='gift'?'١٠ عملات':k==='brush'&&role==='dima'?'اختاري عاصم':'',k==='brush'&&role==='dima');}
if(tab==='cook'){desc.textContent='اختار الوصفة، والمكونات بتنخصم من المخزون دون غرامات أو قياسات.';for(const [k,i,ing] of recipes)push(i,k,'cook',{key:k},Object.keys(ing).join('، '));tags();for(const k of Object.keys(state.meals).filter(k=>state.meals[k]>0))extra.append(act('🍽️','مشاركة '+k+' × '+ar(state.meals[k]),'eat',{key:k}));}
if(tab==='shop'){desc.textContent='مشتريات البيت بعملات افتراضية فقط.';for(const [k,i,n] of items)push(i,k,'buy',{key:k},ar(n)+' عملات');tags();for(const [k,i] of items.filter(([k])=>state.stock[k]>0))extra.append(act(i,'بيع '+k,'sell',{key:k},'+٤ عملات'));}
if(tab==='farm'){desc.textContent='تبنّوا حيوانات واعتنوا فيها، وازرعوا محاصيلكم.';for(const [k,i,n] of animalList)push(i,'شراء '+k,'animal',{key:k},ar(n)+' عملة');for(const [k,i,n] of seeds)push(i,'زرع '+k,'plant',{key:k,id:crypto.randomUUID()},ar(n)+' عملات');for(const [k,i,n,product] of animalList){if(!state.animals[k])continue;const an=state.animals[k];extra.append(act(i,'إطعام '+k+' × '+ar(an.count),'feedAnimal',{key:k},'٣ عملات'));if(product)extra.append(act('🧺','جمع '+product,'collect',{key:k}));}for(const plant of state.plants.filter(p=>!p.grown))extra.append(act('🌿','سقي '+plant.key,'water',{id:plant.id},'سقي '+ar(plant.water)+'/٢'));for(const plant of state.plants.filter(p=>p.grown))extra.append(act('🧺','حصاد '+plant.key,'harvest',{id:plant.id},'بعد اكتمال النمو'));}
if(tab==='family'){desc.textContent='راحة هالة '+ar(state.hala)+'٪ • ما في عقوبة عند الغياب';for(const [k,i,n] of [['feed','🍼','إطعامها'],['play','🧸','اللعب معها'],['sleep','🌙','قصة قبل النوم'],['wash','🫧','العناية فيها']])push(i,n,'family',{key:k},k==='feed'?'حليب واحد':'');const preview=document.createElement('button');preview.className='secondary';preview.textContent='▶ معاينة حركة الإطعام';preview.onclick=()=>window.HOME_FEED_PREVIEW?.();extra.append(preview);}
if(tab==='quran'){desc.textContent='راجعوا سوراً من القرآن من المصحف، وبعد إتمام المراجعة سجلوا إنجازكم. كل سورة جديدة تزرع وردة.';for(const k of ['الفاتحة','الإخلاص','الفلق','الناس','العصر','الكوثر'])push('📖',k,'lesson',{key:k},state.lessons.includes(k)?'تمت المراجعة':'سجل المراجعة');extra.innerHTML='<span class="tag">🌷 ورداتنا '+ar(state.flowers)+'</span><p>لا توجد تلاوة صوتية داخل هذه النسخة.</p>';}
if(tab==='notes'){desc.textContent='اترك رسالة جديدة لشريكك حتى يلاقيها لما يدخل.';extra.innerHTML='<textarea class="msg" id="msg" rows="3" maxlength="300" placeholder="اكتب من قلبك..."></textarea><button class="primary" id="send">ترك رسالة 💌</button>'+state.notes.map(n=>'<div class="message"><strong>'+esc(people[n.from])+'</strong><div>'+esc(n.text)+'</div></div>').join('');$('msg').value=draft;$('send').onclick=()=>{const text=$('msg').value;$('msg').value='';dispatch('note',{text})};}
}
render();
// Original, lightweight illustrated house. All furniture and people are drawn locally.
const colors=['#c88490','#81996f','#bca080','#8c9db4'];
function round(x,y,w,h,r,color,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.6;g.stroke()}}
function oval(x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill()}
function path(points,color,stroke){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}}
function line(x,y,X,Y,color,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function label(text,x,y,size=15,col='#6e5041',weight='bold'){g.font=weight+' '+size+'px Tahoma, Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(text,x,y)}
function shadow(x,y,w,h){oval(x+w/2,y+h,w*.52,6,'#684f3c25')}
function block(x,y,w,h,depth,top,side){shadow(x,y,w,h+depth);round(x,y+depth,w,h,5,side);round(x,y,w,h,5,top);line(x+4,y+h,x+w-4,y+h,'#ffffff4f',2)}
function windowArt(x,y,w){round(x-3,y-3,w+6,56,5,'#c7a783');round(x,y,w,50,3,'#c8dfdf');line(x+w/2,y,x+w/2,y+50,'#fff2d6',3);line(x,y+25,x+w,y+25,'#fff2d6',3);path([[x,y+50],[x+w,y+50],[x+w,y+19],[x+w*.7,y+34],[x+w*.4,y+18],[x,y+33]],'#a1ba89');line(x+w/2,y,x+w/2,y+50,'#fff2d6',3);round(x-6,y+48,w+12,6,3,'#ac886e')}
function flower(x,y,col='#c7798d',scale=1){g.save();g.translate(x,y);g.scale(scale,scale);line(0,2,0,16,'#627f48',2);oval(-4,10,5,2,'#789d56');oval(4,6,5,2,'#789d56');for(let a=0;a<5;a++)oval(Math.cos(a*1.256)*4,Math.sin(a*1.256)*4,3.5,3.5,col);oval(0,0,2,2,'#f5ce82');g.restore()}
function plant(x,y){oval(x,y+12,17,5,'#694d3425');round(x-10,y-2,20,16,4,'#bc8668');oval(x,y-3,10,3,'#795a45');for(let a=0;a<7;a++){const t=a*1.8;line(x,y-3,x+Math.cos(t)*14,y-20-Math.sin(t)*8,'#758551',2);oval(x+Math.cos(t)*14,y-20-Math.sin(t)*8,8,4,'#7e9b5c')} }
function rug(x,y,w,h,col){round(x,y,w,h,12,col,'#9f775c54');round(x+6,y+6,w-12,h-12,8,'#f7e5cb50','#fff3d9a8');for(let i=12;i<w-12;i+=19){path([[x+i,y+h/2-7],[x+i+6,y+h/2],[x+i,y+h/2+7],[x+i-6,y+h/2]],'#fff1da66')}}
function roomBox(key,name,floor,wall){const [x,y,w,h]=rooms[key];round(x+5,y+8,w,h,13,'#59764c40');round(x,y,w,h,12,floor,'#d2b59a');round(x,y,w,55,10,wall);g.fillStyle='#d3b394';g.fillRect(x,y+52,w,5);for(let i=0;i<w;i+=32){line(x+i,y+59,x+i,y+h-8,'#73553a0d')}round(x+10,y+9,100,22,11,'#fff8e9e8');label(name,x+60,y+20,13);windowArt(x+w-94,y+5,56)}
function bed(x,y,w=104){block(x,y,w,82,8,'#c5a17d','#9d7858');round(x+5,y-7,w-10,27,6,'#b18a6b');round(x+9,y+8,w-18,19,6,'#fff2dc');round(x+7,y+28,w-14,48,6,colors[state.decor]);round(x+13,y+31,w-26,6,4,'#fff6e640');line(x+w/2,y+36,x+w/2,y+70,'#fff1e84a',2)}
function couch(x,y,w=150){block(x,y,w,47,12,colors[state.decor],'#946b60');round(x,y-15,w,26,9,colors[state.decor]);for(let i=0;i<3;i++)round(x+11+i*(w-22)/3,y+13,(w-25)/3-2,27,6,'#fff1de6b');round(x-5,y+4,14,39,5,colors[state.decor]);round(x+w-9,y+4,14,39,5,colors[state.decor]);round(x+14,y-5,26,24,6,'#f1d9be')}
function table(x,y,w,h){block(x,y,w,h,8,'#bb8e66','#8e684d');oval(x+w*.35,y+h*.52,12,8,'#fff8e5');oval(x+w*.35,y+h*.52,8,5,'#e9c699');oval(x+w*.70,y+h*.52,10,7,'#fff8e5');oval(x+w*.70,y+h*.52,6,4,'#a76b45')}
function shelf(x,y,w){block(x,y,w,41,8,'#caa781','#94714f');for(let i=0;i<6;i++)round(x+6+i*(w-10)/6,y+4,8,21,2,['#768b60','#a96d6a','#d5b484'][i%3]);line(x+3,y+30,x+w-3,y+30,'#846044',3)}
function counter(x,y,w){block(x,y,w,37,11,'#ecdbc6','#748860');for(let i=0;i<w;i+=39)line(x+i,y+37,x+i,y+47,'#536c48');for(let i=0;i<w;i+=39)round(x+i+11,y+41,15,2,1,'#c5b29c')}
function tree(x,y){shadow(x-42,y-10,84,25);round(x-6,y-24,12,45,5,'#8f7953');for(let i=0;i<9;i++){let a=i*2.4;oval(x+Math.cos(a)*25,y-36+Math.sin(a)*17,24,15,i%2?'#819c60':'#6b8954')}for(let i=0;i<12;i++)oval(x+Math.sin(i*42)*38,y-42+Math.cos(i*19)*22,3,2,'#c3cf91')}
function garden(){const [x,y,w,h]=rooms.garden;round(x+4,y+5,w,h,18,'#5d7343');round(x,y,w,h,18,'#a8bd79','#dce6b5');round(x+14,y+10,100,24,12,'#fff8e9');label('حديقتنا',x+64,y+22,13);for(let i=0;i<9;i++){const px=x+20+i*96;round(px,y+h-12,55,5,2,'#d5c29c')}round(367,y+46,180,120,19,'#d1bd94');round(377,y+56,160,100,12,'#d9c8a6');tree(105,530);tree(803,505);table(235,535,69,37);round(205,532,22,40,7,'#e2ccaa');round(313,532,22,40,7,'#e2ccaa');for(let i=0;i<12;i++)flower(40+i*70,605,i%2?'#efc66f':'#d9819d',.8);for(let i=0;i<Math.min(state.flowers,10);i++)flower(375+i*15,486,'#ee99a9',.9);
round(575,495,160,99,8,'#795f43','#e1c69d');for(let i=0;i<8;i++){let px=593+(i%4)*41,py=516+Math.floor(i/4)*42;oval(px,py,14,11,'#624a31');let p=state.plants[i];if(p){for(let j=0;j<3;j++){line(px,py,px+(j-1)*9,py-12,'#9ac16d',2);oval(px+(j-1)*9,py-12,5,3,'#97c46b')}if(p.grown){const k=seeds.find(a=>a[0]===p.key);label(k[1],px,py-6,15)}}}
let animalIndex=0;for(const a of animalList){if(state.animals[a[0]]){const ax=53+(animalIndex%4)*45,ay=570+Math.floor(animalIndex/4)*26;label(a[1],ax,ay,25);label('×'+state.animals[a[0]].count,ax+15,ay+11,10);animalIndex++}}}
const visual={dima:[595,364],asem:[710,364],hala:[180,355]};
function person(id,x,y,t){const child=id==='hala',female=id!=='asem',s=child?.72:1;g.save();g.translate(x,y);g.scale(s,s);const moving=Math.hypot(state.pos[id][0]-x,state.pos[id][1]-y)>2;let bob=moving?Math.sin(t/85)*1.8:Math.sin(t/400)*.5;g.translate(0,bob);oval(0,7,19,6,'#523d3333');
const hair=id==='dima'?'#292322':id==='hala'?'#413027':'#242321',shirt=id==='dima'?'#b76580':id==='asem'?'#6a8769':'#dfb174';
if(female){round(-18,-54,36,44,15,hair);if(!child){round(-18,-43,10,39,7,hair);round(8,-43,10,39,7,hair)}}
round(-11,-18,8,22,4,id==='asem'?'#6b605a':'#ead1b4');round(3,-18,8,22,4,id==='asem'?'#6b605a':'#ead1b4');round(-12,1,11,7,3,'#5b4842');round(2,1,11,7,3,'#5b4842');round(-14,-32,28,22,9,shirt);round(-18,-29,8,19,4,shirt);round(10,-29,8,19,4,shirt);oval(-14,-10,4,5,'#e8b18e');oval(14,-10,4,5,'#e8b18e');if(female)path([[-11,-21],[11,-21],[17,-3],[-17,-3]],shirt);oval(0,-42,15,17,'#e8b18e');oval(-14,-41,3,5,'#e8b18e');oval(14,-41,3,5,'#e8b18e');if(!female){path([[-15,-47],[-15,-56],[-8,-61],[5,-61],[14,-55],[15,-45],[9,-49],[7,-54],[-2,-49],[-9,-52]],hair);oval(0,-31,10,5,'#744e39');oval(0,-34,9,4,'#e8b18e')}else{path([[-15,-44],[-18,-52],[-12,-60],[2,-62],[12,-57],[17,-48],[9,-50],[1,-55],[-6,-49]],hair);if(child)round(6,-60,10,7,3,'#d2778c')}
oval(-5,-42,2.4,3,'#181617');oval(5,-42,2.4,3,'#181617');oval(-5.7,-43,0.7,.8,'white');oval(4.3,-43,.7,.8,'white');oval(-9,-36,2.5,1.5,'#d58e85');oval(9,-36,2.5,1.5,'#d58e85');g.strokeStyle='#a5675a';g.lineWidth=1.2;g.beginPath();g.arc(0,-35,3,0.1,Math.PI-.1);g.stroke();
if(role===id){g.strokeStyle='#fff6db';g.lineWidth=2;g.beginPath();g.ellipse(0,8,21,7,0,0,Math.PI*2);g.stroke()}round(-28,10,56,18,9,'#fff9edee');label(people[id],0,19,13,role===id?'#a45265':'#65483c');const action=state.acts[id];if(action&&action.until>Date.now()){const i={heart:'♡',brush:'🪮',coffee:'☕',cook:'🍳',clean:'✨'}[action.kind]||'♡',progress=1-(action.until-Date.now())/4200;label(i,Math.sin(t/250)*4,-77-progress*14,25,'#ba5b76');if(action.kind==='brush'){let dx=Math.sin(t/100)*5;label('🪮',20+dx,-42,17)}}g.restore()}
function frame(t){if(c.style.display==='none'||document.hidden){requestAnimationFrame(frame);return}g.clearRect(0,0,900,660);const grad=g.createLinearGradient(0,0,900,660);grad.addColorStop(0,'#e6e9c8');grad.addColorStop(1,'#b4c991');g.fillStyle=grad;g.fillRect(0,0,900,660);roomBox('bed','غرفة النوم','#eee0ce','#ead0c0');roomBox('nursery','غرفة هالة','#f3dfcf','#e9c9bd');roomBox('living','غرفة الجلوس','#eadbc4','#e7cdb7');roomBox('kitchen','المطبخ','#f0e7d5','#d5e1be');garden();
rug(53,91,235,101,'#d3adab');bed(95,90,115);block(61,98,27,26,7,'#c5a17c','#9a7855');oval(74,106,7,8,'#f0d598');block(218,99,31,25,7,'#c5a17c','#9a7855');plant(407,170);shelf(316,89,96);round(312,143,84,54,7,'#91a777');round(322,149,64,40,6,'#e0e3c1');g.save();g.translate(340,165);g.rotate(-.38);round(-17,-12,34,24,3,'#a2764e');round(-14,-10,28,19,2,'#507662');line(0,-8,0,8,'#dcca8a',2);g.restore();
rug(489,95,350,102,'#e4bcb2');block(520,95,97,57,8,'#e4c5a2','#b89373');round(526,100,85,42,5,'#fff4df');for(let i=0;i<7;i++)line(526+i*14,125,526+i*14,153,'#b48a68',3);line(524,126,612,126,'#b48a68',4);round(710,95,68,46,7,'#d7b995');label('🧸',747,117,30);plant(833,174);label('🧸',672,186,24);
rug(53,285,350,117,'#d7b7ad');couch(108,298,166);table(169,352,77,28);block(335,287,57,28,8,'#a17b5b','#725640');round(340,274,47,26,4,'#484b48');plant(60,370);round(305,346,57,45,13,colors[state.decor]);round(306,339,55,18,7,colors[state.decor]);
counter(482,288,353);round(493,293,43,22,4,'#9e9e98');oval(515,304,16,7,'#e9e6dc');line(515,289,515,302,'#535952',3);round(600,290,53,25,4,'#555957');for(let i=0;i<2;i++)for(let j=0;j<2;j++)oval(611+i*24,296+j*12,6,4,'#87857c');round(812,275,37,76,5,'#a4b795');line(812,310,849,310,'#6d8263',2);round(814,303,4,15,2,'#fff1df');table(625,335,105,34);label('🥗',674,343,22);plant(483,395);
for(const id of Object.keys(visual)){const p=state.pos[id]||initial().pos[id];let v=visual[id];const dx=p[0]-v[0],dy=p[1]-v[1],dist=Math.hypot(dx,dy);if(dist>1){v[0]+=dx*Math.min(1,4/dist);v[1]+=dy*Math.min(1,4/dist)}}Object.keys(visual).sort((a,b)=>visual[a][1]-visual[b][1]).forEach(id=>person(id,...visual[id],t));requestAnimationFrame(frame)}
c.addEventListener('pointerup',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*900/r.width,y=(e.clientY-r.top)*660/r.height;for(const id of Object.keys(visual)){let [px,py]=visual[id];if(Math.abs(x-px)<24&&y>py-62&&y<py+26){tab=id==='hala'?'family':'care';render();return}}for(const [key,[rx,ry,w,h]] of Object.entries(rooms)){if(x>rx&&x<rx+w&&y>ry+50&&y<ry+h-8){dispatch('move',{p:[Math.round(Math.max(rx+30,Math.min(rx+w-30,x))),Math.round(Math.max(ry+90,Math.min(ry+h-28,y)))]});if(key==='kitchen')tab='cook';if(key==='garden')tab='farm';if(key==='nursery')tab='family';render();return}}});
function tick(){const d=new Date(),p=new Intl.DateTimeFormat('ar-JO',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Amman'}).format(d);$('clock').textContent='☀️ '+p}
tick();setInterval(tick,30000);requestAnimationFrame(frame);
