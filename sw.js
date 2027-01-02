'use strict';
importScripts('release-config.js');
const cfg=self.RELEASE_CONFIG,SCOPE=new URL(self.registration.scope),RELEASE=cfg.release;
let auth=null,epoch=0,manifest=null,manifestPending=null;
// Only public ciphertext is cached in volatile worker memory; never decrypted responses, keys, or user data.
const encryptedCache=new Map(),encryptedInflight=new Map();let encryptedBytes=0;const MAX_CACHE_BYTES=16*1024*1024,MAX_OBJECT_BYTES=3*1024*1024;
const NO_STORE={'Cache-Control':'no-store, private, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const PUBLIC=new Set(['diwan-royal-table.webp','diwan-chest-open.webp','diwan-newyear-envelope.webp','diwan-royal-nook-milk.webp','diwan-royal-nook.webp','diwan-royal-door.webp','diwan-royal-foyer.webp','diwan-wish-paper.webp','diwan-royal-gifts.webp','diwan-butterflies.webp','diwan-client.css','diwan-client.js','sleep-view.js','ramadan-1448.js','ramadan-1448.css','ramadan-courtyard-dawn-v7.webp','ramadan-courtyard-day-v7.webp','ramadan-courtyard-dusk-v7.webp','ramadan-real-fanous-v7.webp','ramadan-tile-planner-v9.webp','ramadan-tile-table-v9.webp','ramadan-tile-stories-v9.webp','ramadan-tile-sahaba-v12.webp','sahaba-biographies-v12.json','sahaba-biographies-v13.json','sahaba-biographies-v14.json','sahaba-biographies-v16.json','ramadan-palace-1448.webp','ramadan-tile-lantern.webp','ramadan-tile-book.webp','ramadan-tile-letter.webp','ramadan-tile-key.webp','ramadan-tile-iftar.webp','ramadan-tile-courtyard.webp','ramadan-tile-rose.webp','ramadan-tile-prayer.webp','ramadan-tile-diary.webp','ramadan-tile-cinema.webp','ramadan-tile-compass.webp','ramadan-tile-wax.webp','ramadan-tile-dua.webp','ramadan-tile-wish.webp','ramadan-tile-future.webp','ramadan-tile-royal-door.webp','ramadan-tile-quran.webp','ramadan-tile-adhkar.webp','ramadan-tile-tasbeeh.webp','ramadan-tile-kindness.webp','ramadan-envelope-v1.js','ramadan-envelope-v1.css','ramadan-envelope-royal-v2.webp','ramadan-worship-v1.js','ramadan-worship-v1.css','ramadan-worship-v14.js','ramadan-worship-v14.css','ramadan-worship-v15.js','ramadan-worship-v15.css','ramadan-worship-v18.js','ramadan-tadarus-v15.js','ramadan-tadarus-v15.css','ramadan-tajweed-facsimile-v15.json','ramadan-quran-v1.json','ramadan-quran-pages-v14.json','ramadan-quran-v1-1.json','ramadan-quran-v1-2.json','ramadan-quran-v1-3.json','ramadan-quran-v1-4.json','ramadan-quran-v1-5.json','ramadan-worship-sources-v1.txt','ramadan-1448-config.json','gate.js','gate.css','bootstrap.html','sw.js','release-config.js','supabase-sdk.js','sealed-manifest.json','sealed-manifest-native-save-20270101.json','404.html']);
const MIME=new Set(['text/html; charset=utf-8','text/javascript; charset=utf-8','text/css; charset=utf-8','application/manifest+json','application/json','image/webp','image/png','image/jpeg','image/svg+xml','image/gif','image/x-icon','font/woff','font/woff2','font/ttf','font/otf','audio/mpeg','audio/ogg','audio/wav','audio/mp4','video/mp4','video/webm','text/plain; charset=utf-8']);
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const scopePath=u=>u.origin===SCOPE.origin&&u.pathname.startsWith(SCOPE.pathname)?u.pathname.slice(SCOPE.pathname.length):null;
function clearAuth(){auth=null;epoch++;}
const permittedHost=()=>SCOPE.origin===cfg.allowedOrigin&&SCOPE.pathname===cfg.scopePath;
const claim=token=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
async function keyFor(token,e){
 if(!permittedHost()||typeof token!=='string'||token.length>8192)throw Error('deny');
 const payload=claim(token),expires=Math.min(Number(payload.exp)*1000,Date.now()+60000);if(typeof payload.sub!=='string'||!(expires>Date.now()+5000))throw Error('expired');
 const opt={headers:{apikey:cfg.anonKey,Authorization:'Bearer '+token},cache:'no-store',credentials:'omit',redirect:'error'};
 const [m,r]=await Promise.all([fetch(cfg.base+'/rest/v1/cinema_chat_members_v1?select=user_id,seat&user_id=eq.'+encodeURIComponent(payload.sub),opt),fetch(cfg.base+'/rest/v1/site_asset_release_keys_v1?select=key_b64&release_id=eq.'+encodeURIComponent(RELEASE),opt)]);
 if(!m.ok||e!==epoch)throw Error('membership denied');const members=await m.json(),member=members.find(x=>x.user_id===payload.sub&&['asem','dima'].includes(x.seat));if(!member)throw Error('no identity');
 if(!r.ok||e!==epoch)throw Error('key denied');const rows=await r.json();if(!Array.isArray(rows)||rows.length!==1||typeof rows[0].key_b64!=='string')throw Error('key denied');
 const raw=Uint8Array.from(atob(rows[0].key_b64),c=>c.charCodeAt(0));if(raw.length!==32)throw Error('key size');
 const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);raw.fill(0);if(e!==epoch)throw Error('race');
 return {token,key,seat:member.seat,expiresAt:expires};
}
function current(){return auth&&auth.expiresAt>Date.now()?auth:null;}
self.addEventListener('message',event=>{const source=event.source,p=event.ports[0];if(!p||!source?.url||scopePath(new URL(source.url))===null)return;event.waitUntil((async()=>{if(event.data?.type==='HELLO'){p.postMessage({ok:true,release:RELEASE});return;}if(event.data?.type==='CLEAR'){clearAuth();for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true}))if(c.id!==source.id&&scopePath(new URL(c.url))!==null)c.postMessage({type:'LOGOUT_SIGNAL'});p.postMessage({ok:true});return;}if(event.data?.type==='PREFETCH'){const a=current();if(!a||a.seat!=='asem'){p.postMessage({ok:false});return;}try{const m=await getManifest();const order=Object.entries(m.assets).filter(([n,v])=>v&&/^[a-f0-9]{32}\.bin$/.test(v.object)&&/\.(?:html|js|css|woff2?|webp|png|jpe?g|svg)$/i.test(n));order.sort(([a],[b])=>{const rank=n=>/^(index|home|knowledge|fun|diary|letters|our-dream|private-calendar)\.html$/.test(n)?0:/\.(?:js|css|woff2?)$/i.test(n)?1:2;return rank(a)-rank(b)});let warmed=0;for(let i=0;i<Math.min(order.length,40);i+=4){if(!current()||current().seat!=='asem')break;await Promise.allSettled(order.slice(i,i+4).map(async([,entry])=>{await encryptedObject(entry.object);warmed++;}));if(encryptedBytes>MAX_CACHE_BYTES*0.85)break;}p.postMessage({ok:true,warmed});}catch(_){p.postMessage({ok:false});}return;}if(event.data?.type==='AUTH'){clearAuth();const e=epoch;try{const a=await keyFor(event.data.token,e);if(e!==epoch)throw Error('race');auth=a;p.postMessage({ok:true,seat:a.seat});}catch(_){if(e===epoch)clearAuth();p.postMessage({ok:false});}}})());});
async function getManifest(){if(manifest)return manifest;if(manifestPending)return manifestPending;manifestPending=(async()=>{const r=await fetch(new URL('sealed-manifest-native-save-20270101.json',SCOPE),{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok)throw Error('no manifest');const m=await r.json();if(m.release!==RELEASE||!m.assets)throw Error('version');manifest=m;return m;})();try{return await manifestPending;}finally{manifestPending=null;}}
async function encryptedObject(object){
 const cached=encryptedCache.get(object);if(cached){encryptedCache.delete(object);encryptedCache.set(object,cached);return cached;}
 if(encryptedInflight.has(object))return encryptedInflight.get(object);
 const pending=(async()=>{const r=await fetch(new URL('_sealed/'+object,SCOPE),{cache:'no-store',redirect:'error',credentials:'omit'});if(!r.ok)throw Error('missing');const bytes=new Uint8Array(await r.arrayBuffer());
 if(bytes.byteLength<=MAX_OBJECT_BYTES){while(encryptedBytes+bytes.byteLength>MAX_CACHE_BYTES&&encryptedCache.size){const k=encryptedCache.keys().next().value;encryptedBytes-=encryptedCache.get(k).byteLength;encryptedCache.delete(k);}encryptedCache.set(object,bytes);encryptedBytes+=bytes.byteLength;}return bytes;})();
 encryptedInflight.set(object,pending);try{return await pending;}finally{encryptedInflight.delete(object);}
}
async function locked(nav){if(!nav)return new Response('Protected asset unavailable',{status:401,headers:NO_STORE});try{const r=await fetch(new URL('bootstrap.html',SCOPE),{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok)throw Error();return new Response(await r.text(),{status:200,headers:{...NO_STORE,'Content-Type':'text/html; charset=utf-8'}});}catch(_){return new Response('Protected mode unavailable',{status:503,headers:NO_STORE});}}
function ranged(request,plain,mime){const all=new Uint8Array(plain),header=request.headers.get('Range'),headers={...NO_STORE,'Content-Type':mime,'Accept-Ranges':'bytes'};if(!header)return new Response(all,{headers});const match=header.match(/^bytes=(\d*)-(\d*)$/);if(!match||!match[1]&&!match[2])return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+all.length}});let start=match[1]?Number(match[1]):Math.max(0,all.length-Number(match[2])),end=match[1]?(match[2]?Math.min(all.length-1,Number(match[2])):all.length-1):all.length-1;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||start>=all.length)return new Response(null,{status:416,headers:{...headers,'Content-Range':'bytes */'+all.length}});return new Response(all.slice(start,end+1),{status:206,headers:{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+all.length,'Content-Length':String(end-start+1)}});}
function ramadanLegacyPause(source){const a=" function update(){",b=" function activeStyle(){return phase==='celebration'||phase==='expired'}";if(!source.includes(a)||!source.includes(b))return source;return source.replace(a," function update(){\n if(document.documentElement.classList.contains('ramadan-season')){\n  if(phase!=='ramadan'){phase='ramadan';document.documentElement.classList.remove('ny27-active','ny27-inner');letterLabels(false);stopGarden();endAtmosphere();if(banner)banner.hidden=true;if(controls)controls.hidden=true;}\n  return;\n }\n if(phase==='ramadan'){phase=null;if(banner)banner.hidden=false;if(controls)controls.hidden=false;}\n").replace(b," function activeStyle(){return !document.documentElement.classList.contains('ramadan-season')&&(phase==='celebration'||phase==='expired')}");}
async function ramadanEarlyTheme(){
 const now=Date.now();if(now<Date.parse('2027-02-06T00:00:00+03:00')||now>=Date.parse('2027-03-12T00:00:00+03:00'))return false;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),1500);try{const r=await fetch(new URL('ramadan-1448-config.json?check='+Math.floor(now/60000),SCOPE),{cache:'no-store',credentials:'omit',redirect:'error',signal:ctl.signal});if(!r.ok)return false;const c=await r.json();if(c.year!==1448||c.timeZone!=='Asia/Amman'||!/^2027-02-\d{2}$/.test(c.officialStart||''))return false;
 const start=Date.parse(c.officialStart+'T00:00:00+03:00'),end=c.officialEnd?Date.parse(c.officialEnd+'T00:00:00+03:00'):start+30*86400000;
 return Number.isFinite(start)&&Number.isFinite(end)&&[29,30].includes((end-start)/86400000)&&now>=start&&now<end;
 }catch(_){return false}finally{clearTimeout(timer)}
}
function addRamadanAdminPreview(source){
 if(source.includes('id="ramadanAdminPreview"'))return source;
 const link='<a id="ramadanAdminPreview" href="index.html?preview=asem&amp;from=site&amp;ramadan=preview" aria-label="معاينة رمضان الجديدة" style="display:flex;align-items:center;justify-content:center;gap:8px;width:auto;box-sizing:border-box;margin:10px 0 14px;padding:14px 12px;border-radius:14px;background:linear-gradient(135deg,#563c20,#2d4a3e);color:#fff6dd;border:1px solid #c9a45c;font-weight:bold;text-decoration:none;text-align:center"><span aria-hidden="true">☾</span> <span>معاينة رمضان الجديدة</span></a>';
 if(/<main\b[^>]*>/i.test(source))return source.replace(/<main\b[^>]*>/i,main=>main+link);
 return source.replace(/<body(?:\s[^>]*)?>/i,body=>body+'<nav aria-label="معاينات الديوان" style="padding:12px;text-align:center">'+link+'</nav>');
}
// Only the narrowly scoped Quran sources selected in the Ramadan reader.
function permitRamadanReadingSources(source){
 const sources={'connect-src':['https://raw.githubusercontent.com/jahedev/tajweed-quran-pages/1f8a59b8b11e9ecfa859971a5dcfb326679757b3/hafs/','https://api.quranpedia.net/v2/','https://cdn.jsdelivr.net/gh/jahedev/tajweed-quran-pages@1f8a59b8b11e9ecfa859971a5dcfb326679757b3/hafs/'],'media-src':['https://verse.mp3quran.net/']};
 return source.replace(/<meta\b[^>]*>/gi,tag=>{
  if(!/\bhttp-equiv\s*=\s*(['"])Content-Security-Policy\1/i.test(tag))return tag;
  return tag.replace(/\bcontent\s*=\s*(['"])([\s\S]*?)\1/i,(_,quote,policy)=>{
   const updated=policy.split(';').map(part=>{
    const key=part.trim().split(/\s+/)[0].toLowerCase(), extra=sources[key];
    if(!extra||/(?:^|\s)'none'(?:\s|$)/.test(part))return part;
    const existing=part.trim().split(/\s+/);
    return part+extra.filter(origin=>!existing.includes(origin)).map(origin=>' '+origin).join('');
   }).join(';');
   return 'content='+quote+updated+quote;
  });
 });
}
function preloadRamadanHTML(source){
 return source.replace(/<html\b[^>]*>/i,h=>/\bclass=["']/i.test(h)?h.replace(/\bclass=(["'])([^"']*)\1/i,(_,q,v)=>'class='+q+v+' ramadan-season'+q):h.replace(/>$/,' class="ramadan-season">')).replace(/<\/head>/i,'<link data-rn-preloaded="1" rel="stylesheet" href="ramadan-1448.css?v=18"></head>');
}
async function protectedFetch(request,name){const nav=request.mode==='navigate',e=epoch;try{if(!permittedHost()||!/^[A-Za-z0-9_./-]+$/.test(name)||name.split('/').some(p=>p==='..'||p==='.'||!p))throw Error('path');let a=current();const nativeLease=/\bAsemDiwanNative\/2\b/.test(request.headers.get('user-agent')||'');if(!a||(nav&&!nativeLease)){if(!auth?.token)throw Error('locked');a=await keyFor(auth.token,e);if(e!==epoch)throw Error('race');auth=a;}
 if(nav&&a.seat!=='asem'&&(['admin.html','asem.html'].includes(name)||new URL(request.url).searchParams.get('preview')==='asem'))throw Error('manager route denied');
 if(a.seat!=='asem'&&['letter-studio.js','letter-studio.css','royal-crown-letter.webp','letter-symbols.ttf','letter-symbols-license.txt'].includes(name))throw Error('manager studio denied');
 const m=await getManifest(),entry=Object.hasOwn(m.assets,name)?m.assets[name]:null;if(!entry||!/^[a-f0-9]{32}\.bin$/.test(entry.object)||!MIME.has(entry.mime))throw Error('unknown');let bytes=await encryptedObject(entry.object);if(entry.encoding==='base64'){if(!['newyear-2027.js','newyear-2027.css'].includes(name))throw Error('encoding');bytes=Uint8Array.from(atob(new TextDecoder().decode(bytes)),c=>c.charCodeAt(0));}else if(entry.encoding)throw Error('encoding');if(bytes.length<29)throw Error('truncated');let plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode(JSON.stringify([RELEASE,name,entry.mime])),tagLength:128},a.key,bytes.slice(12));if(e!==epoch||!current())throw Error('locked');if(name==='newyear-2027.js'){plain=new TextEncoder().encode(ramadanLegacyPause(new TextDecoder().decode(plain)));}if(nav&&entry.mime==='text/html; charset=utf-8'&&['index.html','admin.html','asem.html','cinema.html','diary.html','home.html','knowledge.html','fun.html','letters.html','our-dream.html','private-calendar.html'].includes(name)&&(!(name==='admin.html'||name==='asem.html')||a.seat==='asem')){const html=new TextDecoder().decode(plain);if(html.includes('</body>')){let page=html,extras='';if(a.seat==='asem'&&['admin.html','asem.html'].includes(name))page=addRamadanAdminPreview(page);if(!page.includes('newyear-2027.js'))extras+='<script src="newyear-2027.js" defer></script>';if(!page.includes('diwan-client.js')){const dimaPage=!['admin.html','asem.html'].includes(name)&&(a.seat==='dima'||new URL(request.url).searchParams.get('preview')==='asem');if(dimaPage&&/<body(?:\s[^>]*)?>/i.test(page)){const splash='<div id="diwan-loading" role="status" aria-live="polite" hidden><div class="diwan-loading-stars"></div><i aria-hidden="true" class="diwan-butterfly b1"></i><i aria-hidden="true" class="diwan-butterfly b2"></i><i aria-hidden="true" class="diwan-butterfly b3"></i><i aria-hidden="true" class="diwan-butterfly b4"></i><div class="diwan-loading-card"><div class="diwan-loading-emblem" aria-hidden="true">✦ ♡ ✦</div><h2>حكاية ديما وعاصم ❤️</h2><p>كل لحظة بتقربنا من بعض</p><span class="diwan-loading-shimmer" aria-hidden="true"></span><small>لحظات وبنكون مع بعض</small></div></div><script src="diwan-client.js?v=20261231-2"></script>';page=page.replace(/<body(?:\s[^>]*)?>/i,x=>x+splash);page=page.replace('</head>','<link rel="stylesheet" href="diwan-client.css?v=20261231-real"></head>');}else extras+='<script src="diwan-client.js?v=20261231-2" defer></script>';}const ramURL=new URL(request.url),ramPreview=a.seat==='asem'&&ramURL.searchParams.get('preview')==='asem'&&ramURL.searchParams.get('ramadan')==='preview';const ramPage=!['admin.html','asem.html'].includes(name)&&(a.seat==='dima'||ramPreview);if(ramPage)page=permitRamadanReadingSources(page);if(ramPage&&!page.includes('ramadan-1448.js')){if(ramPreview||await ramadanEarlyTheme()){if(e!==epoch||!current())throw Error('locked');page=preloadRamadanHTML(page);}extras+='<script defer src="ramadan-1448.js?v=18" data-rn-authorized="1" data-rn-preview="'+(ramPreview?'1':'0')+'"></script>';}if(e!==epoch||!current())throw Error('locked');if(a.seat==='dima'&&!new URL(request.url).searchParams.has('preview')&&!page.includes('sleep-view.js'))extras+='<script src="sleep-view.js?v=20270101-1" defer></script>';plain=new TextEncoder().encode(page.replace('</body>',extras+'</body>'));}}return ranged(request,plain,entry.mime);
 }catch(_){if(e===epoch&&nav)clearAuth();return locked(nav);}}
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);let n=scopePath(u);if(n===null||event.request.method!=='GET')return;if(!permittedHost()){if(event.request.mode==='navigate')event.respondWith(locked(true));return;}if(n.startsWith('_sealed/')||PUBLIC.has(n))return;if(n==='access.html'&&(u.searchParams.has('code')||u.searchParams.has('error'))){clearAuth();event.respondWith(locked(true));return;}if(n==='')n='index.html';event.respondWith(protectedFetch(event.request,n));});

