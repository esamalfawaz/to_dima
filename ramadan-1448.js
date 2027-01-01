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
  let dialog, trigger, state, roots=[], style=null, lastDay=-1, previewObserver, prayerObserver, legacyStyleObserver, sparkHandler, boundaryTimer=0, lastConfig=null;
  function closeDialog(){if(dialog?.open)dialog.close();else if(dialog)dialog.hidden=true}
  function modal(title,description,source,afterClose,kind=''){if(!dialog){dialog=make('dialog','rn-dialog');dialog.id='rn-dialog';document.body.append(dialog);roots.push(dialog);dialog.addEventListener('close',()=>{trigger?.focus();trigger=null});dialog.addEventListener('click',e=>{if(e.target===dialog&&e.offsetX<0)closeDialog()});}
    trigger=source||document.activeElement;dialog.replaceChildren();dialog.classList.toggle('rn-royal-welcome',kind==='welcome');dialog.classList.toggle('rn-wish-dialog',kind==='wish');
    const x=make('button','rn-dialog-close','×');x.type='button';x.setAttribute('aria-label','اغلاق الرسالة');x.addEventListener('click',closeDialog);dialog.append(x,make('div','rn-dialog-art'));
    const body=make('div','rn-dialog-inner');const h=make('h2','',title);h.id='rn-dialog-title';body.append(make('p','rn-eyebrow','من القلب .. بكل حب'),h,make('p','',description));const ok=make('button','rn-button','ارجعي لبيتك الدافي');ok.type='button';ok.addEventListener('click',closeDialog);body.append(ok);dialog.append(body);dialog.setAttribute('aria-labelledby',h.id);
    if(afterClose)dialog.addEventListener('close',afterClose,{once:true});
    if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal();}else dialog.setAttribute('open','');try{x.focus({preventScroll:true});dialog.scrollTop=0}catch(_){x.focus()}
  }
  function opening(source){if(!state||state.day!==1)return;
    markGreet(state.start);
    modal('اول رمضان النا ❤️','يا حبي العظيم ..\nاليوم اول رمضان النا واحنا سوا .. والله لو بقدر اتمنى امنية وحدة بهالشهر ما رح اتمنى اشي اغلى من انه ربنا يجمعني فيكي بالحلال. نفسي ييجي رمضان الجاي وانا اصحيكي عالسحور ببيتنا .. ونستنى اذان المغرب سوا .. وتقعدي جنبي بعد الافطار وتحكيلي عن يومك وانا اتطلع بعيونك واحمد الله انك حلالي.\nحبيبتي .. اذا تعبتي او ضاق صدرك من اي اشي تذكري انه في واحد بحبك من كل قلبه وبدعيلك بكل خير .. وبدي اضل سند الك بكل لحظة حلوة وصعبة.\nانتي من اجمل النعم اللي ربنا رزقني فيها .. يا رب يحفظلي قلبك وضحكتك ويكتب النا سنين طويلة من الحب والراحة والستر.\nكل رمضان وانتي حبي العظيم وملكة قلبي .. بحبك حب ما بعرف اوصفلك ياه ❤️\nمن قلبي الك ..',source,null,'welcome');
  }
  function scrollToNode(selector){const n=qs(selector);if(!n)return;try{n.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}catch(_){n.scrollIntoView()}}
  function menuEntry(icon,title,detail,target,scene){const link=target[0]!=='#';const a=make(link?'a':'button');a.dataset.scene=scene;if(link)a.href=pageURL(target);else{a.type='button';a.addEventListener('click',()=>scrollToNode(target))}a.append(svg(icon),make('strong','',title),make('small','',detail));return a}
  function menu(){const s=make('section','rn-root rn-section');s.id='rn-menu';const head=make('div','rn-section-heading');head.append(make('h2','','ابواب قصرنا'),make('span','','افتحي اللي بتحبيه'));s.append(head);const g=make('div','rn-menu');
    [
      ['heart','نور لقلبك','المشاعر','#feelingsView','rose'],
      ['moon','فوانيس الحب','رسالة كل يوم','#rn-lanterns','lantern'],
      ['arch','موعد مع الطمأنينة','مواقيت الصلاة','#ammanPrayerTitle','prayer'],
      ['book','دفتر ليالي رمضان','مساحتك الخاصة','diary.html','diary'],
      ['envelope','رسالة من قلبك','اكتبي اللي بخاطرك','letters.html','letter'],
      ['book','مجلس المعرفة','نتعلم سوا','knowledge.html','book'],
      ['cup','ليالي بعد الافطار','العاب ومرح','fun.html','iftar'],
      ['film','سهرتنا الدافية','سينما حبنا','cinema.html','cinema'],
      ['calendar','راحة بالك','مفكرتك الخاصة','private-calendar.html','key'],
      ['heart','اطمني علي','موقع وحالة الهاتف','#locationViewer','compass'],
      ['envelope','رسالتي الك','الظرف الملكي','#royalLetterButton','wax'],
      ['moon','ايام حبنا','ذكرياتنا الحلوة','#rn-love-anchor','courtyard']
    ].forEach(x=>{if(x[3].startsWith('#')&&!['#rn-lanterns','#rn-love-anchor'].includes(x[3])&&!qs(x[3]))return;g.append(menuEntry(...x))});
    s.append(g);
    if(qs('#futureTile')){const future=make('button','rn-future-link','رسالة من مستقبلنا .. افتحي حكاية من بكرا ♡');future.type='button';future.addEventListener('click',()=>{const target=qs('#futureTile button,#futureTile a');if(target)target.click();else scrollToNode('#futureTile')});s.append(future)}
    return s;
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
  function decorativeFanous(){const l=make('span','rn-live-fanous');l.setAttribute('aria-hidden','true');l.innerHTML='<svg viewBox="0 0 50 88" aria-hidden="true"><path class="rn-fanous-chain" d="M25 0v17"/><circle cx="25" cy="21" r="4" class="rn-fanous-edge"/><path class="rn-fanous-metal" d="M10 37 16 29h18l6 8-4 3H14Z"/><path class="rn-fanous-glass" d="M13 40h24l-3 32H16Z"/><path class="rn-fanous-edge" d="M13 40h24l-3 32H16Z M18 41l1 30m13-30-1 30M25 40v32M15 48l10-6 10 6-10 10-10-10m2 15 8-7 8 7-8 7-8-7"/><path class="rn-fanous-metal" d="M15 72h20l4 6H11Z"/><path class="rn-fanous-edge" d="M25 78v5m-4 0h8"/></svg>';return l}
  function atmosphere(){
    const layer=make('div','rn-root rn-night-ambience');layer.setAttribute('aria-hidden','true');
    for(let i=0;i<4;i++){const v=decorativeFanous();v.classList.add('rn-hanging-'+i);layer.append(v)}
    for(let i=0;i<9;i++){const v=make('i','rn-drifting-light',i%4===0?'☾':i%3===0?'✧':'·');v.style.setProperty('--x',((i*29+5)%96)+'%');v.style.setProperty('--y',((i*17+8)%90)+'%');v.style.setProperty('--delay',(-i*1.1)+'s');v.style.setProperty('--duration',(8+i%4*2)+'s');layer.append(v)}
    document.body.append(layer);roots.push(layer);
    const splash=qs('#diwan-loading');if(splash){const lamps=make('div','rn-loader-lamps');lamps.setAttribute('aria-hidden','true');for(let i=0;i<4;i++){const f=decorativeFanous();f.classList.add('rn-loader-'+i);lamps.append(f)}splash.append(lamps);roots.push(lamps)}
  }
  function touch(e){if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden||document.querySelectorAll('.rn-touch-light').length>12)return;
    for(let i=0;i<3;i++){const b=make('i','rn-touch-light',i===0?'☾':'✦');b.setAttribute('aria-hidden','true');b.style.left=(e.clientX-9)+'px';b.style.top=(e.clientY-9)+'px';b.style.setProperty('--dx',(-18+i*18)+'px');b.style.setProperty('--dy',(-35-i*8)+'px');b.style.setProperty('--delay',(i*.025)+'s');document.body.append(b);setTimeout(()=>b.remove(),1200)}
  }
  const PRAYERS=[
   ['راحة القلب','يا رب املأ قلوبنا سكينة، وابعد عنا كل ما يثقلها، واجعل لنا من كل تعب راحة ومن كل ضيق فرجا.'],
   ['بيتنا الدافي','يا رب ارزقنا بيتا يجمعنا بالحلال، عامرا بالمودة والرحمة والبركة، واجعلنا سكنا وسندا لبعض.'],
   ['اهلنا وحبايبنا','يا رب احفظ لنا اهلنا ومن نحب، وارزقهم الصحة والعافية والطمأنينة، واجمعنا دائما على الخير.'],
   ['التوفيق والرزق','يا رب يسّر امورنا، وبارك في ارزاقنا وخطواتنا، واهدنا لما فيه الخير والصلاح.'],
   ['قبول رمضان','يا رب تقبل منا ما استطعنا من الخير في رمضان، واعنا على ذكرك وشكرك وحسن عبادتك، واغفر لنا تقصيرنا.'],
   ['دعاء لبكرا','يا رب اجعل القادم من ايامنا اجمل مما نتمنى، وارزقنا رضاك ثم راحة البال والفرح.']
  ];
  function prayerCorner(){const s=make('section','rn-root rn-section rn-prayer-corner');const h=make('div','rn-section-heading');h.append(make('h2','','مجلس الدعاء'),make('span','','لحظة هدوء لقلبك'));s.append(h,make('p','','اختاري دعوة حلوة من قلبك قبل الافطار او بأي وقت بتحبيه .. كل اشي هون الك وبراحتك.'));const list=make('div','rn-dua-grid');for(const [title,dua] of PRAYERS){const b=make('button','rn-dua-button',title);b.type='button';b.addEventListener('click',()=>modal(title,dua,b));list.append(b)}s.append(list);return s}
  function wishCorner(){const s=make('section','rn-root rn-section rn-wish-corner');const h=make('div','rn-section-heading');h.append(make('h2','','فانوس امنيتك'),make('span','','خصوصيتك محفوظة'));s.append(h,make('p','','اكتبي امنية بتتمنيها بهالشهر واحفظيها بورقة من نور على تلفونك. ما بتنرسل ولا بتنرفع للموقع.'));const b=make('button','rn-button','اكتبي امنيتك');b.type='button';b.addEventListener('click',()=>wish(b));s.append(b);return s}
  function wish(source){modal('امنيتي في رمضان','اكتبيها لنفسك .. الله يكتبلك فيها الخير ❤️',source,null,'wish');const body=qs('.rn-dialog-inner',dialog), textarea=make('textarea','rn-wish-input');textarea.maxLength=400;textarea.rows=5;textarea.placeholder='يا رب ..';textarea.setAttribute('aria-label','امنيتك الخاصة');const save=make('button','rn-button','احفظي الورقة صورة');save.type='button';save.disabled=true;const msg=make('small','rn-note','');msg.setAttribute('role','status');body.insertBefore(textarea,body.lastChild);body.insertBefore(save,body.lastChild);body.insertBefore(msg,body.lastChild);
    textarea.addEventListener('input',()=>{save.disabled=!textarea.value.trim()});save.addEventListener('click',async()=>{if(!textarea.value.trim())return;save.disabled=true;try{await saveWishPNG(textarea.value.trim());msg.textContent='جهزت صورتك .. شوفي التنزيلات على تلفونك.'}catch(_){msg.textContent='ما قدرنا نحفظها من هالمتصفح .. جربي مرة ثانية.'}finally{save.disabled=!textarea.value.trim()}});
  }
  async function saveWishPNG(value){const c=make('canvas');c.width=1080;c.height=1430;const g=c.getContext('2d');if(!g)throw Error('canvas');const pic=new Image();pic.src=new URL('ramadan-palace-1448.webp',ROOT).href;await new Promise((ok,fail)=>{pic.onload=ok;pic.onerror=fail;if(pic.complete&&pic.naturalWidth)ok()});g.drawImage(pic,0,0,c.width,c.height);const grad=g.createLinearGradient(0,80,0,c.height);grad.addColorStop(0,'rgba(6,28,31,.25)');grad.addColorStop(1,'rgba(6,28,31,.95)');g.fillStyle=grad;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#e7bd78';g.lineWidth=4;g.strokeRect(40,40,1000,1350);g.fillStyle='#ffe2ae';g.textAlign='center';g.direction='rtl';g.font='bold 72px Georgia, serif';g.fillText('امنيتي في رمضان',540,300);g.fillStyle='#fff4d9';g.font='bold 44px Arial, sans-serif';const lines=[];for(const paragraph of value.split(/\n/)){let line='';for(const word of paragraph.split(/\s+/)){const fresh=line?line+' '+word:word;if(g.measureText(fresh).width>850&&line){lines.push(line);line=word}else line=fresh}lines.push(line)}const size=Math.min(60,Math.floor(720/Math.max(1,lines.length)));g.font=''+Math.min(44,size-7)+'px Arial, sans-serif';for(let i=0;i<lines.length;i++)g.fillText(lines[i],540,485+i*size,850);g.font='38px Georgia, serif';g.fillStyle='#f4ce8e';g.fillText('يا رب اكتب لي الخير',540,1320);const blob=await new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('png')),'image/png'));const url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='امنيتي-في-رمضان.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  function clean(){if(dialog?.open)dialog.close();roots.forEach(x=>x.remove());roots=[];dialog=null;document.documentElement.classList.remove('ramadan-season');style?.remove();style=null;previewObserver?.disconnect();previewObserver=null;prayerObserver?.disconnect();prayerObserver=null;legacyStyleObserver?.disconnect();legacyStyleObserver=null;if(sparkHandler)document.removeEventListener('pointerup',sparkHandler);sparkHandler=null;lastDay=-1}
  async function paint(next){if(!next){if(lastDay!==-1)clean();state=null;return;}if(lastDay===next.day&&state?.length===next.length)return;if(lastDay!==-1)clean();state=next;lastDay=next.day;
    style=qs('link[data-rn-preloaded]')||make('link');style.rel='stylesheet';style.href=new URL('ramadan-1448.css?v=3',ROOT).href;if(!style.isConnected)document.head.append(style);document.documentElement.classList.add('ramadan-season');document.documentElement.classList.remove('ny27-active','ny27-inner');legacyStyleObserver=new MutationObserver(()=>{const root=document.documentElement;if(root.classList.contains('ramadan-season')&&(root.classList.contains('ny27-active')||root.classList.contains('ny27-inner')))root.classList.remove('ny27-active','ny27-inner')});legacyStyleObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});atmosphere();
    const host=qs('main.shell,main.wrap,main,.shell,.wrap')||document.body;
    if(preview){const ribbon=make('div','rn-root rn-preview-ribbon','معاينة رمضان لعاصم فقط · لا تُفعّل المفاجأة لديما');host.prepend(ribbon);roots.push(ribbon);keepPreviewLinks();previewObserver=new MutationObserver(ms=>{if(ms.some(m=>m.addedNodes.length||m.type==='attributes'))keepPreviewLinks()});previewObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})}
    if(home){const anchor=qs('.royal-hero,.hero');const p=palace(),m=menu(),garden=lanternGarden(),prayers=prayerStrip(),duas=prayerCorner(),wish=wishCorner();const timeline=qs('[data-love-timeline]');if(timeline&&!timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}else if(timeline&&timeline.id){const marker=make('i','rn-root');marker.id='rn-love-anchor';timeline.before(marker);roots.push(marker)}
      const nodes=prayers?[p,prayers,m,garden,duas,wish]:[p,m,garden,duas,wish];if(anchor){anchor.before(...nodes)}else host.prepend(...nodes);roots.push(...nodes);seasonalPrayer();
      if(state.day===1&&!greetSeen(state.start)){setTimeout(()=>{const show=()=>{if(state?.day===1&&document.visibilityState==='visible'&&!greetSeen(state.start))opening(qs('.rn-palace .rn-button'))};const old=qs('#ny27-dialog[open]');if(old)old.addEventListener('close',show,{once:true});else show()},1500)}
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
