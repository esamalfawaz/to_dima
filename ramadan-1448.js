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
  const mem={opened:new Set(),seen:false};
  function openedSet(){if(preview)return mem.opened;try{const a=JSON.parse(localStorage.getItem(STORAGE)||'[]');return new Set(Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>=1&&x<=30):[])}catch(_){return new Set()}}
  function saveOpened(set){if(preview){mem.opened=set;return;}try{localStorage.setItem(STORAGE,JSON.stringify([...set]))}catch(_){}}
  function greetSeen(start){if(preview)return mem.seen;try{return localStorage.getItem(SEEN)===start}catch(_){return false}}
  function markGreet(start){if(preview){mem.seen=true;return;}try{localStorage.setItem(SEEN,start)}catch(_){}}
  function pageURL(p){const u=new URL(p,ROOT);if(preview){u.searchParams.set('preview','asem');u.searchParams.set('from','site');u.searchParams.set('ramadan','preview')}return u.href}
  function keepPreviewLinks(root=document){if(!preview)return;for(const a of root.querySelectorAll('a[href]')){try{const h=a.getAttribute('href');if(!h||h.startsWith('#'))continue;const url=new URL(h,location.href);if(url.origin===ROOT.origin&&url.pathname.startsWith(ROOT.pathname)&&ALLOWED.has(url.pathname.slice(ROOT.pathname.length))){url.searchParams.set('preview','asem');url.searchParams.set('from','site');url.searchParams.set('ramadan','preview');if(a.href!==url.href)a.href=url.href}}catch(_){}}}
  let dialog, trigger, state, roots=[], style=null, lastDay=-1, previewObserver, prayerObserver, sparkHandler, boundaryTimer=0, lastConfig=null;
  function closeDialog(){if(dialog?.open)dialog.close();else if(dialog)dialog.hidden=true}
  function modal(title,description,source,afterClose){if(!dialog){dialog=make('dialog','rn-dialog');dialog.id='rn-dialog';document.body.append(dialog);roots.push(dialog);dialog.addEventListener('close',()=>{trigger?.focus();trigger=null});dialog.addEventListener('click',e=>{if(e.target===dialog&&e.offsetX<0)closeDialog()});}
    trigger=source||document.activeElement;dialog.replaceChildren();
    const x=make('button','rn-dialog-close','×');x.type='button';x.setAttribute('aria-label','اغلاق الرسالة');x.addEventListener('click',closeDialog);dialog.append(x,make('div','rn-dialog-art'));
    const body=make('div','rn-dialog-inner');const h=make('h2','',title);h.id='rn-dialog-title';body.append(make('p','rn-eyebrow','من القلب .. بكل حب'),h,make('p','',description));const ok=make('button','rn-button','ارجعي لبيتك الدافي');ok.type='button';ok.addEventListener('click',closeDialog);body.append(ok);dialog.append(body);dialog.setAttribute('aria-labelledby',h.id);
    if(afterClose)dialog.addEventListener('close',afterClose,{once:true});
    if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');ok.focus();
  }
  function opening(source){if(!state||state.day!==1)return;
    markGreet(state.start);
    modal('رمضاننا الاول سوا 🌙','يا حبي العظيم ..\nاليوم اول يوم من شهر النور، واول رمضان النا واحنا بنحلم ببيتنا سوا. بتمنى من ربنا يجعل كل دعوة بنحكيها تقربنا من الخير، ويكتب النا ايام نعيشها بحنان ورضا.\nيا رب يجي رمضان الجاي واحنا على سفرة وحدة، نضحك ونستنى الاذان ونحمده على كل نعمة.\nكل رمضان وانتي نور قلبي .. بحبك ❤️',source);
  }
  function scrollToNode(selector){const n=qs(selector);if(!n)return;try{n.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}catch(_){n.scrollIntoView()}}
  function menuEntry(icon,title,detail,target){const link=target[0]!=='#';const a=make(link?'a':'button');a.dataset.scene=({moon:'lantern',heart:'letter',arch:'courtyard',book:'book',envelope:'letter',cup:'iftar',film:'courtyard',calendar:'key'})[icon]||'key';if(link)a.href=pageURL(target);else{a.type='button';a.addEventListener('click',()=>scrollToNode(target))}a.append(svg(icon),make('strong','',title),make('small','',detail));return a}
  function menu(){const s=make('section','rn-root rn-section');s.id='rn-menu';const head=make('div','rn-section-heading');head.append(make('h2','','ابواب قصرنا'),make('span','','افتحي اللي بتحبيه'));s.append(head);const g=make('div','rn-menu');
    [
      ['heart','نور لقلبك','المشاعر','#feelingsView'],
      ['moon','فوانيس الحب','رسالة كل يوم','#rn-lanterns'],
      ['arch','موعد مع الطمأنينة','مواقيت الصلاة','#ammanPrayerTitle'],
      ['book','دفتر ليالي رمضان','مساحتك الخاصة','diary.html'],
      ['envelope','رسالة من قلبك','اكتبي اللي بخاطرك','letters.html'],
      ['book','مجلس المعرفة','نتعلم سوا','knowledge.html'],
      ['cup','ليالي بعد الافطار','العاب ومرح','fun.html'],
      ['film','سهرتنا الدافية','سينما حبنا','cinema.html'],
      ['calendar','راحة بالك','مفكرتك الخاصة','private-calendar.html'],
      ['heart','اطمني علي','موقع وحالة الهاتف','#locationViewer'],
      ['envelope','رسالتي الك','الظرف الملكي','#royalLetterButton'],
      ['moon','ايام حبنا','ذكرياتنا الحلوة','#rn-love-anchor']
    ].forEach(x=>{if(x[3].startsWith('#')&&!['#rn-lanterns','#rn-love-anchor'].includes(x[3])&&!qs(x[3]))return;g.append(menuEntry(...x))});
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
  function palace(){const s=make('section','rn-root rn-palace');for(let i=0;i<4;i++)s.append(make('i','rn-star','✦'));const body=make('div','rn-palace-content');body.append(make('span','rn-seal','☾'),make('p','rn-eyebrow','رمضان ١٤٤٨ هـ  •  اليوم '+arabic(state.day)),make('h1','','قصر ليالي رمضان'),make('p','','يا حبي العظيم .. خلي هالشهر يكون نور لقلوبنا، وكل ليلة ذكرى حلوة تجمعنا.'));const actions=make('div','rn-palace-actions');const a=make('button','rn-button','ادخلي قصرك');a.type='button';a.addEventListener('click',()=>scrollToNode('#rn-menu'));actions.append(a);if(state.day===1){const g=make('button','rn-button secondary','رسالة اول رمضان');g.type='button';g.addEventListener('click',()=>opening(g));actions.append(g)}body.append(actions);s.append(body);return s}
  function prayerStrip(){const source=qs('#ammanPrayerGrid');if(!source)return null;const card=make('div','rn-root rn-prayer-strip');card.setAttribute('aria-label','وقت الفجر والافطار في عمان');for(const [period,label,prayer] of [['suhoor','الفجر · انتهاء السحور','Fajr'],['iftar','المغرب · الافطار','Maghrib']]){const cell=make('div');cell.dataset.period=period;const value=make('strong','','—');value.dataset.prayer=prayer;cell.append(make('p','',label),value);card.append(cell)}card.append(make('small','','من مواقيت الصلاة الموجودة بالموقع · توقيت الأردن'));const sync=()=>{for(const el of card.querySelectorAll('strong[data-prayer]')){const from=source.querySelector('[data-prayer="'+el.dataset.prayer+'"] time');el.textContent=from?.textContent?.trim()||'—'}};sync();prayerObserver=new MutationObserver(sync);prayerObserver.observe(source,{childList:true,characterData:true,subtree:true});return card}
  function seasonalPrayer(){const target=qs('.amman-prayer');if(!target)return;const note=make('p','rn-root rn-note','🌙 اوقات الافطار والسحور حسب مواقيت عمّان المعروضة هون .. اتبعي الاذان المحلي اذا كان مختلف.');target.append(note);roots.push(note)}
  function touch(e){if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return;for(let i=0;i<5;i++){const b=make('i','rn-has-spark');b.style.left=(e.clientX-4)+'px';b.style.top=(e.clientY-4)+'px';const t=i*Math.PI*2/5;b.style.setProperty('--dx',Math.round(Math.cos(t)*40)+'px');b.style.setProperty('--dy',Math.round(Math.sin(t)*40)+'px');document.body.append(b);setTimeout(()=>b.remove(),800)}}
  function clean(){if(dialog?.open)dialog.close();roots.forEach(x=>x.remove());roots=[];dialog=null;document.documentElement.classList.remove('ramadan-season');style?.remove();style=null;previewObserver?.disconnect();previewObserver=null;prayerObserver?.disconnect();prayerObserver=null;if(sparkHandler)document.removeEventListener('pointerup',sparkHandler);sparkHandler=null;lastDay=-1}
  async function paint(next){if(!next){if(lastDay!==-1)clean();state=null;return;}if(lastDay===next.day&&state?.length===next.length)return;if(lastDay!==-1)clean();state=next;lastDay=next.day;
    style=make('link');style.rel='stylesheet';style.href=new URL('ramadan-1448.css?v=2',ROOT).href;document.head.append(style);document.documentElement.classList.add('ramadan-season');
    const host=qs('main.shell,main.wrap,main,.shell,.wrap')||document.body;
    if(preview){const ribbon=make('div','rn-root rn-preview-ribbon','معاينة رمضان لعاصم فقط · لا تُفعّل المفاجأة لديما');host.prepend(ribbon);roots.push(ribbon);keepPreviewLinks();previewObserver=new MutationObserver(ms=>{if(ms.some(m=>m.addedNodes.length||m.type==='attributes'))keepPreviewLinks()});previewObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})}
    if(home){const anchor=qs('.royal-hero,.hero');const p=palace(),m=menu(),garden=lanternGarden(),prayers=prayerStrip();const timeline=qs('[data-love-timeline]');if(timeline&&!timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}else if(timeline&&timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}
      const nodes=prayers?[p,prayers,m,garden]:[p,m,garden];if(anchor){anchor.before(...nodes)}else host.prepend(...nodes);roots.push(...nodes);seasonalPrayer();
      if(state.day===1&&!greetSeen(state.start)){setTimeout(()=>{if(state?.day===1&&document.visibilityState==='visible'&&!greetSeen(state.start))opening(qs('.rn-palace .rn-button'))},1500)}
    }else{const b=make('div','rn-root rn-tiny-banner');b.append(make('span','','☾ ليالي رمضان • اليوم '+arabic(state.day)));const a=make('a','','ارجعي للقصر');a.href=pageURL('index.html');b.append(a);host.prepend(b);roots.push(b)}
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
  const run=()=>{tick();if(!preview){setInterval(tick,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