// Release content revision: garden-of-joy-v1; reload manifest on worker update.

// Release content revision: royal-residences-v2 plus explicit visit date filter.

// Release revision: explicit manager preview link.

// Release revision: open memorable dates in manager preview.

// 2027 New Year celebration: authenticated, temporary and isolated from other sites.

// 2027 seasonal animation stylesheet remains authenticated under the existing CSP.

// 2027 expanded seven-rose garden, butterfly passage and finale; refresh protected manifest.

// Loading animation minimum display two seconds, only on real Dima page loads.

// Detailed glowing butterfly atlas for Dima loading screen.

// 2027 realistic high-detail rose garden, dynamic butterflies, jeweled stars, palace gifts and local keepsake.

// 2026-12-31: cinematic three-shell fireworks and touch sparkle update.

// 2026-12-31: royal illustrated wish stationery, local PNG.

// Royal stationery artwork is public and contains no personal wish data.

// Admin-only royal letter studio release, 2027-01-01.

// Royal crown letter and long-message pagination, 2027-01-01.

// Unified manager letter studio navigation, 2027-01-01.

// Immutable manifest URL avoids stale CDN cache after manager updates.

// Letter studio: 1750 characters per page, scalable stationery.

// Native local gallery and downloads export.

// 2027 Ramadan seasonal UI: verified-seat injection; starts only on officially configured Jordan midnight.

// Ramadan 1448: pause legacy New Year animation lifecycle during the Ramadan theme and restore afterwards.

// Ramadan 1448: dedicated palace rooms, Islamic reading and private seasonal letters.

// Ramadan 1448: verified future navigation, location visibility, envelope contrast and Quran controls.


