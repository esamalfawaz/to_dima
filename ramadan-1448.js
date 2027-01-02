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
    "يا حبي العظيم .. اول رمضان النا سوا وانا بحمد الله على اجمل نعمة دخلت حياتي .. قلبك الحلو يا ملكتي.",
    "فيكي حنية بتخلي ابسط كلمة منك توصل لقلبي .. الله يحفظلي قلبك اللي كله خير.",
    "يا روحي .. بعيني انتي اجمل ما بالدنيا بكل تفاصيلك .. حتى اللحظات اللي بتكوني فيها ساكتة.",
    "بتعرفي شو بحب فيكي؟ احساسك بالناس وطيبة قلبك .. والله بحس الرحمة لابسة شكل انسان.",
    "بتخيل اول افطار النا ببيتنا .. وانا شايف عيونك قدامي وبحمد ربنا على حلالي الحلو.",
    "كل ما اتذكرك بحس الدنيا لسا فيها خير .. وجودك بحياتي من اجمل الاشياء اللي صارت معي.",
    "يا رب كل امنية ببالك تصير فرحة بين ايديكي .. انتي بتستاهلي الخير كله يا عمري.",
    "كل انشغالي بالدنيا ما بغير مكانك بقلبي .. انتي حبيبتي اللي بفتخر فيها وين ما كنت.",
    "نفسي اجهزلك افطارك بنفسي .. واقعد جنبك نفطر براحتنا ونضحك على كل تفصيلة صغيرة.",
    "عشر ايام مروا من رمضان .. وكل يوم بدعي ربنا يخليلي هالقلب اللي بحبه اكثر من كل شي.",
    "يا رب ارزقها فرحة بقدر الحنية اللي بقلبها .. وافتح الها ابواب الخير والسكينة.",
    "يا عيوني .. بحبك لذاتك .. بحب ضحكتك وصوتك وسكوتك .. وانتي دايما غالية علي.",
    "بتخيلنا نقرأ القرآن سوا ونسمع صوت بعض .. يا رب تضل المحبة والسكينة بينا.",
    "بتخيل بعد سنين نحكي عن اول رمضان النا وانا ماسك ايدك .. ونضحك على قديش كنا مشتاقين لبعض.",
    "نص رمضان مر .. وانتي لسا احلى دعوة بقلبي .. الله يكتب النا ايام احلى من اللي بنتخيلها.",
    "انتي يا حبي العظيم مثل ضو ناعم بليلة طويلة .. وجودك لحاله بيدفي القلب.",
    "انا فخور فيكي وبطيبتك وبكل تفاصيلك .. من غير ما تحتاجي تثبتيلي اي اشي بالدنيا.",
    "في حنية بصوتك ما بلاقيها عند حدا .. يا رب يديم بيننا هالمودة ويخلينا سند لبعض.",
    "اللهم احفظ قلب حبيبتي الطيب .. واسعده بسعادة ما الها نهاية.",
    "بهالليالي المباركة كل دعوة النا فيها بتحمل اسمك يا احلى اشي بعمري.",
    "يا ملكتي .. الراحة والطمأنينة والفرح .. كلهم بتمنّاهم لقلبك بكل لحظة من حياتك.",
    "الله يرزقك من الرحمة اكثر من الرحمة اللي بشوفها بعينيكي وبكل طيبة فيكي.",
    "اجمل حلم عندي بيتنا الدافي .. بيت فيه صوتك وضحكتك وكل اشي بحبه فيكي.",
    "بحب كيف وجودك بيخلي لتفاصيل الحياة الصغيرة معنى كبير .. والله انك نعمة بحمده عليها.",
    "رمضان رح يخلص .. بس حبي الك ما اله موسم .. انتي ملكة قلبي بكل يوم وكل سنة.",
    "يا رب كل ليلة تنامي فيها تكون هادية .. وتصحي على صباح فيه فرح بيلبق بعيونك.",
    "يا رب تقبل منا وتفضل علينا برحمتك .. وتكتب لحبيبتي من السعادة اضعاف اللي بتتمناه.",
    "بتخيل ليلة العيد .. وبيتنا مليان فوانيس وصوت ضحكتك .. يا رب يكتب النا هاللحظة.",
    "كل الكلام الحلو بالدنيا قليل بحقك .. لانه اللي بحسه تجاه قلبك اكبر من اي رسالة.",
    "الله يعيد علينا رمضان واحنا تحت سقف واحد .. كل عام وانتي حبي العظيم وملكة قلبي."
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
    trigger=source||document.activeElement;dialog.replaceChildren();dialog.dataset.rnScene=kind||routeKey||'courtyard';dialog.classList.toggle('rn-royal-welcome',kind==='welcome');dialog.classList.toggle('rn-wish-dialog',kind==='wish');dialog.classList.toggle('rn-royal-gift',kind==='gift');
    const x=make('button','rn-dialog-close','×');x.type='button';x.setAttribute('aria-label','اغلاق الرسالة');x.addEventListener('click',closeDialog);dialog.append(x,make('div','rn-dialog-art'));
    const body=make('div','rn-dialog-inner');const h=make('h2','',title);h.id='rn-dialog-title';body.append(make('p','rn-eyebrow','من القلب .. بكل حب'),h);if(kind==='welcome')body.append(make('div','rn-scroll-hint','♡ رسالة طويلة .. مرري لتكمليها براحتك'));body.append(make('p','',description));const ok=make('button','rn-button','ارجعي لبيتك الدافي');ok.type='button';ok.addEventListener('click',closeDialog);body.append(ok);dialog.append(body);dialog.setAttribute('aria-labelledby',h.id);
    if(afterClose)dialog.addEventListener('close',afterClose,{once:true});
    if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');try{x.focus({preventScroll:true});dialog.scrollTop=0}catch(_){x.focus()}
  }
  function opening(source){if(!state||state.day!==1||(!preview&&season(lastConfig,Date.now())?.day!==1))return;
    modal('اول رمضان النا ❤️','يا حبي العظيم ..\nاليوم اول رمضان النا واحنا سوا .. والله لو بقدر اتمنى امنية وحدة بهالشهر ما رح اتمنى اشي اغلى من انه ربنا يجمعني فيكي بالحلال. نفسي ييجي رمضان الجاي وانا اصحيكي عالسحور ببيتنا .. ونستنى اذان المغرب سوا .. وتقعدي جنبي بعد الافطار وتحكيلي عن يومك وانا اتطلع بعيونك واحمد الله انك حلالي.\nحبيبتي .. فيكي حنية ما بعرف الاقي مثلها بالدنيا .. بحس من كثر طيبة قلبك كأنك ملاك الرحمة بعيوني .. وكل ما اتذكرك بحمد ربنا انه رزقني بانسانه زيك. والله انك بعيني اجمل ما بالدنيا بكل تفاصيلك وكل حالاتك .. وانتي ملكة قلبي لانك انتي.\nيا رب احفظلي قلبها الحنون وضحكتها الحلوة .. وارزقها من السعادة والراحة اضعاف اللي بتتمناه .. واجمعنا ببيتنا الدافي بالحلال ونضل نحب بعض بكل يوم وكل سنة.\nكل رمضان وانتي حبي العظيم وملكة قلبي .. بحبك حب ما بعرف اوصفلك ياه ❤️\nمن قلبي الك ..',source,null,'welcome');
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
    {key:'quran',icon:'book',title:'نور القرآن',detail:'لحظة نور من كتاب الله',scene:'quran',targets:['#rn-quran-room']},
    {key:'adhkar',icon:'moon',title:'حصن قلبك',detail:'اذكار الصباح والمساء وغيرها',scene:'adhkar',targets:['#rn-adhkar-room']},
    {key:'prayers',icon:'arch',title:'موعد مع الطمأنينة',detail:'مواقيت الصلاة',scene:'prayer',targets:['.amman-prayer','#ammanPrayerTitle']},
    {key:'dua',icon:'arch',title:'مجلس الدعاء',detail:'دعوات طيبة من القلب',scene:'dua',targets:['#rn-dua-room']},
    {key:'tasbeeh',icon:'lantern',title:'سبحة من نور',detail:'ذِكر هادي وبراحتك',scene:'tasbeeh',targets:['#rn-tasbeeh-room']},
    {key:'stories',icon:'book',title:'مجلس قصص القرآن',detail:'حكايات وعبر من كتاب الله',scene:'stories',targets:['#rn-stories-room']},
    {key:'sahaba',icon:'book',title:'مجلس الصحابة',detail:'سير الصحابة والصحابيات',scene:'sahaba',targets:['#rn-sahaba-room']},
    {key:'planner',icon:'calendar',title:'مفكرة يومك',detail:'مساحتك الصغيرة بكل حب',scene:'planner',targets:['#rn-planner-room']},
    {key:'table',icon:'cup',title:'مائدة رمضان',detail:'افكار للافطار والسحور',scene:'table',targets:['#rn-table-room']},
    {key:'kindness',icon:'heart',title:'خير صغير',detail:'كلمة حلوة كل يوم',scene:'kindness',targets:['#rn-kindness-room']},
    {key:'feelings',icon:'heart',title:'نور لقلبك',detail:'قلبك الحلو غالي علي بكل حالاته',scene:'rose',targets:['#feelingsView','#messageView']},
    {key:'future',icon:'heart',title:'رسالة من المستقبل',detail:'حكايتنا الحلوة ببكرا يا ملكتي',scene:'future',targets:['#rn-future-status','#futureTile','#messageView']},
    {key:'location',icon:'heart',title:'اطمني علي',detail:'موقع عاصم وحالة هاتفه',scene:'compass',targets:['#rn-location-status','#locationViewer']},
    {key:'envelope',icon:'envelope',title:'رسالة عاصم الك',detail:'عشرين كلمة حب لملكة قلبي',scene:'wax',targets:['#rn-envelope-room']},
    {key:'lanterns',icon:'moon',title:'فوانيس الحب',detail:'هدية حب الك بكل يوم',scene:'lantern',targets:['#rn-lanterns']},
    {key:'wish',icon:'lantern',title:'فانوس امنيتك',detail:'امنية الك وحدك',scene:'wish',targets:['#rn-wish-room']}
  ];
  const HALL={key:'hall',title:'بهو قصرنا',detail:'كل باب اله حكاية .. اختاري اللي بتحبيه',scene:'courtyard',targets:['#rn-menu']};
  const roomByKey=k=>k===HALL.key?HALL:ROOM_DEFS.find(r=>r.key===k);
  const routeStamp=Date.now().toString(36)+Math.random().toString(36).slice(2);
  let routeHost=null,roomHeader=null,roomToolbar=null,routeObserver=null,routeKey=null,routeParent=null,homeFocus=null,portal=null,routeTimer=0,routeBackHandler=null,envelopeCleanup=null,envelopeLoading=null,worshipLoading=null,worshipCleanups=new Map(),futureObserver=null,futureLaunched=false,futureTimer=0,locationTimer=0;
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
    else{keep=Array.from(routeHost.querySelectorAll(':scope > .rn-palace,:scope > .rn-prayer-strip,:scope > .rn-preview-ribbon,:scope > .masthead,:scope > .account-entry,:scope > #visitSharingOffer,:scope > #visitSharingBadge,:scope > #shareVisit,:scope > #installDimaPanel'));}
    revealBranches(routeHost,new Set(keep.filter(Boolean)));document.documentElement.classList.toggle('rn-inside-room',!!routeKey);if(routeKey)document.documentElement.dataset.rnRoom=routeKey;else delete document.documentElement.dataset.rnRoom;
  }
  function roomHead(room){const h=make('header','rn-root rn-room-header');h.dataset.scene=room.scene;const copy=make('div','rn-room-heading');copy.append(make('small','','قصر ليالي رمضان'),make('h1','',room.title),make('p','',room.detail));h.append(copy);h.tabIndex=-1;return h;}
  function roomBar(room){const b=make('nav','rn-root rn-room-toolbar');b.setAttribute('aria-label','تنقل الغرفة');const back=make('button','rn-room-back',room.key==='hall'?'‹  ارجعي للرئيسية':routeParent==='hall'?'‹  ارجعي لابواب قصرنا':'‹  ارجعي للرئيسية');back.type='button';back.addEventListener('click',()=>exitRoom());b.append(back,make('span','',room.title));return b}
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
    envelopeLoading=new Promise((ok,fail)=>{const sc=make('script');sc.src=new URL('ramadan-envelope-v1.js?v=2',ROOT).href;sc.async=true;sc.onload=()=>window.RamadanEnvelope?.mount?ok(window.RamadanEnvelope):fail(Error('envelope unavailable'));sc.onerror=()=>{sc.remove();fail(Error('envelope unavailable'))};document.head.append(sc)}).catch(e=>{envelopeLoading=null;throw e});
    return envelopeLoading;
  }
  function showEnvelope(){const host=qs('#rn-envelope-room');if(!host||envelopeCleanup)return;if(host.querySelector('.rn-envelope-pending'))return;
    host.replaceChildren(make('p','rn-envelope-pending','لحظة .. بنجهزلك الظرف'));
    loadEnvelopeModule().then(api=>{if(!host.isConnected||!state)return;host.replaceChildren();envelopeCleanup=api.mount(host,{preview,start:state.start})||(()=>{});}).catch(()=>{if(!host.isConnected)return;host.replaceChildren(make('p','','ما فتح الظرف هسا .. جربي مرة ثانية.'));const b=make('button','rn-button','حاولي مرة ثانية');b.type='button';b.addEventListener('click',()=>showEnvelope());host.append(b)});
  }
  function loadWorshipModule(){
    if(window.RamadanWorship?.mount)return Promise.resolve(window.RamadanWorship);
    if(worshipLoading)return worshipLoading;
    if(!qs('link[data-rn-worship-css]')){const css=make('link');css.rel='stylesheet';css.href=new URL('ramadan-worship-v15.css',ROOT).href;css.dataset.rnWorshipCss='1';document.head.append(css);}
    worshipLoading=new Promise((ok,fail)=>{const sc=make('script');sc.src=new URL('ramadan-worship-v15.js',ROOT).href;sc.async=true;sc.onload=()=>window.RamadanWorship?.mount?ok(window.RamadanWorship):fail(Error('worship unavailable'));sc.onerror=()=>{sc.remove();fail(Error('worship unavailable'))};document.head.append(sc)}).catch(e=>{worshipLoading=null;throw e});
    return worshipLoading;
  }
  let studyLoading=null;
  function loadStudyModule(){
    if(window.RamadanTadarus?.mount)return Promise.resolve(window.RamadanTadarus);
    if(studyLoading)return studyLoading;
    if(!qs('link[data-rn-study-css]')){const css=make('link');css.rel='stylesheet';css.href=new URL('ramadan-tadarus-v15.css',ROOT).href;css.dataset.rnStudyCss='1';document.head.append(css);}
    studyLoading=new Promise((ok,fail)=>{const sc=make('script');sc.src=new URL('ramadan-tadarus-v15.js',ROOT).href;sc.async=true;sc.onload=()=>window.RamadanTadarus?.mount?ok(window.RamadanTadarus):fail(Error('study unavailable'));sc.onerror=()=>{sc.remove();fail(Error('study unavailable'))};document.head.append(sc)}).catch(e=>{studyLoading=null;throw e});
    return studyLoading;
  }
  function showWorship(kind){const host=qs('#rn-'+kind+'-room');if(!host||worshipCleanups.has(kind)||host.querySelector('.rn-worship-pending'))return;
    host.replaceChildren(make('p','rn-worship-pending','لحظة .. بنجهزلك المساحة'));
    Promise.all([loadWorshipModule(),kind==='quran'?loadStudyModule().catch(()=>null):Promise.resolve(null)]).then(([api,study])=>{if(!host.isConnected||!state)return;host.replaceChildren();worshipCleanups.set(kind,api.mount(host,{kind,preview,tadarus:!!study})||(()=>{}));}).catch(()=>{if(!host.isConnected)return;host.replaceChildren(make('p','','ما فتح القسم هسا .. جربي مرة ثانية.'));const b=make('button','rn-button','حاولي مرة ثانية');b.type='button';b.addEventListener('click',()=>showWorship(kind));host.append(b)});
  }
  function showRoom(key,{push=false,focus=true}={}){
    if(!routeHost)return;const room=roomByKey(key);if(!room||room.url)return;
    if(!roomNodes(room).length){modal('هاي الغرفة لسا بتجهز','ارجعي للقصر وجربي كمان شوي.',homeFocus);return;}
    if(routeKey&&routeKey!==key)resetReading();stopFuture();clearTimeout(locationTimer);
    const parent=key!=='hall'&&(push?routeKey==='hall':history.state?.rnRoom===key&&history.state?.rnParent==='hall')?'hall':null;
    routeKey=key;routeParent=parent;roomHeader?.remove();roomToolbar?.remove();roomHeader=roomHead(room);roomToolbar=roomBar(room);routeHost.prepend(roomToolbar,roomHeader);
    if(push&&typeof history!=='undefined'){try{history.pushState({...((history.state&&typeof history.state==='object')?history.state:{}),rnRoom:key,rnParent:routeParent,rnStamp:routeStamp},'',location.href)}catch(_){}}
    routeVisibility();
    if(key==='envelope')showEnvelope();if(key==='quran'||key==='adhkar')showWorship(key);if(key==='sahaba')sahabaMount?.();
    if(key==='future')startFuture();if(key==='location')showLocation();
    if(focus){try{window.scrollTo({top:0,behavior:'instant'});roomHeader.focus({preventScroll:true})}catch(_){}}
  }
  function showHome(restoreFocus=true){
    if(!routeHost)return;const target=routeKey==='hall'?qs('.rn-enter-palace'):homeFocus;stopFuture();clearTimeout(locationTimer);resetReading();routeKey=null;routeParent=null;roomHeader?.remove();roomHeader=null;roomToolbar?.remove();roomToolbar=null;routeVisibility();
    if(restoreFocus){try{if(target?.isConnected&&target.getClientRects().length)target.focus({preventScroll:true});else qs('.rn-enter-palace')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}catch(_){}}
  }
  function exitRoom(){
    if(typeof history!=='undefined'&&history.state?.rnRoom===routeKey&&history.state?.rnStamp===routeStamp){try{history.back();return}catch(_){}}
    const destination=routeParent==='hall'?'hall':null;
    if(typeof history!=='undefined'&&history.state?.rnRoom){try{const copy={...history.state};delete copy.rnRoom;delete copy.rnStamp;delete copy.rnParent;if(destination)copy.rnRoom=destination;history.replaceState(copy,'',location.href)}catch(_){}}
    if(destination)showRoom(destination,{focus:true});else showHome();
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
    if(envelopeCleanup){try{envelopeCleanup()}catch(_){}envelopeCleanup=null;}for(const f of worshipCleanups.values())try{f()}catch(_){}worshipCleanups.clear();roomHeader?.remove();roomHeader=null;roomToolbar?.remove();roomToolbar=null;clearRouteFlags();document.documentElement.classList.remove('rn-inside-room');delete document.documentElement.dataset.rnRoom;routeHost=null;routeKey=null;routeParent=null;homeFocus=null;
  }
  function animateDoor(room,source,complete){
    if(portal)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){complete();return;}
    const cover=make('div','rn-root rn-door-portal');cover.dataset.scene=room.scene;cover.setAttribute('aria-hidden','true');
    const stage=make('div','rn-portal-stage'),l=make('div','rn-door-leaf rn-door-left'),r=make('div','rn-door-leaf rn-door-right');
    const scene=room.scene==='courtyard'?'var(--rn-courtyard-url)':getComputedStyle(source).getPropertyValue('--scene').trim()||({future:'url("ramadan-tile-future.webp")',compass:'url("ramadan-tile-compass.webp")',lantern:'url("ramadan-tile-lantern.webp")'}[room.scene]||'');
    if(scene)stage.style.setProperty('--rn-portal-view',scene);
    const caption=make('span','rn-portal-caption',room.title||'اهلا بملكتنا');stage.append(caption,l,r);cover.append(stage);
    document.body.append(cover);portal=cover;homeFocus=source;
    const open=()=>cover.classList.add('rn-portal-open');requestAnimationFrame(()=>requestAnimationFrame(open));
    routeTimer=setTimeout(()=>{if(portal!==cover)return;complete();cover.classList.add('rn-portal-done');setTimeout(()=>{cover.remove();if(portal===cover)portal=null},190)},620);
  }
  function menuEntry(room){
    const link=!!room.url;const a=make(link?'a':'button','rn-door-card');a.dataset.scene=room.scene;a.dataset.room=room.key;if(link)a.href=pageURL(room.url);else a.type='button';
    const frame=make('span','rn-door-arch');frame.setAttribute('aria-hidden','true');const ornament=make('span','rn-door-ornament');ornament.setAttribute('aria-hidden','true');const crest=svg(room.icon);crest.className='rn-door-crest';
    const label=make('span','rn-door-label');label.append(make('strong','',room.title),make('small','',room.detail));a.append(frame,ornament,crest,label);
    a.addEventListener('click',e=>{if(link&&(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button===1))return;e.preventDefault();homeFocus=a;animateDoor(room,a,()=>{if(link)location.assign(a.href);else showRoom(room.key,{push:true})})});return a;
  }
  function menu(){
    const s=make('section','rn-root rn-section');s.id='rn-menu';
    const head=make('div','rn-section-heading rn-hall-title');head.append(make('h2','','ابواب قصرنا'),make('span','','اختاري عالمك'));s.append(head);
    const welcome=make('div','rn-hall-welcome');const lamp=decorativeFanous();lamp.classList.add('rn-hall-welcome-lamp');const copy=make('div');copy.append(make('strong','','نورتي القصر يا حبي العظيم'),make('p','','هون قصرك يا ملكة قلبي .. كل باب فيه اشي حلو الك .. بكل الحب والدفا اللي بتستاهليهم.'));welcome.append(lamp,copy);s.append(welcome);
    const groups=[
      ['نور وعبادة','☾','اوقات هادية لقلبك',['quran','adhkar','prayers','dua','tasbeeh','stories','sahaba']],
      ['يومك برمضان','✦','اشياء تخلي يومك اسهل',['planner','table','kindness']],
      ['من قلبي الك','♡','ذكريات وامنيات ورسائل',['feelings','envelope','lanterns','wish']]
    ];
    for(const [title,symbol,detail,keys] of groups){const block=make('section','rn-hall-group');block.dataset.group=keys[0];
      const h=make('header','rn-hall-group-title');h.append(make('span','rn-hall-medal',symbol));const label=make('div');label.append(make('h3','',title),make('small','',detail));h.append(label);block.append(h);
      const g=make('div','rn-menu');for(const key of keys)g.append(menuEntry(roomByKey(key)));block.append(g);s.append(block);}
    return s;
  }
  // Thirty distinct virtual keepsakes, paired with the existing daily love notes.
  const GIFTS=[
    ["ياسمينة اول رمضان","ريحة الياسمين بتشبه جمال التفاصيل اللي بحبها فيكي.","❀"],
    ["نجمة الطمأنينة","نجمة صغيرة لعيونك اللي بتنور الدنيا بعيني.","✦"],
    ["وردة لضحكتك","هاي وردة لضحكتك اللي بتسوى الدنيا عندي.","❀"],
    ["حضن من الكلام","حضن من قلبي لقلبك الحنون .. كل الحب الك.","♡"],
    ["مفتاح بيتنا الدافي","مفتاح لحلمنا الحلو .. بيت يجمعنا بالحلال.","◇"],
    ["شريط من الدهب","شريط ذهب لذكرياتك اللي الها قيمة ما بتنوصف.","✧"],
    ["بذرة ورد","وردة صغيرة لمحبتنا اللي بتكبر كل يوم.","❀"],
    ["فانوس السند","يا رب تضل الحنية والامان حواليكي يا روحي.","✦"],
    ["كاسة من مشروبك المفضل","مشروب من ايدي لحبيبتي .. يا رب نشربه سوا قريبا.","♡"],
    ["عهد من القلب","عهد حب واحترام لقلبك اللي بحبه بكل حالاته.","◇"],
    ["ورقة دعوة","دعوة خاصة الك .. الله يسعدك سعادة تليق بطيبتك.","✧"],
    ["نسمة ياسمين","نسمة ياسمين لروحك الحلوة وحنية قلبك.","❀"],
    ["ساعة هدوء","لحظة هدوء دافية لملكة قلبي.","✦"],
    ["ذكرى من بكرا","ذكرى من بكرا .. انا وانتي بنحكي عن اول رمضان النا.","♡"],
    ["جوهرة النص","جوهرة صغيرة لاغلى انسانة بعمري.","◇"],
    ["نور بعد العتمة","نور حلو بيلبق بعيونك يا حبي.","✧"],
    ["تاج صغير","تاج الك .. لانك بعيني ملكة بكل تفاصيلك.","❀"],
    ["مرآة الحنية","مرآة تعكس قديش قلبك حلو وحنون.","✦"],
    ["وردة الامنيات","يا رب امنيات هالقلب الجميل تتفتح مثل الورد.","♡"],
    ["باب للامل","باب لحكايتنا الحلوة وايامنا القادمة سوا.","◇"],
    ["لؤلؤة الليالي","لؤلؤة لروح بتشبه نور الليالي الهادية.","✧"],
    ["رسالة بلا عنوان","رسالة قصيرة لقلب له مكان كبير بقلبي.","❀"],
    ["بيت المودة","بيت محبة ومودة ورحمة .. نفسي نعيشه سوا.","✦"],
    ["عطر الوفاء","عطر للوفاء والحنية اللي بحبها فيكي.","♡"],
    ["دفتر لحظاتنا","كل صفحة بحكايتنا الها مكان غالي بقلبي.","◇"],
    ["نجمة نوم هادي","نجمة صغيرة لعيونك .. ونومة مليانة راحة.","✧"],
    ["صندوق الدعوات","صندوق فيه دعواتي الحلوة الك طول العمر.","❀"],
    ["فانوس الفرح","فانوس لفرحتنا اللي بتخيلها ببيتنا.","✦"],
    ["تذكار الليالي الحلوة","تذكار لدفا رمضان اللي حليتيه بوجودك.","♡"],
    ["آخر فانوس من القلب","كل فانوس بهالشهر الك .. يا رب يديم نورك بعمري.","◇"]
  ];
  function giftFor(d){const g=GIFTS[d-1];return d===state.length?['تذكار ختام رمضان',g[1],g[2]]:g}
  function giftReveal(d,source){
    if(!state||d<1||d>state.day||d>state.length)return;
    const [title,aside,symbol]=giftFor(d);
    modal(title,CONTENT[d-1],source,null,'gift');
    const body=qs('.rn-dialog-inner',dialog),art=qs('.rn-dialog-art',dialog);
    art.replaceChildren(make('span','rn-gift-emblem',symbol),make('small','','هدية يوم '+arabic(d)));
    const note=make('div','rn-gift-aside',aside);body.insertBefore(note,body.lastChild);
    const save=make('button','rn-button rn-save-gift','احفظي تذكار اليوم');save.type='button';body.insertBefore(save,body.lastChild);
    const status=make('small','rn-gift-status','');status.setAttribute('role','status');body.insertBefore(status,body.lastChild);
    save.addEventListener('click',async()=>{save.disabled=true;try{await downloadGift(d,title,CONTENT[d-1],aside,symbol);status.textContent='جهزت تذكارك .. شوفي التنزيلات.'}catch(_){status.textContent='ما قدرنا نحفظ الصورة .. جربي مرة ثانية.'}finally{save.disabled=false}});
  }
  async function downloadGift(d,title,message,aside,symbol){
    const canvas=make('canvas');canvas.width=1080;canvas.height=1480;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
    const pic=new Image();pic.src=new URL('ramadan-palace-1448.webp',ROOT).href;await new Promise((ok,fail)=>{pic.onload=ok;pic.onerror=fail;if(pic.complete&&pic.naturalWidth)ok()});
    const scale=Math.max(canvas.width/pic.width,canvas.height/pic.height),w=pic.width*scale,h=pic.height*scale;ctx.drawImage(pic,(1080-w)/2,(1480-h)/2,w,h);
    const bg=ctx.createLinearGradient(0,0,0,1480);bg.addColorStop(0,'#06182455');bg.addColorStop(.4,'#082826db');bg.addColorStop(1,'#401b2cfa');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1480);
    ctx.strokeStyle='#e7b66e';ctx.lineWidth=4;ctx.strokeRect(45,45,990,1390);ctx.lineWidth=1;ctx.strokeRect(62,62,956,1356);
    ctx.direction='rtl';ctx.textAlign='center';ctx.fillStyle='#f9df96';ctx.font='bold 82px Georgia, serif';ctx.fillText(symbol,540,240);
    ctx.font='bold 38px Arial,sans-serif';ctx.fillText('تذكار رمضان ١٤٤٨  •  اليوم '+arabic(d),540,339);
    ctx.font='bold 57px Arial,sans-serif';ctx.fillStyle='#ffefd2';ctx.fillText(title,540,440,900);
    ctx.strokeStyle='#e9c786';ctx.beginPath();ctx.moveTo(270,490);ctx.lineTo(810,490);ctx.stroke();
    function wrap(str,y,sz,color){ctx.fillStyle=color;ctx.font='bold '+sz+'px Arial,sans-serif';let line='';for(const word of str.split(/\s+/)){const trial=line?line+' '+word:word;if(ctx.measureText(trial).width>825&&line){ctx.fillText(line,540,y);y+=sz*1.65;line=word}else line=trial}if(line){ctx.fillText(line,540,y);y+=sz*1.65}return y}
    let y=wrap(message,590,43,'#fff5e4');ctx.strokeStyle='#d9af69';ctx.beginPath();ctx.moveTo(330,y+36);ctx.lineTo(750,y+36);ctx.stroke();wrap(aside,y+116,37,'#ffe4ae');
    ctx.fillStyle='#f4cf89';ctx.font='bold 38px Arial,sans-serif';ctx.fillText('من قلبي الك .. بكل حب',540,1370);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(Error('png')),'image/png'));const url=URL.createObjectURL(blob);const a=make('a');a.href=url;a.download='تذكار-رمضان-'+d+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function lanternGarden(){
    const s=make('section','rn-root rn-section');s.id='rn-lanterns';const h=make('div','rn-section-heading');h.append(make('h2','','حديقة الفوانيس والهدايا'),make('span','', 'اليوم '+arabic(state.day)));s.append(h);
    s.append(make('p','','كل يوم بينور فانوس وبتستناكي هدية صغيرة من قلبي .. افتحيها واحتفظي بتذكارك اذا بتحبي.'));
    const today=make('button','rn-today-gift');today.type='button';today.append(make('span','rn-gift-seal','✦'),make('span','rn-gift-today-copy','هدية اليوم'),make('strong','',giftFor(state.day)[0]),make('small','','افتحي تذكارك'));today.addEventListener('click',()=>qs('.rn-lantern[data-day="'+state.day+'"]',s)?.click());s.append(today);
    const progress=make('div','rn-progress'),label=make('span'),track=make('div','rn-track'),fill=make('span','rn-fill');track.append(fill);progress.append(label,track);s.append(progress);
    const grid=make('div','rn-lanterns');s.append(grid);
    const opened=openedSet();
    function update(){const count=[...opened].filter(x=>x<=state.day&&x<=state.length).length;label.textContent=arabic(count)+' من '+arabic(state.length)+' فانوس';fill.style.width=(count/state.length*100)+'%';track.setAttribute('role','progressbar');track.setAttribute('aria-valuenow',count);track.setAttribute('aria-valuemax',state.length);track.setAttribute('aria-label','الفوانيس المفتوحة')}
    for(let d=1;d<=state.length;d++){const b=make('button','rn-lantern'+(d<=state.day?' unlocked':'')+(opened.has(d)?' opened':''));b.type='button';b.dataset.day=String(d);b.disabled=d>state.day;b.setAttribute('aria-label','فانوس اليوم '+arabic(d)+(b.disabled?'، لم يحن موعده':''));b.append(svg('lantern'),make('span','',arabic(d)));b.addEventListener('click',()=>{if(d>state.day)return;opened.add(d);saveOpened(opened);b.classList.add('opened');update();giftReveal(d,b)});grid.append(b)}update();
    s.append(make('p','rn-note','اختياري وبراحتك .. الفوانيس للبهجة والراحة، مش تحدي عبادة ولا متابعة.'));return s;
  }
  const PHASES={dawn:['الفجر','ramadan-courtyard-dawn-v7.webp'],day:['النهار','ramadan-courtyard-day-v7.webp'],dusk:['الغروب','ramadan-courtyard-dusk-v7.webp'],night:['ليل رمضان','ramadan-palace-1448.webp']};
  let lightOverride=null,pictureToken=0;
  function periodAt(now){const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Amman',hour:'2-digit',hourCycle:'h23'}).format(new Date(now)));return hour>=5&&hour<7?'dawn':hour>=7&&hour<16?'day':hour>=16&&hour<19?'dusk':'night'}
  function updateAmbience(){
    if(!state)return;
    const now=Date.now(),phase=preview&&lightOverride?lightOverride:periodAt(now),root=document.documentElement,src=new URL(PHASES[phase][1],ROOT).href;
    root.dataset.rnLight=phase;root.style.setProperty('--rn-courtyard-url','url("'+src+'")');
    const clock=qs('.rn-court-clock');if(clock)clock.textContent=PHASES[phase][0]+' • '+(preview&&lightOverride?'معاينة الاضاءة':new Intl.DateTimeFormat('ar-JO',{timeZone:'Asia/Amman',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(now))+' بتوقيت الاردن');
    const img=qs('.rn-court-photo');if(img&&img.dataset.requested!==src){img.dataset.requested=src;const n=++pictureToken,preload=new Image();preload.onload=()=>{if(n!==pictureToken||!img.isConnected)return;img.src=src;img.classList.remove('rn-photo-in');void img.offsetWidth;img.classList.add('rn-photo-in')};preload.onerror=()=>{if(n===pictureToken&&img.isConnected)delete img.dataset.requested};preload.src=src}
    if(preview)for(const b of document.querySelectorAll('.rn-phase-choice'))b.setAttribute('aria-pressed',String((b.dataset.phase||null)===lightOverride));
  }
  function palace(){
    const s=make('section','rn-root rn-palace rn-cinematic-palace');const pic=make('img','rn-court-photo');pic.src=new URL('ramadan-palace-1448.webp',ROOT).href;pic.alt='';pic.setAttribute('aria-hidden','true');s.append(pic);
    const glow=make('div','rn-court-glow');glow.setAttribute('aria-hidden','true');s.append(glow);
    const time=make('div','rn-court-clock');s.append(time);
    const lights=make('div','rn-court-lamps');lights.setAttribute('aria-hidden','true');for(let i=0;i<2;i++){const l=decorativeFanous();l.classList.add('rn-court-lamp-'+i);lights.append(l)}s.append(lights);
    const body=make('div','rn-palace-content');body.append(make('span','rn-seal','☾'),make('p','rn-eyebrow','رمضان ١٤٤٨ هـ  •  اليوم '+arabic(state.day)),make('h1','','قصر ليالي رمضان'),make('p','','يا حبي العظيم .. نورتي قصرك. هون كل شي معمول عشان قلبك الحلو .. انتي ملكتي واحلى نعمة بعمري.'));
    const actions=make('div','rn-palace-actions');const a=make('button','rn-button rn-enter-palace','ادخلي قصرك');a.type='button';a.addEventListener('click',()=>{if(!qs('#rn-menu'))return;homeFocus=a;animateDoor({scene:'courtyard',title:'نورتي قصرك يا حبي العظيم'},a,()=>showRoom(HALL.key,{push:true}))});actions.append(a);
    const loc=make('button','rn-button secondary rn-quick-location','اطمني علي');loc.type='button';loc.addEventListener('click',()=>{const room=roomByKey('location');homeFocus=loc;animateDoor(room,loc,()=>showRoom('location',{push:true}))});actions.append(loc);
    const future=make('button','rn-button secondary rn-quick-future','رسائل المستقبل');future.type='button';future.addEventListener('click',()=>{const room=roomByKey('future');homeFocus=future;animateDoor(room,future,()=>showRoom('future',{push:true}))});actions.append(future);
    const gift=make('button','rn-button secondary rn-quick-gift','هدية اليوم ✦');gift.type='button';gift.addEventListener('click',()=>{const room=roomByKey('lanterns');homeFocus=gift;animateDoor(room,gift,()=>{showRoom('lanterns',{push:true});qs('.rn-today-gift')?.focus({preventScroll:true})})});actions.append(gift);
    if(state.day===1){const g=make('button','rn-button secondary rn-first-greeting','رسالة اول رمضان');g.type='button';g.addEventListener('click',()=>opening(g));actions.append(g)}body.append(actions);s.append(body);
    if(preview){const controls=make('div','rn-phase-controls');controls.setAttribute('aria-label','معاينة الاضاءة لعاصم');controls.append(make('small','','جرب اجواء القصر'));for(const [key,label] of [['','تلقائي'],['dawn','فجر'],['day','نهار'],['dusk','غروب'],['night','ليل']]){const b=make('button','rn-phase-choice',label);b.type='button';b.dataset.phase=key;b.addEventListener('click',()=>{lightOverride=key||null;updateAmbience()});controls.append(b)}s.append(controls)}
    return s;
  }
  function prayerStrip(){const source=qs('#ammanPrayerGrid');if(!source)return null;const card=make('div','rn-root rn-prayer-strip');card.setAttribute('aria-label','وقت الفجر والافطار في عمان');for(const [period,label,prayer] of [['suhoor','الفجر · انتهاء السحور','Fajr'],['iftar','المغرب · الافطار','Maghrib']]){const cell=make('div');cell.dataset.period=period;const value=make('strong','','—');value.dataset.prayer=prayer;cell.append(make('p','',label),value);card.append(cell)}card.append(make('small','',preview?'معاينة: مواقيت اليوم الحالي في عمان، مش توقعات اول رمضان':'من مواقيت الصلاة الموجودة بالموقع · توقيت الأردن'));const sync=()=>{for(const el of card.querySelectorAll('strong[data-prayer]')){const from=source.querySelector('[data-prayer="'+el.dataset.prayer+'"] time');el.textContent=from?.textContent?.trim()||'—'}};sync();prayerObserver=new MutationObserver(sync);prayerObserver.observe(source,{childList:true,characterData:true,subtree:true});return card}
  function seasonalPrayer(){const target=qs('.amman-prayer');if(!target)return;const note=make('p','rn-root rn-note','🌙 اوقات الافطار والسحور حسب مواقيت عمّان المعروضة هون .. اتبعي الاذان المحلي اذا كان مختلف.');target.append(note);roots.push(note)}
  function decorativeFanous(){const l=make('span','rn-live-fanous rn-real-fanous');l.setAttribute('aria-hidden','true');const i=make('img');i.alt='';i.src=new URL('ramadan-real-fanous-v7.webp',ROOT).href;l.append(i);return l}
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
   ['قبول رمضان','يا رب تقبل منا الخير في رمضان، وارزقنا رحمتك وسكينتك، واعنا على ذكرك وشكرك وحسن عبادتك.'],
   ['دعاء لبكرا','يا رب اجعل القادم من ايامنا اجمل مما نتمنى، وارزقنا رضاك ثم راحة البال والفرح.']
  ];
  function tasbeehRoom(){
    const s=make('section','rn-root rn-section rn-tasbeeh-room');s.id='rn-tasbeeh-room';
    const header=make('div','rn-section-heading');header.append(make('h2','','لحظة ذكر'),make('span','','ذكر وطمأنينة'));s.append(header,make('p','','هاي سبحة صغيرة الك يا حبي .. للذكر براحتك وبالطريقة اللي بتحبيها. ما بنحفظ ولا بنشارك عدك مع حدا.'));
    const list=['سبحان الله','الحمد لله','الله أكبر','لا إله إلا الله','أستغفر الله'];const select=make('div','rn-dhikr-choices');const button=make('button','rn-bead-press');button.type='button';const count=make('strong','',arabic(0));count.setAttribute('aria-live','polite');const word=make('b','',list[0]);const beads=make('span','rn-tasbeeh-ring');beads.setAttribute('aria-hidden','true');for(let i=0;i<33;i++){const bead=make('i','rn-wood-bead');const rad=2*Math.PI*i/33-Math.PI/2;bead.style.left=(50+43*Math.cos(rad))+'%';bead.style.top=(50+43*Math.sin(rad))+'%';if(i%11===0)bead.classList.add('rn-bead-marker');beads.append(bead)}button.append(beads,word,count,make('small','','اضغطي على السبحة'));let current=0,n=0;
    const setCount=value=>{count.textContent=arabic(value);beads.style.transform='rotate('+value*360/33+'deg)';};
    for(let i=0;i<list.length;i++){const q=make('button','rn-dua-button',list[i]);q.type='button';q.setAttribute('aria-pressed',String(i===0));q.addEventListener('click',()=>{current=i;n=0;word.textContent=list[i];setCount(n);for(const el of select.children)el.setAttribute('aria-pressed',String(el===q))});select.append(q)}
    button.addEventListener('click',()=>{n++;setCount(n);button.classList.remove('rn-bead-pulse');void button.offsetWidth;button.classList.add('rn-bead-pulse')});const reset=make('button','rn-button secondary','تصفير العداد');reset.type='button';reset.addEventListener('click',()=>{n=0;setCount(0)});s.append(select,button,reset);return s;
  }
  const KINDNESS=[
    "يا حبي العظيم .. الله يجعل اول ايام رمضان نور وراحة لقلبك الحلو.",
    "في حنية فيكي بتخلي كل اللي حواليكي يحسوا بالدفا .. والله قلبك واحد من اجمل الاشياء بالدنيا.",
    "اللهم في هالشهر الكريم احفظلي قلبها واشرح صدرها وارزقها من الخير اكثر مما بتتمنى.",
    "بحب بساطة اللحظات الحلوة برمضان .. وبتصير احلى بكثير لما اتخيلها معك.",
    "يا حبيبة قلبي .. الله يكتبلك من سكينة هالشهر نصيب يسعدك طول العمر.",
    "يا حبي العظيم .. بحمد الله على طيبة قلبك ورقتك .. انتي بعيني اجمل نعمة.",
    "يا رب خلي ليالي رمضان على قلبك خفيفة ودافية .. مثل ضو فانوس بليلة هادية.",
    "الله يجعل كل دعوة حلوة بقلبك بداية لفرحة جديدة بحياتك.",
    "بتمنى تكون ايامك مليانة ضحكات صغيرة .. من النوع اللي بيخلي اليوم كله احلى.",
    "الخير اللي بشوفه بقلبك بخليني كل يوم احبك اكثر .. الله يبارك بروحك الحلوة.",
    "يا روحي .. الله يحفظلك اهلك واحبابك ويجمعكم دايما على المحبة والفرح.",
    "اجمل اشي باللمة برمضان هو الدفا والمحبة .. ويا رب تضل هالنعمة حواليكي.",
    "يا حبي العظيم .. بتمنى كل ليلة تخلص وانتي مرتاحة وبالك رايق وقلبك مطمن.",
    "كل ما اشوف ضو الفوانيس بتمنى يكون بطريقك ضو حلو وامل ما بينطفي.",
    "الله يرزقك ايام فيها رزق طيب .. وصحة وستر وضحكة من القلب.",
    "من كل الخير اللي بتمنّاه بهالدنيا .. بتمنى الك نصيب كبير من السعادة.",
    "يا رب يجيكي الفرح من اماكن ما بتتوقعيها .. وتكون بشاير هالشهر من نصيبك.",
    "يا رب الدنيا ترد لقلبها كل الحنية اللي فيه .. وتفرحها فرحة بتليق بعيونها.",
    "اللهم اكتب لها راحة القلب وطمأنينة الروح وجمال الايام.",
    "يا حبي .. حتى التفاصيل البسيطة مثل ضو القمر وصوت المطر بتذكرني فيكي.",
    "الله يجعل بيتكم مليان بركة .. وقلوبكم مليانة ود .. وايامكم كلها خير.",
    "بتمنى تكون الذكريات اللي بنعملها برمضان من احلى الاشياء اللي بنتذكرها بعد سنين.",
    "يا روحي .. في كل ليلة من هالشهر بدعيلك بالفرح اللي ما بفارق عيونك.",
    "يا رب تفرح عيونك بكل اشي حلو بتتمنيه .. وتلاقي الخير بكل خطوة بحياتك.",
    "حنيتك يا روحي من النوع اللي بينحفظ بالذاكرة .. الله يديمها ويديمك بعمري.",
    "الله يخلي المحبة بيننا دافية .. ويكتب النا اجمل الايام بالحلال.",
    "يا حبي العظيم .. انتي من احلى اسباب ابتسامتي .. والله يديم الفرح بقلبك.",
    "يا رب تكون الليالي المباركة باب خير ورحمة الك ولكل حدا بتحبيه.",
    "قرب العيد .. وبتمنى يترك هالشهر بقلبك احلى الذكريات وراحة ما الها نهاية.",
    "الله يتقبل منا ومنك .. ويعيد علينا رمضان واحنا مجتمعين ببيتنا الدافي وبقلوب كلها حب."
  ];
  function kindnessRoom(){const s=make('section','rn-root rn-section rn-kindness-room');s.id='rn-kindness-room';const h=make('div','rn-section-heading');h.append(make('h2','','خير صغير لقلبك'),make('span','','رسالة اليوم'));s.append(h,make('p','','من قلبي لقلبك .. كلمة صغيرة ودعوة حلوة بكل يوم من رمضان.'));const card=make('div','rn-kindness-note',KINDNESS[(state.day-1)%KINDNESS.length]);s.append(card,make('p','rn-note','الله يسعد قلبك يا حبي العظيم.'));return s}
  const usefulMemory=new Map();
  function dailyKey(room){return 'ramadan1448-private-'+room+'-'+state.start+'-'+state.day}
  function dailyRead(key,fallback){if(usefulMemory.has(key))return usefulMemory.get(key);if(!preview)try{const raw=localStorage.getItem(key);if(raw!==null){const val=JSON.parse(raw);usefulMemory.set(key,val);return val}}catch(_){}return fallback}
  function dailyWrite(key,val){usefulMemory.set(key,val);if(preview)return true;try{localStorage.setItem(key,JSON.stringify(val));return true}catch(_){return false}}
  function usefulSection(id,title,subtitle){const s=make('section','rn-root rn-section rn-useful-room');s.id=id;const h=make('div','rn-section-heading');h.append(make('h2','',title),make('span','','اليوم '+arabic(state.day)));s.append(h,make('p','rn-useful-intro',subtitle));return s}
  function plannerRoom(){
    const s=usefulSection('rn-planner-room','مفكرة يومك','هاي مساحة الك يا حبي العظيم .. افكار حلوة لوقتك حسب ما بتحبي .. وممكن تضيفي اشي بخاطرك او تتركيها زي ما هي.');
    const defaults=[['سحور','سحور على ذوقك'],['الصباح','لحظة هدوء الك'],['بعد الظهر','وقت لاشي بتحبيه'],['قبل المغرب','افطار دافي'],['المساء','لمة حلوة او راحة']];
    const key=dailyKey('planner'),seed=defaults.map(([time,text],i)=>({id:'default-'+i,time,text,done:false}));let items=dailyRead(key,seed);
    if(!Array.isArray(items)||items.length>20||items.some(x=>!x||typeof x.text!=='string'||typeof x.id!=='string'))items=seed;
    const list=make('div','rn-plan-list');s.append(list);
    const footer=make('div','rn-plan-add'),input=make('input','');input.type='text';input.maxLength=120;input.placeholder='اضيفي شغلة بدك تعمليها ..';input.setAttribute('aria-label','مهمة جديدة لمفكرتك');
    const add=make('button','rn-button','اضافة');add.type='button';footer.append(input,add);s.append(footer);
    const status=make('p','rn-useful-status','خطة اليوم محفوظة بهالمتصفح فقط .. ما بتنرسل لحدا.');status.setAttribute('role','status');s.append(status);
    const reset=make('button','rn-button secondary rn-plan-reset','ابدئي من جديد');reset.type='button';s.append(reset);
    function commit(){const ok=dailyWrite(key,items);status.textContent=ok?'انحفظت خطتك بهالمتصفح فقط.':'خطتك موجودة بهالجلسة .. المتصفح ما سمح بالحفظ الدائم.';render()}
    function render(){list.replaceChildren();for(const item of items){const row=make('div','rn-plan-row');row.classList.toggle('rn-plan-done',!!item.done);const check=make('input');check.type='checkbox';check.checked=!!item.done;check.setAttribute('aria-label',item.text);check.addEventListener('change',()=>{item.done=check.checked;commit()});
      const text=make('div','rn-plan-text');text.append(make('small','',item.time||'وقتك الخاص'),make('strong','',item.text));const remove=make('button','rn-plan-delete','×');remove.type='button';remove.setAttribute('aria-label','احذفي '+item.text);remove.addEventListener('click',()=>{items=items.filter(x=>x.id!==item.id);commit()});row.append(check,text,remove);list.append(row)}if(!items.length)list.append(make('p','rn-note','ضيفي اللي بناسب يومك .. ما في اشي اجباري.'));add.disabled=items.length>=20;}
    const append=()=>{const value=input.value.trim();if(!value||items.length>=20)return;items.push({id:'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2),time:'وقتك الخاص',text:value,done:false});input.value='';commit()};
    add.addEventListener('click',append);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();append()}});
    let armed=false;reset.addEventListener('click',()=>{if(!armed){armed=true;reset.textContent='تأكيد مسح خطة اليوم';setTimeout(()=>{armed=false;reset.textContent='ابدئي من جديد'},5000);return;}armed=false;reset.textContent='ابدئي من جديد';items=defaults.map(([time,text],i)=>({id:'default-'+i,time,text,done:false}));commit()});
    render();return s;
  }
  const IFTARS=[
    ['شوربة عدس وفريكة بالدجاج','عدس، جزر، بصل، فريكة، دجاج، سلطة'],
    ['مقلوبة باذنجان وسلطة لبن','باذنجان، رز، دجاج، لبن، خيار'],
    ['فتة حمص مع صينية خضار','حمص، خبز، لبن، طحينية، بطاطا، خضار'],
    ['مسخن رول وشوربة خضار','خبز، دجاج، سماق، بصل، خضار للشوربة'],
    ['كفتة بالطحينية وفتوش','لحم مفروم، طحينية، بطاطا، بندورة، خيار، خبز'],
    ['مجدرة وسلطة خضراء','عدس، رز، بصل، بندورة، خيار، لبن'],
    ['صينية دجاج بالبطاطا والليمون','دجاج، بطاطا، ليمون، ثوم، خضار'],
    ['معكرونة بالخضار وشوربة','معكرونة، بندورة، فليفلة، كوسا، بصل'],
    ['فاصوليا بيضا ورز','فاصوليا، بندورة، رز، بصل، خيار'],
    ['يخنة بامية ورز','بامية، بندورة، ثوم، رز، لحم حسب الرغبة'],
    ['صينية سمك مع رز وسلطة','سمك، رز، ليمون، بقدونس، خضار'],
    ['شاورما بيتية وفتوش','دجاج، خبز، لبن، مخلل، خضار'],
    ['ورق عنب وكوسا محشي','ورق عنب، كوسا، رز، بندورة، ليمون'],
    ['رشوف وعدس حسب طريقتكم','عدس، جريشة او رز، لبن، بصل']
  ];
  const SUHOORS=[
    ['لبنة وزيت زيتون وخيار','لبنة، زيت زيتون، خيار، خبز'],
    ['بيض وجبنة وبندورة','بيض، جبنة، بندورة، خبز'],
    ['شوفان مع لبن وفاكهة','شوفان، لبن، فاكهة'],
    ['فول بالليمون وخضار','فول، ليمون، زيت زيتون، خضار'],
    ['حمص مع خبز وخيار','حمص، خبز، خيار، طحينية'],
    ['ساندويش جبنة وخضار','خبز، جبنة، خيار، خس'],
    ['لبن وموز وساندويش لبنة','لبن، موز، لبنة، خبز'],
    ['بطاطا مسلوقة وبيض','بطاطا، بيض، بقدونس، خبز'],
    ['مهلبية وساندويش صغير','حليب، نشا، خبز، جبنة'],
    ['فتة لبن خفيفة حسب رغبتك','لبن، خبز، حمص، زيت زيتون'],
    ['شوفان بحليب وتمر','شوفان، حليب، تمر'],
    ['مناقيش زعتر بيتية وخضار','عجين او خبز، زعتر، زيت، خضار']
  ];
  function tableRoom(){
    const s=usefulSection('rn-table-room','مائدة رمضان','هاي مائدة افكار الك يا روحي .. يمكن تلاقي فيها اشي بتحبيه للسحور او الافطار .. على ذوقك وبكل راحة.');
    const key=dailyKey('table');let offset=Number(dailyRead(key,0));if(!Number.isInteger(offset)||offset<0||offset>167)offset=0;
    const cards=make('div','rn-meal-cards'),iftar=make('article','rn-meal-card'),suhoor=make('article','rn-meal-card');cards.append(iftar,suhoor);s.append(cards);
    const actions=make('div','rn-meal-actions'),change=make('button','rn-button','غيري الاقتراح'),show=make('button','rn-button secondary','قائمة المشتريات');change.type=show.type='button';show.setAttribute('aria-expanded','false');actions.append(change,show);s.append(actions);
    const panel=make('div','rn-shopping-panel');panel.hidden=true;const area=make('textarea');area.readOnly=true;area.rows=5;area.setAttribute('aria-label','قائمة مشترياتك');const copy=make('button','rn-button','انسخي القائمة');copy.type='button';const status=make('small','rn-useful-status','');status.setAttribute('role','status');panel.append(make('h3','','مشتريات سفرتك'),area,copy,status);s.append(panel,make('p','rn-note','الاقتراحات اختياريّة .. والكمية والانواع حسب اللي بناسبك وحسب الموجود بالبيت.'));
    function render(){const i=IFTARS[(state.day-1+offset)%IFTARS.length],u=SUHOORS[((state.day-1)*3+Math.floor((state.day-1)/IFTARS.length)+offset)%SUHOORS.length];
      iftar.replaceChildren(make('span','rn-meal-tag','سفرة الافطار'),make('h3','',i[0]),make('p','',i[1]));suhoor.replaceChildren(make('span','rn-meal-tag','سفرة السحور'),make('h3','',u[0]),make('p','',u[1]));area.value='الافطار: '+i[1]+'\nالسحور: '+u[1];status.textContent='';}
    change.addEventListener('click',()=>{offset=(offset+1)%168;dailyWrite(key,offset);render()});
    show.addEventListener('click',()=>{panel.hidden=!panel.hidden;show.setAttribute('aria-expanded',String(!panel.hidden))});
    copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(area.value);status.textContent='اننسخت القائمة.'}catch(_){area.focus();area.select();status.textContent='حددي النص وانسخيه يدويا اذا ما سمح المتصفح.'}});
    render();return s;
  }
  // The explanations below are short summaries and suggested reflections, not Quran quotations.
  // Exact verses are read without alteration from the already deployed Tanzil Uthmani 1.1 files.
  const STORIES=[
    [2,31,31,1,'آدم .. قيمة العلم','الله علّم آدم الاسماء كلها وعرضها على الملائكة.','نتأمل نعمة العلم، ونضل نتعلم بتواضع.'],
    [11,37,37,2,'نوح .. العمل مع التوكل','الله امر نوحا ان يصنع الفلك بوحيه.','الرجاء بالله ما بمنع اننا ناخذ بالاسباب.'],
    [12,92,92,2,'يوسف .. العفو بعد الاذى','يوسف عفا عن اخوته ودعا لهم بالمغفرة.','العفو اختيار جميل لما يكون الانسان قادر ومستعد، مش اجبار على تحمل الاذى.'],
    [28,24,24,3,'موسى .. الخير والدعاء','موسى سقى للمرأتين، ثم توجه للظل ودعا ربه.','ممكن نعمل الخير ونسأل ربنا العون بنفس الوقت.'],
    [21,87,88,3,'يونس .. دعاء في الظلمات','ذو النون، يونس، نادى ربه في الظلمات، فاستجاب الله له ونجاه من الغم.','حتى باللحظات الصعبة بنقدر نرجع للدعاء ونطلب الفرج.'],
    [21,68,69,3,'ابراهيم .. بردا وسلاما','قوم ابراهيم ارادوا حرقه، فامر الله النار ان تكون بردا وسلاما عليه.','نتأمل في قدرة الله ونسأله السلامة.'],
    [3,37,37,1,'مريم .. الرزق من الله','زكريا وجد عند مريم رزقا، فأخبرته انه من عند الله.','نشكر ربنا على النعم الصغيرة والكبيرة.'],
    [21,83,84,3,'ايوب .. الصبر والدعاء','ايوب نادى ربه لما مسّه الضر، فاستجاب الله له وكشف عنه الضر.','الصبر ما يعني نكتم وجعنا؛ من حقنا ندعي ونطلب العون.'],
    [27,18,19,3,'سليمان .. شكر النعمة','سليمان سمع قول النملة فتبسم ودعا ربه ان يعينه على شكر نعمته والعمل الصالح.','نتذكر الشكر والرحمة حتى مع اصغر المخلوقات.'],
    [21,89,90,3,'زكريا .. حسن الرجاء','زكريا دعا ربه، فاستجاب الله له ووهب له يحيى.','ندعو الله ونرجو الخير من غير استعجال.'],
    [18,10,10,3,'اصحاب الكهف .. دعوة للرشد','الفتية اووا الى الكهف ودعوا ربهم بالرحمة والرشد.','نسأل الله الهدى وحسن الاختيار وقت الحيرة.'],
    [28,7,7,3,'ام موسى .. الطمأنينة','الله اوحى لام موسى ووعدها ان يرد اليها طفلها ويجعله من المرسلين.','نتأمل رحمة الله ونسأله ان يحفظ احبابنا.']
  ];
  const CHAPTERS={2:'البقرة',3:'آل عمران',11:'هود',12:'يوسف',18:'الكهف',21:'الأنبياء',27:'النمل',28:'القصص'};
  const storyCache=new Map();
  // Sourced reading room: no account, tracking, or remote data transfer.
  let sahabaDataPromise=null,sahabaMount=null;
  const normalizeName=value=>String(value||'').normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ى]/g,'ي').replace(/ة/g,'ه').toLowerCase().trim();
  function loadSahaba(){if(!sahabaDataPromise)sahabaDataPromise=fetch(new URL('sahaba-biographies-v16.json',ROOT),{credentials:'omit',cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('reading room unavailable');return r.json()}).then(d=>{if(d?.version!==1||!Array.isArray(d.people)||!d.people.length)throw Error('invalid biographical catalogue');return d.people.filter(x=>x&&typeof x.name==='string'&&typeof x.id==='string'&&['male','female'].includes(x.gender)&&Array.isArray(x.paragraphs)&&x.paragraphs.length>=2&&Array.isArray(x.sources)&&x.sources.length)}).catch(e=>{sahabaDataPromise=null;throw e});return sahabaDataPromise}
  function sahabaRoom(){
    const s=make('section','rn-root rn-section rn-useful-room rn-sahaba-room');s.id='rn-sahaba-room';
    const intro=make('div','rn-sahaba-intro');intro.append(make('span','rn-eyebrow','سير من نور'),make('h2','','مجلس الصحابة واهل البيت'),make('p','','يا حبي العظيم .. اخترتلك ثلاثين كتاب تحكي حكايات الصحابة واهل بيت الرسول ﷺ .. ابداي باللي بخاطرك واقرئي على مهلك.'));s.append(intro);
    const loading=make('p','rn-useful-status','بنجهزلك المكتبة ..');loading.setAttribute('role','status');const retry=make('button','rn-button secondary','جربي مرة ثانية');retry.type='button';retry.hidden=true;s.append(loading,retry);
    const library=make('div','rn-sahaba-library');library.hidden=true;
    const search=make('input','rn-sahaba-search');search.type='search';search.placeholder='ابحثي عن اسم صحابي او صحابية ..';search.setAttribute('aria-label','بحث في اسماء الصحابة والصحابيات');search.maxLength=80;
    const scopes=make('div','rn-sahaba-filters rn-sahaba-scopes');scopes.setAttribute('aria-label','اقسام المكتبة');
    const filters=make('div','rn-sahaba-filters');filters.setAttribute('aria-label','تصفية الاسماء');let scope='featured',gender='all',people=[],active=null,lastButton=null;
    const scopeButtons=[['featured','٣٠ كتاب مختار'],['family','اهل البيت'],['all','كل الكتب']].map(([key,label])=>{const b=make('button','rn-sahaba-filter',label);b.type='button';b.dataset.scope=key;b.setAttribute('aria-pressed',String(key===scope));b.addEventListener('click',()=>{scope=key;gender='all';search.value='';scopeButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.scope===scope)));filterButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.gender===gender)));renderList()});scopes.append(b);return b});
    const filterButtons=[['all','الكل'],['male','الرجال'],['female','النساء']].map(([key,label])=>{const b=make('button','rn-sahaba-filter',label);b.type='button';b.dataset.gender=key;b.setAttribute('aria-pressed',String(key==='all'));b.addEventListener('click',()=>{gender=key;filterButtons.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.gender===gender)));renderList()});filters.append(b);return b});
    const count=make('p','rn-sahaba-count');count.setAttribute('role','status');const list=make('div','rn-sahaba-list');
    const note=make('p','rn-note rn-sahaba-scope','سير اصلية مكتوبة في ضوء المصادر التاريخية، وليست نص كتاب نجوم في فلك النبوة. تفاصيل بعض الاعمار والاحداث غير ثابتة، ومحمد بن الحنفية تابعي من اهل البيت وليس صحابيا.');
    library.append(search,scopes,filters,count,list,note);s.append(library);
    const article=make('article','rn-sahaba-article');article.hidden=true;s.append(article);
    const scoped=()=>scope==='all'?people:scope==='family'?people.filter(x=>x.family===true):people.filter(x=>Number.isInteger(x.featuredRank)&&x.featuredRank>=1&&x.featuredRank<=30).sort((a,b)=>a.featuredRank-b.featuredRank);
    const allVisible=()=>scoped().filter(x=>(gender==='all'||x.gender===gender)&&normalizeName(x.name+' '+(x.subtitle||'')).includes(normalizeName(search.value)));
    function scrollTo(e){try{e.scrollIntoView({block:'start',behavior:'instant'});e.focus({preventScroll:true})}catch(_){}}
    let readerCleanup=null,bookSound=true,audioContext=null,soundSource=null;
    function showList(){readerCleanup?.();readerCleanup=null;active=null;article.hidden=true;article.replaceChildren();intro.hidden=false;library.hidden=false;if(lastButton?.isConnected)scrollTo(lastButton);else scrollTo(search)}
    const positions=new Map(),bookmarks=new Map(),BOOKMARK_KEY='ramadan1448-sahaba-bookmarks-v1';
    // Bookmarks are device-local; Asem's preview never reads or writes the real marks.
    if(!preview)try{const saved=JSON.parse(localStorage.getItem(BOOKMARK_KEY)||'{}');for(const [id,pos] of Object.entries(saved).slice(0,80)){if(typeof id==='string'&&id.length<=80&&pos&&['chapter','paragraph','offset'].every(k=>Number.isInteger(pos[k])&&pos[k]>=0&&pos[k]<=100000))bookmarks.set(id,{chapter:pos.chapter,paragraph:pos.paragraph,offset:pos.offset})}}catch(_){}
    function storeBookmark(id,pos){if(pos)bookmarks.set(id,pos);else bookmarks.delete(id);if(preview)return true;try{localStorage.setItem(BOOKMARK_KEY,JSON.stringify(Object.fromEntries(bookmarks)));return true}catch(_){return false}}
    // Original, non-musical paper-turn rustle. Generated only from an explicit page gesture.
    function rustle(trusted){if(!bookSound||!trusted)return;try{
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      audioContext=audioContext||new Audio();const ac=audioContext;if(ac.state==='suspended')ac.resume().catch(()=>{});
      const duration=.54,rate=ac.sampleRate,noise=ac.createBuffer(1,Math.ceil(rate*duration),rate),out=noise.getChannelData(0);
      let state=0,last=0;for(let i=0;i<out.length;i++){
        const t=i/rate,r=Math.random()*2-1;state=.74*state+.26*r;last=.94*last+.06*r;
        const env=Math.pow(Math.sin(Math.PI*Math.min(1,t/duration)),1.25);
        const flex=.56+.22*Math.sin(t*48)+.15*Math.sin(t*117+1);
        const flick=Math.exp(-Math.pow((t-.18)/.018,2))*.35+Math.exp(-Math.pow((t-.39)/.013,2))*.29+Math.exp(-Math.pow((t-.48)/.009,2))*.25;
        out[i]=((state-last)*env*flex+r*flick)*.38;
      }
      const source=ac.createBufferSource(),high=ac.createBiquadFilter(),low=ac.createBiquadFilter(),gain=ac.createGain();
      source.buffer=noise;high.type='highpass';high.frequency.value=240;low.type='lowpass';low.frequency.setValueAtTime(5200,ac.currentTime);low.frequency.exponentialRampToValueAtTime(2250,ac.currentTime+duration);gain.gain.value=.43;
      source.connect(high).connect(low).connect(gain).connect(ac.destination);if(soundSource){try{soundSource.stop()}catch(_){}}soundSource=source;source.onended=()=>{try{source.disconnect();high.disconnect();low.disconnect();gain.disconnect()}catch(_){}if(soundSource===source)soundSource=null};source.start();
    }catch(_){}}
    function showPerson(x,source){readerCleanup?.();readerCleanup=null;lastButton=source||[...list.querySelectorAll('button[data-sahaba-id]')].find(b=>b.dataset.sahabaId===x.id)||lastButton;active=x.id;intro.hidden=true;library.hidden=true;article.hidden=false;article.replaceChildren();
      const book=make('div','rn-sahaba-book rn-physical-book');article.append(book);article.tabIndex=-1;
      const titleBar=make('div','rn-book-bar');const back=make('button','rn-button secondary rn-sahaba-return','‹ اغلقي الكتاب');back.type='button';back.addEventListener('click',showList);
      const sound=make('button','rn-book-sound');sound.type='button';function updateSound(){sound.textContent=bookSound?'♪ الصوت':'الصوت مكتوم';sound.setAttribute('aria-pressed',String(bookSound));sound.setAttribute('aria-label',bookSound?'كتم صوت قلب الصفحة':'تشغيل صوت قلب الصفحة')}updateSound();sound.addEventListener('click',()=>{bookSound=!bookSound;updateSound()});
      const pageLabel=make('span','rn-book-bar-title','مكتبة الصحابة');titleBar.append(back,pageLabel,sound);book.append(titleBar);
      const chapters=x.paragraphs.filter(p=>p&&typeof p.text==='string'&&p.text.trim());const paragraphs=chapters.map(ch=>ch.text.split(/\n\s*\n/).filter(Boolean).map(text=>text.match(/\S+\s*/g)||[text]));
      let pages=[],page=-1,turn=0,animating=false,timer=0,resizeTimer=0,observer=null,lastSize='',closed=false;
      const stage=make('div','rn-book-stage');stage.tabIndex=0;stage.setAttribute('aria-label','صفحات الكتاب، اسحبي لليمين للصفحة التالية ولليسار للسابقة');
      const leaf=make('div','rn-book-leaf');stage.append(leaf);const ribbon=make('button','rn-bookmark-ribbon');ribbon.type='button';ribbon.hidden=true;ribbon.setAttribute('aria-label','ضعي علامة القراءة هنا');ribbon.setAttribute('aria-pressed','false');ribbon.append(make('span','','✧'));stage.append(ribbon);book.append(stage);
      const bookmarkStatus=make('p','rn-bookmark-status');bookmarkStatus.setAttribute('role','status');bookmarkStatus.hidden=true;book.append(bookmarkStatus);
      const tools=make('div','rn-book-tools');tools.hidden=true;book.append(tools);
      const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function sourceList(refs,caption){const d=make('details','rn-sahaba-sources');d.append(make('summary','',caption));const ul=make('ul');for(const ref of refs){if(!ref||typeof ref.label!=='string')continue;const li=make('li');let u;try{u=new URL(ref.url);if(u.protocol!=='https:')u=null}catch(_){}if(u){const a=make('a','',ref.label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';li.append(a)}else li.textContent=ref.label;ul.append(li)}d.append(ul);return d}
      function makePaper(model,number,total){
        const body=make('div','rn-sahaba-paper rn-book-paper');const header=make('div','rn-book-running-head');header.append(make('span','',x.name),make('span','',arabic(number)+' / '+arabic(total)));body.append(header);
        const part=chapters[model.chapter],sec=make('section','rn-sahaba-chapter rn-book-chapter rn-book-reading-body');sec.dataset.chapterIndex=String(model.chapter);sec.dataset.partIndex=String(model.part);if(model.part>0)sec.classList.add('rn-book-continuation');
        const heading=make('h3','',part.heading||('الفصل '+arabic(model.chapter+1)));heading.tabIndex=-1;sec.append(make('div','rn-book-chapter-number','الفصل '+arabic(model.chapter+1)+(model.part?' · تابع':'')),heading);
        for(const piece of model.pieces){const p=make('p','',piece.text);p.dataset.paragraph=String(piece.paragraph);p.dataset.start=String(piece.start);p.dataset.end=String(piece.end);if(piece.start)p.classList.add('rn-book-continued-paragraph');sec.append(p)}
        body.append(sec);
        const footer=make('div','rn-book-footer');footer.append(make('span','','—'),make('span','',arabic(number)),make('span','','—'));body.append(footer);return body;
      }
      const size=()=>Math.round(stage.getBoundingClientRect().width)+'x'+Math.round(stage.getBoundingClientRect().height);
      function paginate(){
        const result=[];const probe=make('div','rn-book-measure');probe.setAttribute('aria-hidden','true');stage.append(probe);
        const fits=(model)=>{probe.replaceChildren(makePaper(model,999,999));const content=probe.querySelector('.rn-book-reading-body');return content.clientHeight>0&&content.scrollHeight<=content.clientHeight+1};
        for(let c=0;c<chapters.length;c++){
          const pars=paragraphs[c];let i=0,offset=0,part=0;
          while(i<pars.length){const model={chapter:c,part:part++,pieces:[]};const add=(n)=>({paragraph:i,start:offset,end:offset+n,text:pars[i].slice(offset,offset+n).join('')});
            while(i<pars.length){const remaining=pars[i].length-offset,whole=add(remaining);
              if(fits({...model,pieces:[...model.pieces,whole]})){model.pieces.push(whole);i++;offset=0;continue}
              let low=0,high=remaining;while(low<high){const mid=Math.ceil((low+high)/2);if(fits({...model,pieces:[...model.pieces,add(mid)]}))low=mid;else high=mid-1}
              if(low===0&&model.pieces.length)break;if(low===0)low=1;const piece=add(low);model.pieces.push(piece);offset+=low;if(offset===pars[i].length){i++;offset=0}break;
            }
            result.push(model);
          }
        }
        probe.remove();pages=result;lastSize=size();
      }
      function normalizePosition(saved){if(!saved||!pages.length)return 0;let n=pages.findIndex(m=>m.chapter===saved.chapter&&m.pieces.some(p=>p.paragraph===saved.paragraph&&p.start<=saved.offset&&saved.offset<p.end));if(n<0)n=pages.findIndex(m=>m.chapter===saved.chapter);return Math.max(0,n)}
      function position(){if(page<0)return null;const m=pages[page],p=m.pieces[0];return {chapter:m.chapter,paragraph:p.paragraph,offset:p.start}}
      function record(){const p=position();if(p)positions.set(x.id,p)}
      function updateBookmark(message){const saved=bookmarks.get(x.id),marked=!!saved&&page>=0&&normalizePosition(saved)===page;ribbon.hidden=page<0;ribbon.classList.toggle('rn-bookmark-marked',marked);ribbon.setAttribute('aria-pressed',String(marked));ribbon.setAttribute('aria-label',marked?'ازالة علامة القراءة المحفوظة':'احفظي هذه الصفحة بعلامة القراءة');ribbon.firstElementChild.textContent=marked?'✓':'✧';bookmarkStatus.hidden=page<0&&!saved;bookmarkStatus.textContent=message||(saved?'علامتك محفوظة عند صفحة '+arabic(normalizePosition(saved)+1)+' · اضغطي الشريط لتحفظي مكانك':'اضغطي الشريط لتحفظي مكانك في الكتاب');}
      ribbon.addEventListener('click',()=>{if(animating||page<0)return;const saved=bookmarks.get(x.id),marked=!!saved&&normalizePosition(saved)===page;const ok=storeBookmark(x.id,marked?null:position());updateBookmark(!ok?'تعذر حفظ العلامة في المتصفح .. ستبقى في هذه الجلسة فقط':marked?'ازلنا علامة القراءة':preview?'حفظنا علامتك في المعاينة فقط':'حفظنا علامتك على هذا الجهاز ♡')});
      function cleanClone(node){const copy=node.cloneNode(true);copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));copy.querySelectorAll('a,button,input,summary,[tabindex]').forEach(e=>{e.setAttribute('tabindex','-1');if(e.tagName==='BUTTON')e.disabled=true});copy.setAttribute('aria-hidden','true');copy.inert=true;return copy}
      function stopAnimation(){clearTimeout(timer);stage.querySelector('.rn-book-turn-sheet')?.remove();stage.classList.remove('rn-book-turning');animating=false}
      function physicalTurn(oldNode,newNode,direction,gesture,trusted=false){stopAnimation();if(gesture)rustle(trusted);if(!oldNode||!newNode||reduced()||!gesture)return;
        const sheet=make('div','rn-book-turn-sheet '+(direction>0?'rn-book-turning-next':'rn-book-turning-back'));sheet.setAttribute('aria-hidden','true');sheet.inert=true;
        const front=make('div','rn-book-sheet-face rn-book-sheet-front'),backPage=make('div','rn-book-sheet-face rn-book-sheet-back'),curl=make('div','rn-book-sheet-curl');
        if(direction>0){front.append(cleanClone(oldNode));backPage.append(make('div','rn-book-sheet-grain'));}else{front.append(cleanClone(newNode));backPage.append(make('div','rn-book-sheet-grain'))}
        sheet.append(front,backPage,curl);stage.append(sheet);stage.classList.add('rn-book-turning');animating=true;const current=turn;
        function done(){if(current===turn)stopAnimation()}sheet.addEventListener('animationend',e=>{if(e.target===sheet)done()},{once:true});timer=setTimeout(done,800);
      }
      function reveal(){const rect=stage.getBoundingClientRect();if(rect.top<95||rect.top>window.innerHeight*.45)try{window.scrollTo({top:Math.max(0,window.scrollY+rect.top-90),behavior:'instant'})}catch(_){}}
      function renderTools(){
        tools.hidden=false;tools.replaceChildren();const p=pages[page],chapter=chapters[p.chapter],progress=make('progress','rn-book-progress');progress.max=pages.length;progress.value=page+1;progress.setAttribute('aria-label','تقدم قراءة الكتاب');
        const nav=make('div','rn-sahaba-read-nav rn-book-nav');const next=make('button','rn-button rn-book-next',page===pages.length-1?'اغلقي الكتاب ✓':'التالية ←'),prev=make('button','rn-button secondary rn-book-prev',page===0?'الغلاف →':'السابقة →');next.type=prev.type='button';next.setAttribute('aria-label',page===pages.length-1?'اغلقي الكتاب':'الصفحة التالية');prev.setAttribute('aria-label',page===0?'الغلاف':'الصفحة السابقة');next.addEventListener('click',e=>advance(1,e.isTrusted));prev.addEventListener('click',e=>advance(-1,e.isTrusted));nav.append(prev,next);tools.append(nav,progress);
        const toc=make('details','rn-sahaba-sources rn-book-toc');toc.append(make('summary','','فهرس الفصول'));const items=make('ol','rn-book-chapter-list');chapters.forEach((ch,i)=>{const li=make('li'),btn=make('button','rn-book-chapter-link',ch.heading||('الفصل '+arabic(i+1)));btn.type='button';if(i===p.chapter)btn.setAttribute('aria-current','page');btn.addEventListener('click',e=>{if(animating)return;const to=pages.findIndex(m=>m.chapter===i);if(to!==page)draw(to,to>page?1:-1,true,e.isTrusted)});li.append(btn);items.append(li)});toc.append(items);tools.append(toc);
        const chosen=Array.isArray(chapter.refs)?chapter.refs.map(n=>x.sources[n]).filter(Boolean):[];if(chosen.length)tools.append(sourceList(chosen,'مصادر هذا الفصل'));else tools.append(sourceList(x.sources,'مصادر السيرة'));if(page===pages.length-1&&chosen.length)tools.append(sourceList(x.sources,'جميع مصادر الكتاب'));
      }
      function renderCover(gesture=false,trusted=false){const old=leaf.firstElementChild;page=-1;turn++;pageLabel.textContent='مكتبة الصحابة';leaf.replaceChildren();leaf.className='rn-book-leaf';tools.hidden=true;stage.classList.add('rn-book-closed');const cap=make('div','rn-sahaba-cover rn-book-cover');cap.append(make('span','rn-book-cover-series','سير من نور'),make('h2','',x.name),make('p','',x.subtitle||'من اصحاب رسول الله ﷺ'),make('span','rn-book-volume',arabic(chapters.length)+' فصل · '+(x.edition==='expanded'||chapters.length>=6?'سيرة موسعة':'سيرة موجزة')),make('span','rn-book-ornament','— ❖ —'));
        const open=make('button','rn-button rn-book-open','افتحي الكتاب');open.type='button';open.addEventListener('click',e=>{if(!pages.length)paginate();draw(0,1,true,e.isTrusted)});cap.append(open);if(bookmarks.has(x.id)||positions.has(x.id)){const marked=bookmarks.has(x.id),resume=make('button','rn-button secondary rn-book-resume',marked?'ارجعي لعلامة القراءة':'كملي القراءة');resume.type='button';resume.addEventListener('click',e=>{if(!pages.length)paginate();draw(normalizePosition(bookmarks.get(x.id)||positions.get(x.id)),1,true,e.isTrusted)});cap.append(resume)}leaf.append(cap);ribbon.hidden=true;bookmarkStatus.hidden=!bookmarks.has(x.id);bookmarkStatus.textContent=bookmarks.has(x.id)?'فيه علامة قراءة محفوظة في هذا الكتاب ♡':'';if(gesture)physicalTurn(old,cap,-1,true,trusted);scrollTo(back);
      }
      function draw(index,direction=1,gesture=false,trusted=false){if(closed||index<0||index>=pages.length)return;const old=leaf.firstElementChild;page=index;turn++;record();stage.classList.remove('rn-book-closed');leaf.className='rn-book-leaf';const model=pages[page],body=makePaper(model,page+1,pages.length);leaf.replaceChildren(body);pageLabel.textContent='صفحة '+arabic(page+1)+' من '+arabic(pages.length);renderTools();updateBookmark();physicalTurn(old,body,direction,gesture,trusted);
        const announcer=make('span','rn-book-sr-only','صفحة '+arabic(page+1)+' من '+arabic(pages.length)+'، الفصل '+arabic(model.chapter+1));announcer.setAttribute('role','status');book.querySelector('.rn-book-sr-only')?.remove();book.append(announcer);
        if(gesture){try{body.querySelector('h3')?.focus({preventScroll:true})}catch(_){}reveal()}
      }
      function advance(dir,trusted=false){if(animating||page<0)return;if(dir>0&&page===pages.length-1){rustle(trusted);showList();return}if(dir<0&&page===0){renderCover(true,trusted);return}draw(page+dir,dir,true,trusted)}
      let touch=null;stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.target.closest('button,a,details,summary,input'))return;touch={id:e.pointerId,x:e.clientX,y:e.clientY}});stage.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35)advance(dx>0?1:-1,e.isTrusted)});stage.addEventListener('pointercancel',()=>touch=null);
      stage.addEventListener('keydown',e=>{if(e.target.closest('button,a,summary,input'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1,e.isTrusted)}});
      function repaginate(force=false){if(closed||!stage.isConnected)return;const now=size();if(!force&&now===lastSize)return;if(page<0){pages=[];lastSize=now;return}const saved=positions.get(x.id);stopAnimation();paginate();draw(normalizePosition(saved),1,false)}
      if(window.ResizeObserver){observer=new ResizeObserver(()=>{if(!stage.isConnected){observer.disconnect();return}clearTimeout(resizeTimer);resizeTimer=setTimeout(repaginate,120)});observer.observe(stage)}
      const fontReady=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>repaginate(true),120)};document.fonts?.addEventListener?.('loadingdone',fontReady);readerCleanup=()=>{closed=true;stopAnimation();clearTimeout(resizeTimer);observer?.disconnect();document.fonts?.removeEventListener?.('loadingdone',fontReady)};
      renderCover();
    }
    function renderList(){const found=allVisible();count.textContent=arabic(found.length)+' كتاب من '+arabic(scoped().length)+(scope==='featured'?' · المختارات':scope==='family'?' · اهل البيت':' · المكتبة الكاملة');list.replaceChildren();if(!found.length){list.append(make('p','rn-note','ما لقينا اسم مطابق .. جربي اسم ثاني.'));return}for(const x of found){const b=make('button','rn-sahaba-name');b.type='button';b.dataset.sahabaId=x.id;const med=make('span','rn-sahaba-monogram',normalizeName(x.name).charAt(0)||'✦');med.setAttribute('aria-hidden','true');const text=make('span','rn-sahaba-name-copy');text.append(make('strong','',x.name),make('small','',(x.subtitle||x.category||(x.gender==='female'?'صحابية جليلة':'صحابي جليل'))+' · '+arabic(x.paragraphs.length)+' فصل'));b.append(med,text,make('span','rn-sahaba-chevron','‹'));b.addEventListener('click',()=>showPerson(x,b));list.append(b)}}
    search.addEventListener('input',renderList);
    let started=false;const begin=async()=>{if(started)return;started=true;retry.hidden=true;loading.hidden=false;loading.textContent='بنجهزلك المكتبة ..';try{people=(await loadSahaba()).slice().sort((a,b)=>a.name.localeCompare(b.name,'ar'));if(!people.length)throw Error('empty');if(!s.isConnected)return;loading.hidden=true;library.hidden=false;renderList()}catch(_){if(!s.isConnected)return;started=false;loading.textContent='تعذر فتح المكتبة حاليا .. جربي كمان مرة.';retry.hidden=false}};
    retry.addEventListener('click',begin);sahabaMount=begin;return s;
  }

  function storiesRoom(){
    const s=usefulSection('rn-stories-room','مجلس قصص القرآن','لحظة حلوة نتعلم فيها مع بعض من كتاب الله .. الموجز والتأمل من صياغتنا، والنص القرآني من المصحف كما هو.');
    let index=(state.day-1)%STORIES.length,token=0;
    const nav=make('div','rn-story-nav'),prev=make('button','rn-button secondary','السابق'),next=make('button','rn-button secondary','التالي'),progress=make('span','rn-story-progress');prev.type=next.type='button';nav.append(prev,progress,next);s.append(nav);
    const card=make('article','rn-story-card'),title=make('h3'),summary=make('p','rn-story-summary'),reflection=make('div','rn-story-reflection'),ref=make('div','rn-story-ref');card.append(title,summary,reflection,ref);s.append(card);
    const read=make('button','rn-button','اقرئي الايات');read.type='button';read.setAttribute('aria-expanded','false');s.append(read);
    const verses=make('div','rn-story-verses');verses.hidden=true;s.append(verses);
    const credit=make('p','rn-note','النص القرآني: Tanzil Quran Text (Uthmani 1.1) · '),link=make('a','','Tanzil');link.href='https://tanzil.net/';link.target='_blank';link.rel='noopener noreferrer';credit.append(link);s.append(credit);
    function render(){token++;const [n,a,b,f,t,desc,thought]=STORIES[index];title.textContent=t;summary.textContent=desc;reflection.replaceChildren(make('strong','','تأمل صغير'),make('p','',thought));ref.textContent='سورة '+CHAPTERS[n]+' · الآية '+arabic(a)+(a===b?'':'–'+arabic(b));progress.textContent=arabic(index+1)+' من '+arabic(STORIES.length);verses.hidden=true;verses.replaceChildren();read.textContent='اقرئي الايات';read.setAttribute('aria-expanded','false');}
    function move(d){index=(index+d+STORIES.length)%STORIES.length;render()}
    prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
    read.addEventListener('click',async()=>{if(!verses.hidden){token++;verses.hidden=true;read.setAttribute('aria-expanded','false');read.textContent='اقرئي الايات';return;}
      const req=++token,[n,a,b,f]=STORIES[index];verses.hidden=false;read.setAttribute('aria-expanded','true');read.textContent='اغلقي الايات';verses.replaceChildren(make('p','rn-note','لحظة بنفتح الايات ..'));
      try{let data=storyCache.get(f);if(!data){const res=await fetch(new URL('ramadan-quran-v1-'+f+'.json',ROOT),{credentials:'omit'});if(!res.ok)throw Error('quran');data=await res.json();if(data.source!=='Tanzil Project'||data.version!=='Uthmani 1.1'||!Array.isArray(data.surahs))throw Error('source');storyCache.set(f,data)}
        if(!s.isConnected||req!==token)return;const chapter=data.surahs.find(x=>x.number===n);if(!chapter||!Array.isArray(chapter.verses)||chapter.verses.length<b||chapter.verses.slice(a-1,b).some(v=>typeof v!=='string'||!v.trim()))throw Error('verse');
        verses.replaceChildren();for(let q=a;q<=b;q++){const line=make('p','rn-story-ayah',chapter.verses[q-1]);const number=make('span','rn-story-number',' ﴿'+arabic(q)+'﴾');line.append(number);verses.append(line);}
      }catch(_){if(req!==token)return;verses.replaceChildren(make('p','rn-note','تعذر فتح النص هسا .. اغلقي الايات واضغطي مرة ثانية.'));}
    });render();return s;
  }
  function prayerCorner(){const s=make('section','rn-root rn-section rn-prayer-corner');s.id='rn-dua-room';const h=make('div','rn-section-heading');h.append(make('h2','','مجلس الدعاء'),make('span','','لحظة هدوء لقلبك'));s.append(h,make('p','','اختاري دعوة حلوة من قلبك قبل الافطار او بأي وقت بتحبيه .. هاي دعوات بصياغة عامة، مش نصوص منسوبة للسنة.'));const list=make('div','rn-dua-grid');for(const [title,dua] of PRAYERS){const b=make('button','rn-dua-button',title);b.type='button';b.addEventListener('click',()=>modal(title,dua,b));list.append(b)}s.append(list);return s}
  function wishCorner(){const s=make('section','rn-root rn-section rn-wish-corner');s.id='rn-wish-room';const h=make('div','rn-section-heading');h.append(make('h2','','فانوس امنيتك'),make('span','','خصوصيتك محفوظة'));s.append(h,make('p','','اكتبي امنية بتتمنيها بهالشهر واحفظيها بورقة من نور على تلفونك. ما بتنرسل ولا بتنرفع للموقع.'));const b=make('button','rn-button','اكتبي امنيتك');b.type='button';b.addEventListener('click',()=>wish(b));s.append(b);return s}
  function wish(source){modal('امنيتي في رمضان','اكتبيها لنفسك .. الله يكتبلك فيها الخير ❤️',source,null,'wish');const body=qs('.rn-dialog-inner',dialog), textarea=make('textarea','rn-wish-input');textarea.maxLength=400;textarea.rows=5;textarea.placeholder='يا رب ..';textarea.setAttribute('aria-label','امنيتك الخاصة');const save=make('button','rn-button','احفظي الورقة صورة');save.type='button';save.disabled=true;const msg=make('small','rn-note','');msg.setAttribute('role','status');body.insertBefore(textarea,body.lastChild);body.insertBefore(save,body.lastChild);body.insertBefore(msg,body.lastChild);
    textarea.addEventListener('input',()=>{save.disabled=!textarea.value.trim()});save.addEventListener('click',async()=>{if(!textarea.value.trim())return;save.disabled=true;try{await saveWishPNG(textarea.value.trim());msg.textContent='جهزت صورتك .. شوفي التنزيلات على تلفونك.'}catch(_){msg.textContent='ما قدرنا نحفظها من هالمتصفح .. جربي مرة ثانية.'}finally{save.disabled=!textarea.value.trim()}});
  }
  async function saveWishPNG(value){const c=make('canvas');c.width=1080;c.height=1430;const g=c.getContext('2d');if(!g)throw Error('canvas');const pic=new Image();pic.src=new URL('ramadan-palace-1448.webp',ROOT).href;await new Promise((ok,fail)=>{pic.onload=ok;pic.onerror=fail;if(pic.complete&&pic.naturalWidth)ok()});g.drawImage(pic,0,0,c.width,c.height);const grad=g.createLinearGradient(0,80,0,c.height);grad.addColorStop(0,'rgba(6,28,31,.25)');grad.addColorStop(1,'rgba(6,28,31,.95)');g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#e7bd78';g.lineWidth=4;g.strokeRect(40,40,1000,1350);g.fillStyle='#ffe2ae';g.textAlign='center';g.direction='rtl';g.font='bold 72px Georgia, serif';g.fillText('امنيتي في رمضان',540,300);g.fillStyle='#fff4d9';g.font='bold 44px Arial, sans-serif';const lines=[];for(const paragraph of value.split(/\n/)){let line='';for(const word of paragraph.split(/\s+/)){const fresh=line?line+' '+word:word;if(g.measureText(fresh).width>850&&line){lines.push(line);line=word}else line=fresh}lines.push(line)}const size=Math.min(60,Math.floor(720/Math.max(1,lines.length)));g.font=''+Math.min(44,size-7)+'px Arial, sans-serif';for(let i=0;i<lines.length;i++)g.fillText(lines[i],540,485+i*size,850);g.font='38px Georgia, serif';g.fillStyle='#f4ce8e';g.fillText('يا رب اكتب لي الخير',540,1320);const blob=await new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('png')),'image/png'));const url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='امنيتي-في-رمضان.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  // The Ramadan presentation softens selected older notes only in the seasonal view.
  // The live authored messages and Quran text remain unchanged in storage.
  const SOFTENED_NOTES={
  "b19b7d2d": "يا حبي العظيم .. ذكر الله طمأنينة للقلوب .. الله ينزل على قلبك سكينة تليق بطيبتك. انا بحبك بكل حالاتك ودايما بتمنى اشوفك بخير.",
  "02520c75": "يا روحي .. ربنا ارحم فينا من كل شي .. وانا بتمنى تكون حياتك مليانة راحة. وجودك عندي نعمة وقلبك غالي علي بكل تفاصيله.",
  "f3b06832": "الصلاة والدعاء فيهم سكينة حلوة للقلب يا حبيبتي .. الله يشرح صدرك ويرزقك الطمأنينة. يا رب كل لحظة بحياتك تكون محاطة برحمته.",
  "52ddce4f": "رحمة ربنا اوسع من كل زعل يا حبي .. وبشوف فيكي قلب كله رحمة وحنية. يا رب تكون الدنيا بنفس اللطف اللي بيلبق فيكي.",
  "f5d852ce": "ربنا بعلم اللي بقلوبنا حتى قبل ما نحكيه .. يا رب يرزق قلبك الحلو من الطمأنينة والفرح اضعاف اللي بتتمناه .. انا دايما بدعيلك.",
  "c33b35fb": "يا عيوني .. ما في كلمة بالدنيا بتغير قيمة قلبك عندي .. الله يجعل ايامك كلها هادية ويرزقك راحة بال تليق فيكي.",
  "1c749308": "يا حبي العظيم .. ربنا بيده كل الامور وانا بدعي يكتبلك من كل قدر احلى ما فيه .. انتي غالية علي بكل لحظة من حياتك.",
  "fb47cef8": "يا روحي .. الله يرزقك صبر وسكينة من عنده .. بحبك انتي بكل حالاتك، وبفتخر بقلبك الحنون مثل ما هو.",
  "f4872d11": "ربنا رحيم بعباده وبيحب اليسر الهم .. وانتي يا حبيبتي قلبك كله رحمة .. يا رب تلاقي من الدنيا دفا وحنان بقدر قلبك الجميل.",
  "39fc13b2": "يا حبي العظيم .. يا رب ينور طريقك ويكتبلك الخير بكل خطوة .. انتي بقلبي غالية وانا بحترم كل تفصيلة فيكي.",
  "3343519d": "ذكر ربنا نور وطمأنينة .. يا رب يملأ قلبك الحلو بالسكينة .. انتي حبيبتي ومكانك بقلبي ثابت بكل حالاتك.",
  "36f5782c": "رحمة ربنا واسعة وبابه دايما مفتوح .. يا رب يكتبلك مستقبل مليان خير وطمأنينة يا روحي .. انا بحبك بكل حكايتك.",
  "d38cce29": "يا رب يهيئ لحبيبة قلبي من امرها رشدا ويكتب الها الاحسن .. انتي غالية وانا معك بمحبة وهدوء.",
  "23fc37a3": "حسبنا الله ونعم الوكيل .. يا رب يحفظلي هالقلب الطيب من كل خوف ويرزقه الامان والفرح .. انتي اغلى اشي عندي.",
  "01a4a8f4": "يا حبي العظيم .. الله ينور طريقك ويبارك بكل خطوة .. انا فخور فيكي وبقلبك الحلو وبحبك من غير اي شروط.",
  "b0c2a8e6": "آية الكرسي بتذكرنا بعظمة ربنا وحفظه .. يا رب يحفظك يا حبيبتي ويخلي لياليكي مليانة سكينة ونوم هادي.",
  "497a7e08": "ربنا بيرزق كل المخلوقات من فضله .. يا رب يرزقك فرحة وراحة بال وخير اكثر مما بتتخيلي .. انتي بتستاهلي كل خير يا روحي.",
  "ad0ddc00": "اليوم جهزتلك مشروبك المفضل وحطيته جنبك عند الشباك .. كنتي بتحكيلي عن يومنا وانا بسرح بتفاصيل صوتك .. يا حبي العظيم البيت اللي كنت اتخيله زمان صار موجود في ضحكتك وانتي قاعدة فيه.",
  "ae87d87f": "الحمد لله على كل فرحة بتوصلك يا حبي .. يا رب يديم الضحكة بعيونك .. كل خبر حلو منك بيفرحني من قلبي.",
  "5577608d": "الشكر والفرح من احلى الاشياء بالحياة .. والحمد لله على قلبك اللي بشوف فيه الحنية والخير يا ملكتي.",
  "45d970f9": "يا حبي العظيم .. الحمد لله على كل اشي حلو بيمر بيومك .. بحب اسمع حكيك وضحكتك لما تشاركيني لحظاتك اللي بتحبيها.",
  "3df97a12": "الحمد لله على النعم الصغيرة والكبيرة .. وانتي من اجمل النعم اللي بحمد ربنا عليها يا ملكة قلبي.",
  "fef8d55c": "يا حبي العظيم .. نفسي كل مشروب بتحبيه او اكلة زاكية بنشاركها سوا تذكرنا انه ابسط لحظاتنا نعمة من الله .. الحمد لله على الحلال."
};
  let seasonalNoteObserver=null,seasonalNoteNode=null,seasonalNoteOriginal=null,seasonalNoteRendered=null;
  function noteKey(value){let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
  function applySeasonalNote(){const n=seasonalNoteNode;if(!n)return;const raw=n.textContent||'';if(raw===seasonalNoteRendered)return;const revised=SOFTENED_NOTES[noteKey(raw.trim())];seasonalNoteOriginal=null;seasonalNoteRendered=null;if(revised){seasonalNoteOriginal=raw;seasonalNoteRendered=revised;n.textContent=revised}}
  function startSeasonalNotes(){seasonalNoteNode=qs('#personalMessage');if(!seasonalNoteNode)return;applySeasonalNote();seasonalNoteObserver=new MutationObserver(applySeasonalNote);seasonalNoteObserver.observe(seasonalNoteNode,{childList:true,characterData:true,subtree:true})}
  function restoreSeasonalNotes(){seasonalNoteObserver?.disconnect();seasonalNoteObserver=null;if(seasonalNoteNode&&seasonalNoteOriginal!==null&&seasonalNoteNode.textContent===seasonalNoteRendered)seasonalNoteNode.textContent=seasonalNoteOriginal;seasonalNoteNode=null;seasonalNoteOriginal=null;seasonalNoteRendered=null}
  let ramadanOfferHome=null;
  function placeRamadanOffer(hero){const offer=qs('#visitSharingOffer');if(!offer||!hero?.isConnected||!offer.parentNode)return;ramadanOfferHome={node:offer,parent:offer.parentNode,next:offer.nextSibling};hero.after(offer)}
  function restoreRamadanOffer(){const p=ramadanOfferHome;ramadanOfferHome=null;if(p?.node?.isConnected&&p.parent?.isConnected)p.parent.insertBefore(p.node,p.next?.parentNode===p.parent?p.next:null)}
  function clean(){restoreRamadanOffer();sahabaMount=null;restoreSeasonalNotes();clearWelcome();pictureToken++;delete document.documentElement.dataset.rnLight;document.documentElement.style.removeProperty('--rn-courtyard-url');teardownRoutes();if(dialog?.open)dialog.close();roots.forEach(x=>x.remove());roots=[];dialog=null;document.documentElement.classList.remove('ramadan-season');style?.remove();style=null;previewObserver?.disconnect();previewObserver=null;prayerObserver?.disconnect();prayerObserver=null;legacyStyleObserver?.disconnect();legacyStyleObserver=null;if(sparkHandler)document.removeEventListener('pointerup',sparkHandler);sparkHandler=null;lastDay=-1}
  async function paint(next){if(!next){if(lastDay!==-1)clean();state=null;return;}if(lastDay===next.day&&state?.length===next.length&&state?.start===next.start){updateAmbience();requestWelcome();return;}if(lastDay!==-1)clean();state=next;lastDay=next.day;
    style=qs('link[data-rn-preloaded]')||make('link');style.rel='stylesheet';style.href=new URL('ramadan-1448.css?v=16',ROOT).href;if(!style.isConnected)document.head.append(style);document.documentElement.classList.add('ramadan-season');document.documentElement.classList.remove('ny27-active','ny27-inner');legacyStyleObserver=new MutationObserver(()=>{const root=document.documentElement;if(root.classList.contains('ramadan-season')&&(root.classList.contains('ny27-active')||root.classList.contains('ny27-inner')))root.classList.remove('ny27-active','ny27-inner')});legacyStyleObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});atmosphere();
    const host=qs('main.shell,main.wrap,main,.shell,.wrap')||document.body;
    if(preview){const ribbon=make('div','rn-root rn-preview-ribbon','معاينة رمضان لعاصم فقط · لا تُفعّل المفاجأة لديما');host.prepend(ribbon);roots.push(ribbon);keepPreviewLinks();previewObserver=new MutationObserver(ms=>{if(ms.some(m=>m.addedNodes.length||m.type==='attributes'))keepPreviewLinks()});previewObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})}
    if(home){const anchor=qs('.royal-hero,.hero');const p=palace(),m=menu(),garden=lanternGarden(),prayers=prayerStrip(),duas=prayerCorner(),wish=wishCorner(),envelope=make('section','rn-root rn-section rn-envelope-room');envelope.id='rn-envelope-room';const quran=make('section','rn-root rn-section rn-worship-room'),adhkar=make('section','rn-root rn-section rn-worship-room'),tasbeeh=tasbeehRoom(),kindness=kindnessRoom(),planner=plannerRoom(),table=tableRoom(),stories=storiesRoom(),sahaba=sahabaRoom();quran.id='rn-quran-room';adhkar.id='rn-adhkar-room';const futureStatus=statusCard('rn-future-status','رسائل المستقبل'),locationStatus=statusCard('rn-location-status','اطمني علي');const timeline=qs('[data-love-timeline]');if(timeline&&!timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}else if(timeline&&timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}
      const nodes=prayers?[p,prayers,m,garden,duas,wish,envelope,quran,adhkar,tasbeeh,kindness,planner,table,stories,sahaba,futureStatus,locationStatus]:[p,m,garden,duas,wish,envelope,quran,adhkar,tasbeeh,kindness,planner,table,stories,sahaba,futureStatus,locationStatus];if(anchor){anchor.before(...nodes)}else host.prepend(...nodes);roots.push(...nodes);placeRamadanOffer(p);seasonalPrayer();setupRoutes(host);startSeasonalNotes();
      requestWelcome();
    }else{const match=ROOM_DEFS.find(r=>r.url===PAGE);const b=make('header','rn-root rn-room-header rn-external-room');b.dataset.scene=match?.scene||'courtyard';const a=make('a','rn-room-back','‹  ارجعي للقصر');a.href=pageURL('index.html');b.append(a);const copy=make('div','rn-room-heading');copy.append(make('small','','قصر ليالي رمضان • اليوم '+arabic(state.day)),make('h1','',match?.title||'ليالي رمضان'),make('p','',match?.detail||'مساحتك الدافية'));b.append(copy);host.prepend(b);roots.push(b)}
    updateAmbience();sparkHandler=touch;document.addEventListener('pointerup',sparkHandler,{passive:true});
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
  const run=()=>{tick();setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!preview&&lastConfig)applyClock(lastConfig);tick()}})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();


