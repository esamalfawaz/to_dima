;(() => {
  'use strict';
  const selfScript = document.currentScript;
  if (!selfScript || selfScript.dataset.rnAuthorized !== '1') return;
  const preview = selfScript.dataset.rnPreview === '1';
  const ROOT = new URL('./', selfScript.src);
  if (ROOT.origin !== location.origin || !location.pathname.startsWith(ROOT.pathname)) return;
  const ALLOWED = new Set(['','index.html','home.html','knowledge.html','fun.html','diary.html','letters.html','cinema.html','our-dream.html','private-calendar.html']);
  const PAGE = location.pathname.slice(ROOT.pathname.length);
  if (!ALLOWED.has(PAGE)) return;
  const home = PAGE === '' || PAGE === 'index.html';
  const MS = 86400000, STORAGE = 'ramadan1448-lanterns-v1', SEEN = 'ramadan1448-opening-v1';
  const qs = (s, el=document) => el.querySelector(s);
  const make = (tag, cls, str) => {const n=document.createElement(tag);if(cls)n.className=cls;if(str!=null)n.textContent=str;return n};
  const arabic = n => Number(n).toLocaleString('ar-JO',{numberingSystem:'arab',useGrouping:false});
  // Ramadan dates are not guessed from the phone's Hijri calendar. The official Jordan date is released only after the announcement.
  function midnight(date) {
    if (typeof date !== 'string' || !/^2027-0[23]-\d{2}$/.test(date)) return NaN;
    const n=Date.parse(date+'T00:00:00+03:00');
    if (!Number.isFinite(n)) return NaN;
    return new Date(n+3*3600000).toISOString().slice(0,10)===date?n:NaN;
  }
  function season(config, now, demo=false) {
    if (demo) return {day:1,length:30,start:'preview'};
    if (config?.year!==1448||config.timeZone!=='Asia/Amman') return null;
    const start=midnight(config.officialStart);
    if (!Number.isFinite(start)||new Date(start+3*3600000).toISOString().slice(0,7)!=='2027-02') return null;
    let end=midnight(config.officialEnd);
    if (!Number.isFinite(end)) end=start+30*MS;
    const days=(end-start)/MS;
    if (![29,30].includes(days)||now<start||now>=end) return null;
    return {day:Math.floor((now-start)/MS)+1,length:days,start:config.officialStart};
  }
  const CONTENT=[
    'يا حبي العظيم .. اول رمضان النا سوا، يا رب يجعله بداية لكل خير ويكتب النا بيت دافي يجمعنا على المحبة والرضا.',
    'يا رب يطمّن قلبك بكل دعوة دعيتها وما حكيتيها لحدا .. انا بتمنى اشوفك مبسوطة بكل يوم.',
    'حبيبتي .. امنيتي اليوم انه ضحكتك تضل منورة حياتنا مهما كانت الدنيا متعبة.',
    'الله يجعل كل لحظة بهالشهر طمأنينة لقلبك .. خذي وقتك وارتاحي يا روحي، انتي غالية بكل حالاتك.',
    'بتخيل اول سفرة افطار تجمعنا ببيتنا .. وبس تأذن المغرب اطالع بعيونك واحمد الله انك جنبي.',
    'اليوم بدي اذكرك انه وجودك بحياتي نعمة ما بمل اني اشكر الله عليها.',
    'يا رب كل دعوة بقلوبنا تصير حقيقة بيوم حلو .. واحنا سوا ومنحب بعض اكثر.',
    'حتى بفترة انشغالي .. انتي بقلبي وبدعائي، والله يديم هالطمأنينة بيناتنا.',
    'لو كنت جنبك هسا، كان جهزتلك افطارك وخلّيتك ترتاحي، وسمعت منك كيف كان يومك.',
    'عشر ايام مروا .. وكل يوم بطلب من الله انه يقرّب المسافة بيننا ويبارك بحكايتنا.',
    'يا رب جبر خاطر ما بعده حزن، وفرحة تسكن قلبك وتنسيكي تعب الدنيا.',
    'ما بدي منك غير تكوني مرتاحة يا حبي .. راحتك نعمة بحمد الله عليها.',
    'بتمنى نقرأ سوا اللي بنقدر عليه من القرآن، ونتعلم من بعض بمحبة وصبر.',
    'بكل دعوة حلوة بهالشهر .. بتخيلنا بعد سنين نتذكر اول رمضان النا ونضحك من قلبنا.',
    'نص الشهر تقريبا .. الله يتقبل منا كل خير ويجمعنا على اجمل الايام.',
    'اذا كان يومك متعب، خلي هالفانوس يذكرك انه بعد العتمة في نور وانا دايما بتمنى لك الخير.',
    'يا روحي .. بتمنى تكوني فخورة بنفسك حتى بالامور الصغيرة اللي بتعمليها كل يوم.',
    'بدي قلوبنا تضل رحيمة ببعض .. ونكون سند لبعض في التعب والضحك والفرح.',
    'يا رب اكتب لقلب حبيبتي الراحة، ولحياتنا البركة، ولخطواتنا الخير.',
    'قربت الليالي الاخيرة .. يا رب يكتب النا من الخير اكثر مما اتمنى واتخيل.',
    'بهالليالي المباركة بتمنى كل الخير لقلبك .. خذي اللي بتقدري عليه من العبادة والراحة بدون ضغط.',
    'كل دعوة طيبة بتدعيها، بتمنى الله يرزقك اضعافها من السكينة والفرح.',
    'حبيبتي .. اجمل امنية عندي اننا نكون بيت يسوده المودة والرحمة والستر.',
    'يا رب احفظنا لبعض واجعل محبتنا طريق للخير، مش حمل على قلوبنا.',
    'حتى لو خلص رمضان، بدي الحنية اللي تعلمناها فيه تضل معنا طول السنة.',
    'كل ليلة فرصة جديدة للخير .. بتمنى لك قلب مطمئن ونوم هادي وابتسامة من القلب.',
    'يا رب تقبل ما استطعنا من الخير، واغفر تقصيرنا، وارزقنا لحظات جميلة ما بتنتهي.',
    'بتخيل ليلة العيد النا سوا، فوانيس مطفية شوي شوي، وبيتنا مليان بالحب والضحك.',
    'قد ما تمنيت احكيلك كلمات حلوة، بضل في شي بقلبي اكبر من كل الكلام .. الله يحفظك يا حبي العظيم.',
    'لو تم الشهر ثلاثين يوم .. يا رب يختمه النا بالخير ويخلي العيد بداية لفرح جديد.'
  ];
  // No Quranic text is fabricated or added here. Existing verified sections and private records are never rewritten.
  const iconPaths={
    moon:'<path d="M20 15A8.8 8.8 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="m18 3 1.1 3 3 .9-3 1-1.1 3-1-3-3-.9 3-.9L18 3Z"/>',
    book:'<path d="M3 5c4-2 6-1 9 1v15c-3-2-6-3-9-1V5Zm18 0c-4-2-6-1-9 1v15c3-2 6-3 9-1V5Z"/>',
    heart:'<path d="M12 20S3 14 3 8.5C3 3 9 2 12 7c3-5 9-4 9 1.5C21 14 12 20 12 20Z"/>',
    envelope:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
    arch:'<path d="M5 21V12C5 7 12 2 12 2s7 5 7 10v9H5Zm4 0v-8c0-2 3-4 3-4s3 2 3 4v8"/>',
    cup:'<path d="M4 8h13v6a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V8Zm13 1h2a3 3 0 0 1 0 6h-2M7 3l1 3m4-3 1 3"/>',
    film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M7 10H3m4 4H3m18-4h-4m4 4h-4m-6-4 4 2-4 2z"/>',
    calendar:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2m4 0h2"/>',
    lantern:'<path d="M9 3h6M12 1v2M6 8l3-5h6l3 5H6Zm1 0 1 12h8l1-12M8 20l-2 2h12l-2-2M12 9v10" />'
  };
  const svg=(name) => {const l=document.createElement('span');l.setAttribute('aria-hidden','true');l.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+iconPaths[name]+'</svg>';return l};
  const mem={opened:new Set(),seen:false,seenStart:null};
  function openedSet(){if(preview)return mem.opened;try{const a=JSON.parse(localStorage.getItem(STORAGE)||'[]');return new Set(Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>=1&&x<=30):[])}catch(_){return new Set()}}
  function saveOpened(set){if(preview){mem.opened=set;return;}try{localStorage.setItem(STORAGE,JSON.stringify([...set]))}catch(_){}}
  function greetSeen(start){if(preview)return mem.seen;if(mem.seenStart===start)return true;try{return localStorage.getItem(SEEN)===start}catch(_){return false}}
  function markGreet(start){if(preview){mem.seen=true;return;}mem.seenStart=start;try{localStorage.setItem(SEEN,start)}catch(_){}}
  function pageURL(p){const u=new URL(p,ROOT);if(preview){u.searchParams.set('preview','asem');u.searchParams.set('from','site');u.searchParams.set('ramadan','preview')}return u.href}
  function keepPreviewLinks(root=document){if(!preview)return;for(const a of root.querySelectorAll('a[href]')){try{const h=a.getAttribute('href');if(!h||h.startsWith('#'))continue;const url=new URL(h,location.href);if(url.origin===ROOT.origin&&url.pathname.startsWith(ROOT.pathname)&&ALLOWED.has(url.pathname.slice(ROOT.pathname.length))){url.searchParams.set('preview','asem');url.searchParams.set('from','site');url.searchParams.set('ramadan','preview');if(a.href!==url.href)a.href=url.href}}catch(_){}}}
  let dialog, trigger, state, roots=[], style=null, lastDay=-1, previewObserver, prayerObserver, legacyStyleObserver, sparkHandler, boundaryTimer=0, lastConfig=null;
  function closeDialog(){if(dialog?.open)dialog.close();else if(dialog)dialog.hidden=true}
  function modal(title,description,source,afterClose,kind=''){if(!dialog){dialog=make('dialog','rn-dialog');dialog.id='rn-dialog';document.body.append(dialog);roots.push(dialog);dialog.addEventListener('close',()=>{trigger?.focus();trigger=null});dialog.addEventListener('click',e=>{if(e.target===dialog&&e.offsetX<0)closeDialog()});}
    trigger=source||document.activeElement;dialog.replaceChildren();dialog.classList.toggle('rn-royal-welcome',kind==='welcome');dialog.classList.toggle('rn-wish-dialog',kind==='wish');
    const x=make('button','rn-dialog-close','×');x.type='button';x.setAttribute('aria-label','اغلاق الرسالة');x.addEventListener('click',closeDialog);dialog.append(x,make('div','rn-dialog-art'));
    const body=make('div','rn-dialog-inner');const h=make('h2','',title);h.id='rn-dialog-title';body.append(make('p','rn-eyebrow','من القلب .. بكل حب'),h,make('p','',description));const ok=make('button','rn-button','ارجعي لبيتك الدافي');ok.type='button';ok.addEventListener('click',closeDialog);body.append(ok);dialog.append(body);dialog.setAttribute('aria-labelledby',h.id);
    if(afterClose)dialog.addEventListener('close',afterClose,{once:true});
    if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');try{x.focus({preventScroll:true});dialog.scrollTop=0}catch(_){x.focus()}
  }
  function opening(source){if(!state||state.day!==1||(!preview&&season(lastConfig,Date.now())?.day!==1))return;
    modal('اول رمضان النا ❤️','يا حبي العظيم ..\nاليوم اول رمضان النا واحنا سوا .. والله لو بقدر اتمنى امنية وحدة بهالشهر ما رح اتمنى اشي اغلى من انه ربنا يجمعني فيكي بالحلال. نفسي ييجي رمضان الجاي وانا اصحيكي عالسحور ببيتنا .. ونستنى اذان المغرب سوا .. وتقعدي جنبي بعد الافطار وتحكيلي عن يومك وانا اتطلع بعيونك واحمد الله انك حلالي.\nحبيبتي .. اذا تعبتي او ضاق صدرك من اي اشي تذكري انه في واحد بحبك من كل قلبه وبدعيلك بكل خير .. وبدي اضل سند الك بكل لحظة حلوة وصعبة.\nانتي من اجمل النعم اللي ربنا رزقني فيها .. يا رب يحفظلي قلبك وضحكتك ويكتب النا سنين طويلة من الحب والراحة والستر.\nكل رمضان وانتي حبي العظيم وملكة قلبي .. بحبك حب ما بعرف اوصفلك ياه ❤️\nمن قلبي الك ..',source,null,'welcome');
    if(dialog?.open)markGreet(state.start);
  }
  // An overnight tab may be hidden during the initial delay. Retry on resume without rebuilding rooms.
  let welcomeTimer=0;
  function clearWelcome(){clearTimeout(welcomeTimer);welcomeTimer=0;}
  function welcomeDue(){return home&&state?.day===1&&(preview||season(lastConfig,Date.now())?.day===1)&&!greetSeen(state.start);}
  function requestWelcome(){
    if(!welcomeDue()||document.hidden||document.visibilityState!=='visible'||welcomeTimer)return;
    clearWelcome();welcomeTimer=setTimeout(()=>{welcomeTimer=0;if(!welcomeDue()||document.hidden||document.visibilityState!=='visible')return;if(qs('dialog[open]')){requestWelcome();return;}opening(routeKey?document.activeElement:qs('.rn-palace .rn-button'));},1500);
  }
  // Keep the actual authenticated sections and event listeners in their original DOM.
  // Seasonal navigation reveals a single room, hiding sibling branches via CSS only.
  const ROOM_DEFS=[
    {key:'quran',icon:'book',title:'نور القرآن',detail:'اقرئي من المصحف',scene:'quran',targets:['#rn-quran-room']},
    {key:'adhkar',icon:'moon',title:'حصن قلبك',detail:'اذكار الصباح والمساء وغيرها',scene:'adhkar',targets:['#rn-adhkar-room']},
    {key:'prayers',icon:'arch',title:'موعد مع الطمأنينة',detail:'مواقيت الصلاة',scene:'prayer',targets:['.amman-prayer','#ammanPrayerTitle']},
    {key:'dua',icon:'arch',title:'مجلس الدعاء',detail:'دعوات طيبة من القلب',scene:'dua',targets:['#rn-dua-room']},
    {key:'tasbeeh',icon:'lantern',title:'سبحة من نور',detail:'ذِكر هادي وبراحتك',scene:'tasbeeh',targets:['#rn-tasbeeh-room']},
    {key:'kindness',icon:'heart',title:'خير صغير',detail:'فكرة لطيفة كل يوم',scene:'kindness',targets:['#rn-kindness-room']},
    {key:'feelings',icon:'heart',title:'نور لقلبك',detail:'مشاعرك وآيات تطمنك',scene:'rose',targets:['#feelingsView','#messageView']},
    {key:'future',icon:'heart',title:'رسالة من المستقبل',detail:'٢٠ رسالة من مستقبلنا',scene:'future',targets:['#rn-future-status','#futureTile','#messageView']},
    {key:'location',icon:'heart',title:'اطمني علي',detail:'موقع عاصم وحالة هاتفه',scene:'compass',targets:['#rn-location-status','#locationViewer']},
    {key:'envelope',icon:'envelope',title:'رسالة عاصم الك',detail:'عشرين رسالة رمضانية',scene:'wax',targets:['#rn-envelope-room']},
    {key:'lanterns',icon:'moon',title:'فوانيس الحب',detail:'رسالة كل يوم',scene:'lantern',targets:['#rn-lanterns']},
    {key:'wish',icon:'lantern',title:'فانوس امنيتك',detail:'امنية الك وحدك',scene:'wish',targets:['#rn-wish-room']}
  ];
  const roomByKey=k=>ROOM_DEFS.find(r=>r.key===k);
  let routeHost=null,roomHeader=null,roomToolbar=null,routeObserver=null,routeKey=null,homeFocus=null,portal=null,routeTimer=0,routeBackHandler=null,envelopeCleanup=null,envelopeLoading=null,worshipLoading=null,worshipCleanups=new Map(),futureObserver=null,futureLaunched=false,futureTimer=0,locationTimer=0;
  function roomNodes(room){
    const n=[];
    for(const selector of room?.targets||[]){let target=qs(selector);if(!target)continue;
      if(room.key==='prayers'&&target.matches('#ammanPrayerTitle'))target=target.closest('.amman-prayer')||target;
      if(!n.some(el=>el===target||el.contains(target)))n.push(target)}
    return n;
  }
  function clearRouteFlags(){if(!routeHost)return;routeHost.querySelectorAll('.rn-route-hidden').forEach(n=>n.classList.remove('rn-route-hidden'));routeHost.querySelectorAll('.rn-route-branch').forEach(n=>n.classList.remove('rn-route-branch'));}
  function revealBranches(parent,keep){for(const child of parent.children){if(keep.has(child)){child.classList.remove('rn-route-hidden');continue;}
    const branch=[...keep].some(n=>child.contains(n));if(branch){child.classList.remove('rn-route-hidden');child.classList.add('rn-route-branch');revealBranches(child,keep)}else child.classList.add('rn-route-hidden');}}
  function resetReading(){if(document.body.classList.contains('royal-reading')){const back=qs('#backBtn');if(back)back.click();}}
  function routeVisibility(){if(!routeHost||!state)return;clearRouteFlags();let keep=[];
    if(routeKey){const room=roomByKey(routeKey);keep=[roomToolbar,roomHeader,...roomNodes(room)];}
    else{keep=Array.from(routeHost.querySelectorAll(':scope > .rn-palace,:scope > .rn-prayer-strip,:scope > #rn-menu,:scope > .rn-preview-ribbon,:scope > .masthead,:scope > .account-entry,:scope > #visitSharingOffer,:scope > #visitSharingBadge,:scope > #shareVisit,:scope > #installDimaPanel'));}
    revealBranches(routeHost,new Set(keep.filter(Boolean)));document.documentElement.classList.toggle('rn-inside-room',!!routeKey);if(routeKey)document.documentElement.dataset.rnRoom=routeKey;else delete document.documentElement.dataset.rnRoom;
  }
  function roomHead(room){const h=make('header','rn-root rn-room-header');h.dataset.scene=room.scene;const copy=make('div','rn-room-heading');copy.append(make('small','','قصر ليالي رمضان'),make('h1','',room.title),make('p','',room.detail));h.append(copy);h.tabIndex=-1;return h;}
  function roomBar(room){const b=make('nav','rn-root rn-room-toolbar');b.setAttribute('aria-label','تنقل الغرفة');const back=make('button','rn-room-back','‹  ارجعي للقصر');back.type='button';back.addEventListener('click',()=>exitRoom());b.append(back,make('span','',room.title));return b}
  function stopFuture(){clearTimeout(futureTimer);futureObserver?.disconnect();futureObserver=null;futureLaunched=false;}
  function statusCard(id,title){const s=make('section','rn-root rn-section rn-room-status');s.id=id;s.hidden=true;s.append(make('strong','',title),make('p','rn-status-text','لحظة .. بنجهزلك الغرفة'));return s}
  function startFuture(){
    stopFuture();const status=qs('#rn-future-status');if(status){status.hidden=false;status.replaceChildren(make('strong','','عشرين رسالة من المستقبل'),make('p','rn-status-text','لحظة .. بنجهزلك رسائلك'))}
    const tile=qs('#futureTile'),view=qs('#messageView');
    function reading(){return !!view&&!view.hidden&&!view.classList.contains('hidden')&&view.classList.contains('future-view')}
    function check(){if(routeKey!=='future')return;if(reading()){if(status)status.hidden=true;clearTimeout(futureTimer);return}
      const b=qs('#futureTile .feeling-btn,#futureTile button,#futureTile a');if(!futureLaunched&&b&&tile&&!tile.hidden&&!b.disabled){futureLaunched=true;b.click();}}
    futureObserver=new MutationObserver(()=>check());
    if(tile)futureObserver.observe(tile,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled','class']});
    if(view)futureObserver.observe(view,{attributes:true,attributeFilter:['hidden','class'],childList:true});
    check();
    futureTimer=setTimeout(()=>{if(routeKey!=='future'||reading())return;if(status){const p=qs('.rn-status-text',status);if(p)p.textContent='رسائلك محفوظة .. اذا تأخر التحميل جربي فتحها مرة ثانية.';const retry=make('button','rn-button','افتحي رسائلك');retry.type='button';retry.addEventListener('click',()=>startFuture());status.append(retry);}},3500)
  }
  function showLocation(){clearTimeout(locationTimer);const status=qs('#rn-location-status'),node=qs('#locationViewer');if(status){status.hidden=!!node;if(!node){const p=qs('.rn-status-text',status);if(p)p.textContent='بيانات المشاركة محفوظة. حدثي الصفحة حتى يظهر قسم اطمني علي.';}}
    const open=()=>{if(routeKey!=='location')return;const b=qs('#locationViewerOpen');if(b&&b.getAttribute('aria-expanded')==='false'&&!b.disabled)b.click();};open();locationTimer=setTimeout(open,250);
  }
  function loadEnvelopeModule(){
    if(window.RamadanEnvelope?.mount)return Promise.resolve(window.RamadanEnvelope);
    if(envelopeLoading)return envelopeLoading;
    if(!qs('link[data-rn-envelope-css]')){const css=make('link');css.rel='stylesheet';css.href=new URL('ramadan-envelope-v1.css?v=2',ROOT).href;css.dataset.rnEnvelopeCss='1';document.head.append(css);}
    envelopeLoading=new Promise((ok,fail)=>{const sc=make('script');sc.src=new URL('ramadan-envelope-v1.js?v=1',ROOT).href;sc.async=true;sc.onload=()=>window.RamadanEnvelope?.mount?ok(window.RamadanEnvelope):fail(Error('envelope unavailable'));sc.onerror=()=>{sc.remove();fail(Error('envelope unavailable'))};document.head.append(sc)}).catch(e=>{envelopeLoading=null;throw e});
    return envelopeLoading;
  }
  function showEnvelope(){const host=qs('#rn-envelope-room');if(!host||envelopeCleanup)return;if(host.querySelector('.rn-envelope-pending'))return;
    host.replaceChildren(make('p','rn-envelope-pending','لحظة .. بنجهزلك الظرف'));
    loadEnvelopeModule().then(api=>{if(!host.isConnected||!state)return;host.replaceChildren();envelopeCleanup=api.mount(host,{preview,start:state.start})||(()=>{});}).catch(()=>{if(!host.isConnected)return;host.replaceChildren(make('p','','ما فتح الظرف هسا .. جربي مرة ثانية.'));const b=make('button','rn-button','حاولي مرة ثانية');b.type='button';b.addEventListener('click',()=>showEnvelope());host.append(b)});
  }
  function loadWorshipModule(){
    if(window.RamadanWorship?.mount)return Promise.resolve(window.RamadanWorship);
    if(worshipLoading)return worshipLoading;
    if(!qs('link[data-rn-worship-css]')){const css=make('link');css.rel='stylesheet';css.href=new URL('ramadan-worship-v1.css?v=2',ROOT).href;css.dataset.rnWorshipCss='1';document.head.append(css);}
    worshipLoading=new Promise((ok,fail)=>{const sc=make('script');sc.src=new URL('ramadan-worship-v1.js?v=2',ROOT).href;sc.async=true;sc.onload=()=>window.RamadanWorship?.mount?ok(window.RamadanWorship):fail(Error('worship unavailable'));sc.onerror=()=>{sc.remove();fail(Error('worship unavailable'))};document.head.append(sc)}).catch(e=>{worshipLoading=null;throw e});
    return worshipLoading;
  }
  function showWorship(kind){const host=qs('#rn-'+kind+'-room');if(!host||worshipCleanups.has(kind)||host.querySelector('.rn-worship-pending'))return;
    host.replaceChildren(make('p','rn-worship-pending','لحظة .. بنجهزلك المساحة'));
    loadWorshipModule().then(api=>{if(!host.isConnected||!state)return;host.replaceChildren();worshipCleanups.set(kind,api.mount(host,{kind,preview})||(()=>{}));}).catch(()=>{if(!host.isConnected)return;host.replaceChildren(make('p','','ما فتح القسم هسا .. جربي مرة ثانية.'));const b=make('button','rn-button','حاولي مرة ثانية');b.type='button';b.addEventListener('click',()=>showWorship(kind));host.append(b)});
  }
  function showRoom(key,{push=false,focus=true}={}){
    if(!routeHost)return;const room=roomByKey(key);if(!room||room.url)return;
    if(!roomNodes(room).length){modal('هاي الغرفة لسا بتجهز','ارجعي للقصر وجربي كمان شوي.',homeFocus);return;}
    if(routeKey&&routeKey!==key)resetReading();stopFuture();clearTimeout(locationTimer);
    routeKey=key;roomHeader?.remove();roomToolbar?.remove();roomHeader=roomHead(room);roomToolbar=roomBar(room);routeHost.prepend(roomToolbar,roomHeader);
    if(push&&typeof history!=='undefined'){try{history.pushState({...((history.state&&typeof history.state==='object')?history.state:{}),rnRoom:key},'',location.href)}catch(_){}}
    routeVisibility();
    if(key==='envelope')showEnvelope();if(key==='quran'||key==='adhkar')showWorship(key);
    if(key==='future')startFuture();if(key==='location')showLocation();
    if(focus){try{window.scrollTo({top:0,behavior:'instant'});roomHeader.focus({preventScroll:true})}catch(_){}}
  }
  function showHome(restoreFocus=true){
    if(!routeHost)return;stopFuture();clearTimeout(locationTimer);resetReading();routeKey=null;roomHeader?.remove();roomHeader=null;roomToolbar?.remove();roomToolbar=null;routeVisibility();
    if(restoreFocus&&homeFocus?.isConnected){try{homeFocus.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}catch(_){}}
  }
  function exitRoom(){
    if(typeof history!=='undefined'&&history.state?.rnRoom===routeKey){try{history.back();return}catch(_){}}
    showHome();
  }
  function setupRoutes(host){
    routeHost=host;routeObserver=new MutationObserver(ms=>{if(ms.some(m=>m.addedNodes.length))routeVisibility()});routeObserver.observe(host,{childList:true});
    routeBackHandler=e=>{if(!routeHost||!state)return;const key=e.state?.rnRoom;if(key&&roomByKey(key)&&!roomByKey(key).url)showRoom(key,{focus:true});else showHome();};
    window.addEventListener('popstate',routeBackHandler);
    const initial=(typeof history!=='undefined')?history.state?.rnRoom:null;
    if(initial&&roomByKey(initial)&&!roomByKey(initial).url)showRoom(initial,{focus:false});else showHome(false);
  }
  function teardownRoutes(){
    clearTimeout(routeTimer);clearTimeout(locationTimer);stopFuture();portal?.remove();portal=null;routeObserver?.disconnect();routeObserver=null;if(routeBackHandler)window.removeEventListener('popstate',routeBackHandler);routeBackHandler=null;
    if(envelopeCleanup){try{envelopeCleanup()}catch(_){}envelopeCleanup=null;}for(const f of worshipCleanups.values())try{f()}catch(_){}worshipCleanups.clear();roomHeader?.remove();roomHeader=null;roomToolbar?.remove();roomToolbar=null;clearRouteFlags();document.documentElement.classList.remove('rn-inside-room');delete document.documentElement.dataset.rnRoom;routeHost=null;routeKey=null;homeFocus=null;
  }
  function animateDoor(room,source,complete){
    if(portal)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){complete();return;}
    const cover=make('div','rn-root rn-door-portal');cover.dataset.scene=room.scene;cover.setAttribute('aria-hidden','true');
    const stage=make('div','rn-portal-stage'),l=make('div','rn-door-leaf rn-door-left'),r=make('div','rn-door-leaf rn-door-right');stage.append(l,r);cover.append(stage);
    document.body.append(cover);portal=cover;homeFocus=source;
    const open=()=>cover.classList.add('rn-portal-open');requestAnimationFrame(()=>requestAnimationFrame(open));
    routeTimer=setTimeout(()=>{if(portal!==cover)return;complete();cover.classList.add('rn-portal-done');setTimeout(()=>{cover.remove();if(portal===cover)portal=null},160)},430);
  }
  function menuEntry(room){
    const link=!!room.url;const a=make(link?'a':'button','rn-door-card');a.dataset.scene=room.scene;a.dataset.room=room.key;if(link)a.href=pageURL(room.url);else a.type='button';
    const frame=make('span','rn-door-arch');frame.setAttribute('aria-hidden','true');const ornament=make('span','rn-door-ornament');ornament.setAttribute('aria-hidden','true');const crest=svg(room.icon);crest.className='rn-door-crest';
    const label=make('span','rn-door-label');label.append(make('strong','',room.title),make('small','',room.detail));a.append(frame,ornament,crest,label);
    a.addEventListener('click',e=>{if(link&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button===1))return;e.preventDefault();homeFocus=a;animateDoor(room,a,()=>{if(link)location.assign(a.href);else showRoom(room.key,{push:true})})});return a;
  }
  function menu(){const s=make('section','rn-root rn-section');s.id='rn-menu';const head=make('div','rn-section-heading');head.append(make('h2','','ابواب قصرنا'),make('span','','كل باب اله عالمه'));s.append(head);const g=make('div','rn-menu');
    for(const room of ROOM_DEFS){g.append(menuEntry(room))}
    s.append(g);return s;
  }
  function lanternGarden(){
    const s=make('section','rn-root rn-section');s.id='rn-lanterns';const h=make('div','rn-section-heading');h.append(make('h2','','حديقة الثلاثين فانوس'),make('span','', 'اليوم '+arabic(state.day)));s.append(h);
    s.append(make('p','','كل يوم من رمضان بينورلك فانوس جديد .. افتحيه واقرأي كلمة حب ودعوة حلوة. الفوانيس السابقة بتضل الك طول الشهر.'));
    const progress=make('div','rn-progress'),label=make('span'),track=make('div','rn-track'),fill=make('span','rn-fill');track.append(fill);progress.append(label,track);s.append(progress);
    const grid=make('div','rn-lanterns');s.append(grid);
    const opened=openedSet();
    function update(){const count=[...opened].filter(x=>x<=state.day&&x<=state.length).length;label.textContent=arabic(count)+' من '+arabic(state.length)+' فانوس';fill.style.width=(count/state.length*100)+'%';track.setAttribute('role','progressbar');track.setAttribute('aria-valuenow',count);track.setAttribute('aria-valuemax',state.length);track.setAttribute('aria-label','الفوانيس المفتوحة')}
    for(let d=1;d<=state.length;d++){const b=make('button','rn-lantern'+(d<=state.day?' unlocked':'')+(opened.has(d)?' opened':''));b.type='button';b.disabled=d>state.day;b.setAttribute('aria-label','فانوس اليوم '+arabic(d)+(b.disabled?'، لم يحن موعده':''));b.append(svg('lantern'),make('span','',arabic(d)));b.addEventListener('click',()=>{if(d>state.day)return;opened.add(d);saveOpened(opened);b.classList.add('opened');update();modal('فانوس اليوم '+arabic(d),CONTENT[d-1],b)});grid.append(b)}update();
    s.append(make('p','rn-note','اختياري وبراحتك .. الفوانيس للبهجة والراحة، مش تحدي عبادة ولا متابعة.'));return s;
  }
  function palace(){const s=make('section','rn-root rn-palace');const body=make('div','rn-palace-content');body.append(make('span','rn-seal','☾'),make('p','rn-eyebrow','رمضان ١٤٤٨ هـ  •  اليوم '+arabic(state.day)),make('h1','','قصر ليالي رمضان'),make('p','','يا حبي العظيم .. خلي بيتك بهالشهر مليان قرآن وذكر وسكينة .. والله يجمع قلبينا على الخير والمحبة.'));const actions=make('div','rn-palace-actions');const a=make('button','rn-button','ادخلي قصرك');a.type='button';a.addEventListener('click',()=>{const target=qs('#rn-menu');if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}});actions.append(a);const loc=make('button','rn-button secondary rn-quick-location','اطمني علي');loc.type='button';loc.addEventListener('click',()=>{const room=roomByKey('location');homeFocus=loc;animateDoor(room,loc,()=>showRoom('location',{push:true}))});actions.append(loc);if(state.day===1){const g=make('button','rn-button secondary','رسالة اول رمضان');g.type='button';g.addEventListener('click',()=>opening(g));actions.append(g)}body.append(actions);s.append(body);return s}
  function prayerStrip(){const source=qs('#ammanPrayerGrid');if(!source)return null;const card=make('div','rn-root rn-prayer-strip');card.setAttribute('aria-label','وقت الفجر والافطار في عمان');for(const [period,label,prayer] of [['suhoor','الفجر · انتهاء السحور','Fajr'],['iftar','المغرب · الافطار','Maghrib']]){const cell=make('div');cell.dataset.period=period;const value=make('strong','','—');value.dataset.prayer=prayer;cell.append(make('p','',label),value);card.append(cell)}card.append(make('small','',preview?'معاينة: مواقيت اليوم الحالي في عمان، مش توقعات اول رمضان':'من مواقيت الصلاة الموجودة بالموقع · توقيت الأردن'));const sync=()=>{for(const el of card.querySelectorAll('strong[data-prayer]')){const from=source.querySelector('[data-prayer="'+el.dataset.prayer+'"] time');el.textContent=from?.textContent?.trim()||'—'}};sync();prayerObserver=new MutationObserver(sync);prayerObserver.observe(source,{childList:true,characterData:true,subtree:true});return card}
  function seasonalPrayer(){const target=qs('.amman-prayer');if(!target)return;const note=make('p','rn-root rn-note','🌙 اوقات الافطار والسحور حسب مواقيت عمّان المعروضة هون .. اتبعي الاذان المحلي اذا كان مختلف.');target.append(note);roots.push(note)}
  function decorativeFanous(){const l=make('span','rn-live-fanous');l.setAttribute('aria-hidden','true');l.innerHTML='<svg viewBox="0 0 50 88" aria-hidden="true"><path class="rn-fanous-chain" d="M25 0v17"/><circle cx="25" cy="21" r="4" class="rn-fanous-edge"/><path class="rn-fanous-metal" d="M10 37 16 29h18l6 8-4 3H14Z"/><path class="rn-fanous-glass" d="M13 40h24l-3 32H16Z"/><path class="rn-fanous-edge" d="M13 40h24l-3 32H16Z M18 41l1 30m13-30-1 30M25 40v32M15 48l10-6 10 6-10 10-10-10m2 15 8-7 8 7-8 7-8-7"/><path class="rn-fanous-metal" d="M15 72h20l4 6H11Z"/><path class="rn-fanous-edge" d="M25 78v5m-4 0h8"/></svg>';return l}
  function atmosphere(){
    const layer=make('div','rn-root rn-night-ambience');layer.setAttribute('aria-hidden','true');
    for(let i=0;i<4;i++){const v=decorativeFanous();v.classList.add('rn-hanging-'+i);layer.append(v)}

    document.body.append(layer);roots.push(layer);
    const splash=qs('#diwan-loading');if(splash){const lamps=make('div','rn-loader-lamps');lamps.setAttribute('aria-hidden','true');for(let i=0;i<4;i++){const f=decorativeFanous();f.classList.add('rn-loader-'+i);lamps.append(f)}splash.append(lamps);roots.push(lamps)}
  }
  function touch(e){if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden||document.querySelectorAll('.rn-touch-light').length>20)return;
    for(let i=0;i<5;i++){const b=make('i','rn-touch-light',i%2===0?'✦':'✧');b.setAttribute('aria-hidden','true');b.style.left=(e.clientX-6)+'px';b.style.top=(e.clientY-6)+'px';const ang=2*Math.PI*i/5+.4;const distance=16+4*(i%3);b.style.setProperty('--dx',Math.round(Math.cos(ang)*distance)+'px');b.style.setProperty('--dy',Math.round(Math.sin(ang)*distance-22)+'px');b.style.setProperty('--delay',(i*.025)+'s');b.style.setProperty('--star-color',['#ffe2a0','#f7c7d6','#f7eed0','#cdebf2','#f8dca7'][i]);document.body.append(b);setTimeout(()=>b.remove(),1000)}
  }
  const PRAYERS=[
   ['راحة القلب','يا رب املأ قلوبنا سكينة، وابعد عنا كل ما يثقلها، واجعل لنا من كل تعب راحة ومن كل ضيق فرجا.'],
   ['بيتنا الدافي','يا رب ارزقنا بيتا يجمعنا بالحلال، عامرا بالمودة والرحمة والبركة، واجعلنا سكنا وسندا لبعض.'],
   ['اهلنا وحبايبنا','يا رب احفظ لنا اهلنا ومن نحب، وارزقهم الصحة والعافية والطمأنينة، واجمعنا دائما على الخير.'],
   ['التوفيق والرزق','يا رب يسّر امورنا، وبارك في ارزاقنا وخطواتنا، واهدنا لما فيه الخير والصلاح.'],
   ['قبول رمضان','يا رب تقبل منا ما استطعنا من الخير في رمضان، واعنا على ذكرك وشكرك وحسن عبادتك، واغفر لنا تقصيرنا.'],
   ['دعاء لبكرا','يا رب اجعل القادم من ايامنا اجمل مما نتمنى، وارزقنا رضاك ثم راحة البال والفرح.']
  ];
  function tasbeehRoom(){
    const s=make('section','rn-root rn-section rn-tasbeeh-room');s.id='rn-tasbeeh-room';
    const header=make('div','rn-section-heading');header.append(make('h2','','لحظة ذكر'),make('span','','من غير عدّ اجباري'));s.append(header,make('p','','اختاري الذكر اللي بتحبيه .. اذا حبيتي استخدمي السبحة للعد، واذا ما بدك عادي. ما بنحفظ ولا بنشارك عدّك مع حدا.'));
    const list=['سبحان الله','الحمد لله','الله أكبر','لا إله إلا الله','أستغفر الله'];const select=make('div','rn-dhikr-choices');const button=make('button','rn-bead-press');button.type='button';const count=make('strong','',arabic(0));count.setAttribute('aria-live','polite');const word=make('b','',list[0]);button.append(word,count,make('small','','اضغطي على السبحة'));let current=0,n=0;
    for(let i=0;i<list.length;i++){const q=make('button','rn-dua-button',list[i]);q.type='button';q.setAttribute('aria-pressed',String(i===0));q.addEventListener('click',()=>{current=i;n=0;word.textContent=list[i];count.textContent=arabic(n);for(const el of select.children)el.setAttribute('aria-pressed',String(el===q))});select.append(q)}
    button.addEventListener('click',()=>{n++;count.textContent=arabic(n);button.classList.remove('rn-bead-pulse');void button.offsetWidth;button.classList.add('rn-bead-pulse')});const reset=make('button','rn-button secondary','تصفير العداد');reset.type='button';reset.addEventListener('click',()=>{n=0;count.textContent=arabic(0)});s.append(select,button,reset);return s;
  }
  const KINDNESS=[
    'اذا بتقدري، احكي كلمة طيبة لحد بتحبيه اليوم .. يمكن تكون اجمل اشي بيومه.',
    'اسألي عن شخص غالي ما حكيتي معه من فترة .. حتى رسالة قصيرة بتدخل السرور لقلبه.',
    'ساعدي حد من اهلك بشغلة صغيرة لو عندك طاقة، وخليها بمودة وبدون تعب.',
    'اذا تيسر، قدمي تمرة او كوب مي لشخص قبل الافطار .. الخير بالاشياء الصغيرة كمان.',
    'ادعي لشخص بتحبيه من قلبك .. بدون ما تحتاجي تحكيله.',
    'اختاري كلمة شكر لطيفة لشخص ساعدك، حتى لو كان اشي بسيط.',
    'خذي وقتك وارتاحي، وكوني رحيمة بنفسك مثل ما انتي رحيمة بغيرك.',
    'اذا حبيتي، شاركي لقمة حلوة مع اهلك او جار محتاج بطريقة تناسبك.',
    'اقرئي شي مفيد او اسمعي كلمة طيبة، وشاركي معناها مع اللي بتحبي.',
    'اكتبي لنفسك شغلة حلوة شكرتي ربنا عليها اليوم، وخليها بينك وبين ربنا.',
    'لو عندك فرصة، خلي مكانك مرتب لشخص رح يستخدمه بعدك .. هاي لفتة حلوة.',
    'احكي مع اهلك بوقت هادي واسمعيهم من غير استعجال.',
    'اسمحي لنفسك اليوم بكلمة تشجيع بدل اللوم .. انتي بتستاهلي الحنية.',
    'لو بتقدري، ساعدي شخص بمعلومة مفيدة او دلّيه على اشي بحتاجه.',
    'تذكري نعمة بسيطة حواليكي واشكري ربنا عليها بالطريقة اللي بتريحيك.',
    'اذا كان في زعل بسيط بينك وبين شخص بتحبيه، خذي فرصة للهدوء والصلح اذا مناسب الك.',
    'اعملي لحد غالي كوب مي او اشي بسيط يحبه من غير ما يطلب.',
    'اختاري شي ما بتحتاجيه وفكري مين ممكن ينتفع فيه، اذا بتحبي تتبرعي فيه بعدين.',
    'خلي كلامك اليوم لين وهادي .. حتى مع نفسك لما تتعبي.',
    'ابعثي كلمة دعاء طيبة لامك او حدا من اهلك، اذا حبيتي.',
    'اذا شفتي شي ممكن يأذي اللي بيمر، ابعديه اذا كان آمن الك.',
    'اتركي لحظة هدوء بعيدة عن التلفون اذا بتحبي .. خذي نفس واطمني.',
    'اذا حد حكى معك عن تعبه، اسمعيه بدون حكم وبحسب طاقتك.',
    'فكري بشي صغير بفرّح طفل او شخص كبير بالعمر، اذا كانت الفرصة مناسبة.',
    'اجلسي دقيقة مع اهلك او اتصلي بحد اشتقتيله، من غير ما تضغطي حالك.',
    'لو اشتريتي شي وكان ممكن تشاركي منه، خلي جزء لحد بتحبيه اذا تيسر.',
    'احفظي كلمة طيبة قيلت الك اليوم، ومرّري مثلها لغيرك وقت ما بتحبي.',
    'تمني الخير لحد ما بتعرفيه .. كل واحد عنده حكاية ما بنعرفها.',
    'اذا في اشي حلو عملتيه هالشهر، احمدي ربنا عليه بهدوء ومن غير مقارنة.',
    'استقبلي اخر ليلة من الشهر بدعوة طيبة لنفسك ولأهلك وللي بتحبيهم.'
  ];
  function kindnessRoom(){const s=make('section','rn-root rn-section rn-kindness-room');s.id='rn-kindness-room';const h=make('div','rn-section-heading');h.append(make('h2','','خير صغير لقلبك'),make('span','','فكرة اليوم'));s.append(h,make('p','','مش واجب ولا تحدي .. بس فكرة حلوة اذا بتحبي تعمليها وبحسب ظروفك.'));const card=make('div','rn-kindness-note',KINDNESS[(state.day-1)%KINDNESS.length]);s.append(card,make('p','rn-note','الله يبارك بكل خير بتقدري عليه يا حبي العظيم.'));return s}
  function prayerCorner(){const s=make('section','rn-root rn-section rn-prayer-corner');s.id='rn-dua-room';const h=make('div','rn-section-heading');h.append(make('h2','','مجلس الدعاء'),make('span','','لحظة هدوء لقلبك'));s.append(h,make('p','','اختاري دعوة حلوة من قلبك قبل الافطار او بأي وقت بتحبيه .. هاي دعوات بصياغة عامة، مش نصوص منسوبة للسنة.'));const list=make('div','rn-dua-grid');for(const [title,dua] of PRAYERS){const b=make('button','rn-dua-button',title);b.type='button';b.addEventListener('click',()=>modal(title,dua,b));list.append(b)}s.append(list);return s}
  function wishCorner(){const s=make('section','rn-root rn-section rn-wish-corner');s.id='rn-wish-room';const h=make('div','rn-section-heading');h.append(make('h2','','فانوس امنيتك'),make('span','','خصوصيتك محفوظة'));s.append(h,make('p','','اكتبي امنية بتتمنيها بهالشهر واحفظيها بورقة من نور على تلفونك. ما بتنرسل ولا بتنرفع للموقع.'));const b=make('button','rn-button','اكتبي امنيتك');b.type='button';b.addEventListener('click',()=>wish(b));s.append(b);return s}
  function wish(source){modal('امنيتي في رمضان','اكتبيها لنفسك .. الله يكتبلك فيها الخير ❤️',source,null,'wish');const body=qs('.rn-dialog-inner',dialog), textarea=make('textarea','rn-wish-input');textarea.maxLength=400;textarea.rows=5;textarea.placeholder='يا رب ..';textarea.setAttribute('aria-label','امنيتك الخاصة');const save=make('button','rn-button','احفظي الورقة صورة');save.type='button';save.disabled=true;const msg=make('small','rn-note','');msg.setAttribute('role','status');body.insertBefore(textarea,body.lastChild);body.insertBefore(save,body.lastChild);body.insertBefore(msg,body.lastChild);
    textarea.addEventListener('input',()=>{save.disabled=!textarea.value.trim()});save.addEventListener('click',async()=>{if(!textarea.value.trim())return;save.disabled=true;try{await saveWishPNG(textarea.value.trim());msg.textContent='جهزت صورتك .. شوفي التنزيلات على تلفونك.'}catch(_){msg.textContent='ما قدرنا نحفظها من هالمتصفح .. جربي مرة ثانية.'}finally{save.disabled=!textarea.value.trim()}});
  }
  async function saveWishPNG(value){const c=make('canvas');c.width=1080;c.height=1430;const g=c.getContext('2d');if(!g)throw Error('canvas');const pic=new Image();pic.src=new URL('ramadan-palace-1448.webp',ROOT).href;await new Promise((ok,fail)=>{pic.onload=ok;pic.onerror=fail;if(pic.complete&&pic.naturalWidth)ok()});g.drawImage(pic,0,0,c.width,c.height);const grad=g.createLinearGradient(0,80,0,c.height);grad.addColorStop(0,'rgba(6,28,31,.25)');grad.addColorStop(1,'rgba(6,28,31,.95)');g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#e7bd78';g.lineWidth=4;g.strokeRect(40,40,1000,1350);g.fillStyle='#ffe2ae';g.textAlign='center';g.direction='rtl';g.font='bold 72px Georgia, serif';g.fillText('امنيتي في رمضان',540,300);g.fillStyle='#fff4d9';g.font='bold 44px Arial, sans-serif';const lines=[];for(const paragraph of value.split(/\n/)){let line='';for(const word of paragraph.split(/\s+/)){const fresh=line?line+' '+word:word;if(g.measureText(fresh).width>850&&line){lines.push(line);line=word}else line=fresh}lines.push(line)}const size=Math.min(60,Math.floor(720/Math.max(1,lines.length)));g.font=''+Math.min(44,size-7)+'px Arial, sans-serif';for(let i=0;i<lines.length;i++)g.fillText(lines[i],540,485+i*size,850);g.font='38px Georgia, serif';g.fillStyle='#f4ce8e';g.fillText('يا رب اكتب لي الخير',540,1320);const blob=await new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('png')),'image/png'));const url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='امنيتي-في-رمضان.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  function clean(){clearWelcome();teardownRoutes();if(dialog?.open)dialog.close();roots.forEach(x=>x.remove());roots=[];dialog=null;document.documentElement.classList.remove('ramadan-season');style?.remove();style=null;previewObserver?.disconnect();previewObserver=null;prayerObserver?.disconnect();prayerObserver=null;legacyStyleObserver?.disconnect();legacyStyleObserver=null;if(sparkHandler)document.removeEventListener('pointerup',sparkHandler);sparkHandler=null;lastDay=-1}
  async function paint(next){if(!next){if(lastDay!==-1)clean();state=null;return;}if(lastDay===next.day&&state?.length===next.length&&state?.start===next.start){requestWelcome();return;}if(lastDay!==-1)clean();state=next;lastDay=next.day;
    style=qs('link[data-rn-preloaded]')||make('link');style.rel='stylesheet';style.href=new URL('ramadan-1448.css?v=5',ROOT).href;if(!style.isConnected)document.head.append(style);document.documentElement.classList.add('ramadan-season');document.documentElement.classList.remove('ny27-active','ny27-inner');legacyStyleObserver=new MutationObserver(()=>{const root=document.documentElement;if(root.classList.contains('ramadan-season')&&(root.classList.contains('ny27-active')||root.classList.contains('ny27-inner')))root.classList.remove('ny27-active','ny27-inner')});legacyStyleObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});atmosphere();
    const host=qs('main.shell,main.wrap,main,.shell,.wrap')||document.body;
    if(preview){const ribbon=make('div','rn-root rn-preview-ribbon','معاينة رمضان لعاصم فقط · لا تُفعّل المفاجأة لديما');host.prepend(ribbon);roots.push(ribbon);keepPreviewLinks();previewObserver=new MutationObserver(ms=>{if(ms.some(m=>m.addedNodes.length||m.type==='attributes'))keepPreviewLinks()});previewObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})}
    if(home){const anchor=qs('.royal-hero,.hero');const p=palace(),m=menu(),garden=lanternGarden(),prayers=prayerStrip(),duas=prayerCorner(),wish=wishCorner(),envelope=make('section','rn-root rn-section rn-envelope-room');envelope.id='rn-envelope-room';const quran=make('section','rn-root rn-section rn-worship-room'),adhkar=make('section','rn-root rn-section rn-worship-room'),tasbeeh=tasbeehRoom(),kindness=kindnessRoom();quran.id='rn-quran-room';adhkar.id='rn-adhkar-room';const futureStatus=statusCard('rn-future-status','رسائل المستقبل'),locationStatus=statusCard('rn-location-status','اطمني علي');const timeline=qs('[data-love-timeline]');if(timeline&&!timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}else if(timeline&&timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}
      const nodes=prayers?[p,prayers,m,garden,duas,wish,envelope,quran,adhkar,tasbeeh,kindness,futureStatus,locationStatus]:[p,m,garden,duas,wish,envelope,quran,adhkar,tasbeeh,kindness,futureStatus,locationStatus];if(anchor){anchor.before(...nodes)}else host.prepend(...nodes);roots.push(...nodes);seasonalPrayer();setupRoutes(host);
      requestWelcome();
    }else{const match=ROOM_DEFS.find(r=>r.url===PAGE);const b=make('header','rn-root rn-room-header rn-external-room');b.dataset.scene=match?.scene||'courtyard';const a=make('a','rn-room-back','‹  ارجعي للقصر');a.href=pageURL('index.html');b.append(a);const copy=make('div','rn-room-heading');copy.append(make('small','','قصر ليالي رمضان • اليوم '+arabic(state.day)),make('h1','',match?.title||'ليالي رمضان'),make('p','',match?.detail||'مساحتك الدافية'));b.append(copy);host.prepend(b);roots.push(b)}
    sparkHandler=touch;document.addEventListener('pointerup',sparkHandler,{passive:true});
  }
  function applyClock(config) {
    clearTimeout(boundaryTimer);
    const now=Date.now(), active=season(config,now);
    paint(active);
    const start=midnight(config?.officialStart);
    if(!Number.isFinite(start))return;
    const next=now<start?start:active?start+active.day*MS:NaN;
    const delay=next-now;
    // When the official date is known, schedule the exact Jordan midnight.
    if(delay>0&&delay<=MS+1000)boundaryTimer=setTimeout(()=>applyClock(config),delay+10);
  }
  async function tick(){if(preview){await paint(season(null,Date.now(),true));return;}
    const now=Date.now();
    if(now<Date.parse('2027-02-06T00:00:00+03:00')||now>=Date.parse('2027-03-12T00:00:00+03:00')){if(lastDay!==-1)clean();return;}
    try{const r=await fetch(new URL('ramadan-1448-config.json?check='+Math.floor(now/60000),ROOT),{cache:'no-store',credentials:'omit'});if(r.ok){lastConfig=await r.json();applyClock(lastConfig);return}}catch(_){}
    // Use only previously fetched official date if temporary connectivity fails.
    if(lastConfig)applyClock(lastConfig);
  }
  const run=()=>{tick();if(!preview){setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(lastConfig)applyClock(lastConfig);tick()}})}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
