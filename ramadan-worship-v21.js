(() => {
'use strict';
const base = new URL('.', document.currentScript?.src || location.href);
const promises = new Map();
const get = file => {
  if (!/^(?:ramadan-quran-v1(?:-[1-5])?|ramadan-quran-pages-v14|ramadan-tajweed-facsimile-v15)\.json$/.test(file)) return Promise.reject(new Error('invalid filename'));
  if (!promises.has(file)) promises.set(file, fetch(new URL(file, base), {credentials:'same-origin'}).then(r => { if (!r.ok) throw new Error('load'); return r.json(); }).catch(e => { promises.delete(file); throw e; }));
  return promises.get(file);
};
const index = async () => {
  const d = await get('ramadan-quran-v1.json');
  if (d.surahs.length !== 114 || d.surahs.reduce((s,v)=>s+v.count,0)!==6236 || d.surahs.some((v,i)=>v.number!==i+1)) throw new Error('invalid index');
  return d;
};
const surah = async n => {
  const d = await index(), entry=d.surahs[n-1], chunk=await get(entry.file), result=chunk.surahs.find(s=>s.number===n);
  if(!result || result.verses.length!==entry.count || result.name!==entry.name) throw new Error('invalid chunk');
  return result;
};
const node = (tag, cls='', content='') => {
 const e = document.createElement(tag); if(cls)e.className=cls; if(content)e.textContent=content; return e;
};
const btn=(label,cb,cls='rw-btn')=>{const b=node('button',cls,label);b.type='button';b.addEventListener('click',cb);return b;};
const link=(text,url)=>{const a=node('a','',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
const ar = n => String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
const normalized = s => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^سوره?\s+/,'').trim();
const source=(root,d)=>{
 const foot=node('footer','rw-source'); foot.append('نص القرآن الكريم بالرسم العثماني: ',link('Tanzil Quran Text','https://tanzil.net/'),' • ',d.version||'1.1',' • CC BY 3.0');
 const dt=node('details');dt.append(node('summary','','حقوق النص والمصدر'),node('pre','rw-notice',d.copyrightNotice));foot.append(dt);root.append(foot);
};
const meal=(label,t)=>({label,t});
const item=(text, count, ref, url, extra='')=>({text,count,ref,url,extra});
const trio=(sleep=false)=>({q:[112,113,114], count:sleep?'ثلاث مرات (مع النفث والمسح)':'ثلاث مرات لكل سورة', ref:sleep?'صحيح البخاري 5017':'سنن أبي داود 5082',url:sleep?'https://sunnah.com/bukhari:5017':'https://sunnah.com/abudawud:5082',extra:sleep?'تجمع كفيك وتقرأ السور الثلاث مع النفث فيهما ثم تمسح ما استطعت من جسدك، وتعيد ذلك ثلاث مرات.':''});
const tasbih = (sleep=false)=>item('سُبْحَانَ اللَّهِ\nالْحَمْدُ لِلَّهِ\nاللَّهُ أَكْبَرُ','٣٣ • ٣٣ • ٣٤ بالترتيب',sleep?'صحيح البخاري 5362':'صحيح مسلم 596a',sleep?'https://sunnah.com/bukhari:5362':'https://sunnah.com/muslim:596a');
const bism=item('بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ','٣ مرات','سنن أبي داود 5088','https://sunnah.com/abudawud:5088');
const praise=item('سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','١٠٠ مرة','صحيح مسلم 2692','https://sunnah.com/muslim:2692');
const adhkar=[
 meal('الصباح',[trio(),bism,praise,item('اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ','','سنن أبي داود 5068','https://sunnah.com/abudawud:5068'),item('سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ','٣ مرات','صحيح مسلم 2726a','https://sunnah.com/muslim:2726a')]),
 meal('المساء',[trio(),bism,praise,item('اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ','','سنن أبي داود 5068','https://sunnah.com/abudawud:5068')]),
 meal('بعد الصلاة',[item('أَسْتَغْفِرُ اللَّهَ','٣ مرات','صحيح مسلم 591','https://sunnah.com/muslim:591'),item('اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ','','صحيح مسلم 591','https://sunnah.com/muslim:591'),tasbih(),item('اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ','','سنن أبي داود 1522','https://sunnah.com/abudawud:1522')]),
 meal('قبل النوم',[trio(true),{q:[2], only:255, title:'آية الكرسي',ref:'صحيح البخاري 2311',url:'https://sunnah.com/bukhari:2311'},item('بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا','','صحيح البخاري 6324','https://sunnah.com/bukhari:6324'),item('الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَكَفَانَا وَآوَانَا فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُئْوِيَ','','صحيح مسلم 2715','https://sunnah.com/muslim:2715'),tasbih(true)]),
 meal('دعوات من القلب',[item('يا رب اجعل لنا في هذا الشهر نورا في القلب وطمأنينة في النفس وقربا منك.','','',''),item('اللهم بارك لنا في المحبة واجمعنا على الخير والرضا واكتب لنا حياة طيبة.','','',''),item('يا رب احفظ من نحب وأعننا على الصبر والشكر واجعل لنا من كل هم فرجا.','','','')])
];
function mount(host, {kind='quran', preview=false, onPageChange=null,tadarus=true}={}) {
 if(!(host instanceof Element))throw new TypeError('host required');
 const root=node('section','rw-module');root.dir='rtl';root.lang='ar';host.append(root);
 let dead=false, restartedCleanup=null, dispose=()=>{};
 const live=()=>!dead&&root.isConnected;
 const cleanup=()=>{dead=true;dispose();root.remove();if(restartedCleanup){restartedCleanup();restartedCleanup=null;}};
 const title=node('h2','rw-title',kind==='quran'?'نور القرآن':'سكينة الذكر');
 root.append(title);
 if(kind==='adhkar'){
   root.append(node('p','rw-lead','مختارات من الأذكار الواردة في الأحاديث الصحيحة، ودعوات عامة تجدينها في تبويب مستقل.'));
   const tabs=node('nav','rw-tabs'), body=node('div','rw-stack');root.append(tabs,body);
   let serial=0;
   const choices=adhkar.map((group,i)=>btn(group.label,()=>show(i),'rw-btn rw-tab'));
   tabs.append(...choices);
   async function show(i){
      const run=++serial;body.replaceChildren();choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      if(i===4)body.append(node('p','rw-small','دعاء بصياغة عامة وليس نصا منسوبا إلى السنة، بلا عدد معين.'));
      for(const a of adhkar[i].t){
         const card=node('article','rw-card');
         if(a.title)card.append(node('h3','',a.title));
         if(a.count)card.append(node('span','rw-count',a.count));
         if(a.extra)card.append(node('p','rw-small',a.extra));
         if(a.text)card.append(node('p','rw-dhikr',a.text));
         else {
           const qbox=node('div','rw-embedded', 'جار تحميل نص القرآن الكريم…');card.append(qbox);
           Promise.all(a.q.map(surah)).then(list=>{
             if(!live()||run!==serial)return;
             qbox.replaceChildren();
             for(const s of list){
                if(!a.only)qbox.append(node('h3','rw-surahname',s.name));
                if(!a.only && s.basmala)qbox.append(node('p','rw-basmala',s.basmala));
                const p=node('div','rw-verse-inline');
                const vs=a.only?[s.verses[a.only-1]]:s.verses;
                vs.forEach((v,j)=>{const t=node('span','rw-verse-text',v); p.append(t,node('span','rw-number',ar(a.only||j+1)),' ');});
                qbox.append(p);
             }
           }).catch(()=>{if(live()&&run===serial){qbox.replaceChildren(node('p','rw-small','تعذر تحميل النص القرآني.'),btn('حاولي مرة أخرى',()=>show(i)),link('القرآن الكريم على Tanzil','https://tanzil.net/'));}});
         }
         if(a.ref){const ref=node('div','rw-ref');ref.append('المصدر: ',link(a.ref,a.url));card.append(ref);}
         body.append(card);
      }
   }
   show(0);index().then(d=>{if(live())source(root,d);}).catch(()=>{});
   return cleanup;
 }

 root.classList.add('rw-mushaf-module');
 root.append(node('p','rw-lead','مصحفك الكريم .. اقرئي على راحتك، وارجعي للمكان اللي وقفتي عنده.'));
 const status=node('p','rw-small','جار تجهيز المصحف…');status.setAttribute('role','status');root.append(status);
 const STORAGE_KEY='dima-mushaf-page-v1', SOUND_KEY='dima-mushaf-paper-sound-v1';
 const preferredSound=()=>{if(preview)return true;try{return localStorage.getItem(SOUND_KEY)!=='off';}catch(_){return true;}};
 const rememberSound=enabled=>{if(!preview)try{localStorage.setItem(SOUND_KEY,enabled?'on':'off');}catch(_){}};
 let serial=0, contextSound=null, imageObjectUrl=null, activePhoto=null;
 const abortPhoto=()=>{if(activePhoto){activePhoto.abort();activePhoto=null;}};
 const releaseImage=()=>{if(imageObjectUrl){URL.revokeObjectURL(imageObjectUrl);imageObjectUrl=null;}};
 let cleanupStudy=()=>{};
 const closeSound=()=>{if(contextSound){try{contextSound.close().catch(()=>{});}catch(_){} contextSound=null;}};dispose=()=>{++serial;abortPhoto();cleanupStudy();closeSound();releaseImage();};
 // Keep sound local, on by default, and individually mutable. This short noise envelope is a synthetic
 // paper rustle, not music or recitation; AudioContext opens only on a gesture.
 const rustle=()=>{
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   contextSound ||= new Audio();
   if(contextSound.state==='suspended')contextSound.resume().catch(()=>{});
   if(contextSound.state==='closed')return;
   const ct=contextSound, dur=.32, samples=Math.ceil(ct.sampleRate*dur), buffer=ct.createBuffer(1,samples,ct.sampleRate), data=buffer.getChannelData(0);
   let prev=0;
   for(let i=0;i<samples;i++){const t=i/samples, n=Math.random()*2-1;prev=.82*prev+.18*n;data[i]=(.60*n+.40*prev)*Math.sin(Math.PI*t)**1.7*(.55+.45*Math.sin(t*25)**2);}
   const src=ct.createBufferSource(), high=ct.createBiquadFilter(), low=ct.createBiquadFilter(), gain=ct.createGain();
   src.buffer=buffer;high.type='highpass';high.frequency.value=420;low.type='lowpass';low.frequency.value=3300;gain.gain.value=.13;src.connect(high).connect(low).connect(gain).connect(ct.destination);src.start();src.onended=()=>{src.disconnect();high.disconnect();low.disconnect();gain.disconnect();};
  }catch(_){}
 };
 function pageNumberFromStorage(){
   if(preview)return 1;
   try{const p=Number(localStorage.getItem(STORAGE_KEY));return Number.isInteger(p)&&p>=1&&p<=604?p:1;}catch(_){return 1;}
 }
 function savePage(p){
   if(preview)return false;
   try{localStorage.setItem(STORAGE_KEY,String(p));return true;}catch(_){return false;}
 }
 Promise.all([index(),get('ramadan-quran-pages-v14.json'),get('ramadan-tajweed-facsimile-v15.json').catch(()=>null)]).then(([d,m,rawFacsimile])=>{
  if(!live())return;
  let total=0;const offsets=d.surahs.map(s=>{let o=total;total+=s.count;return o;});
  const starts=m.pages;
  if(!Array.isArray(starts)||starts.length!==604||starts[0].join(',')!=='1,1,0'||starts.some((a,i)=>!Array.isArray(a)||a.length!==3||!Number.isInteger(a[0])||a[0]<1||a[0]>114||!Number.isInteger(a[1])||a[1]<1||a[1]>d.surahs[a[0]-1].count||a[2]!==offsets[a[0]-1]+a[1]-1||(i&&a[2]<=starts[i-1][2])))throw Error('invalid page metadata');
  const ranges=starts.map((a,i)=>[a[0],a[1],a[2],i===603?total:starts[i+1][2]]);
  // A full publisher-accredited immutable manifest is required before we
  // expose a facsimile. Incomplete or unverified manifests are never displayed.

  // This is the distinct beige Dar Al Maarifah edition mirrored by jahedev.
  // The exact user white/pink-green edition is not publisher-verified; it is
  // never selected or presented as certified. The pictured edition is the
  // default with the verified text available as a fallback.
  const facsimile=rawFacsimile?.verified===true&&rawFacsimile?.matchRequested===false&&rawFacsimile?.edition==='Dar Al Maarifah Tajweed Quran, Hafs an Asim'&&/^[0-9a-f]{40}$/.test(rawFacsimile.commit)&&Array.isArray(rawFacsimile.pages)&&rawFacsimile.pages.length===604&&new Set(rawFacsimile.pages.map(p=>p.gitBlobSha1)).size===604&&rawFacsimile.pages.every((p,i)=>p?.page===i+1&&p.file==='tajweed-'+String(i+1).padStart(3,'0')+'.jpg'&&/^[0-9a-f]{40}$/.test(p.gitBlobSha1)&&Number.isSafeInteger(p.bytes)&&p.bytes>0&&p.bytes<3000000)?rawFacsimile:null;
  let printed=!!facsimile, enlarged=false, shownPrinted=null;
  const loadPhoto=async n=>{
    const page=facsimile.pages[n-1],url=new URL('ramadan-quran-images/'+page.file,base);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);activePhoto=controller;
    let blob;try{
      const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
      if(!r.ok)throw Error('HTTP '+r.status);
      blob=await r.blob();if(blob.type!=='image/jpeg'||blob.size!==page.bytes)throw Error('format or size');
      const bytes=new Uint8Array(await blob.arrayBuffer()),prefix=new TextEncoder().encode('blob '+bytes.length+'\0'),joined=new Uint8Array(prefix.length+bytes.length);joined.set(prefix);joined.set(bytes,prefix.length);
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',joined)),b=>b.toString(16).padStart(2,'0')).join('');
      if(hash!==page.gitBlobSha1)throw Error('checksum');
    }catch(error){throw Error('verified image: '+(error.name==='AbortError'?'timeout':error.name==='TypeError'?'connection':/^(HTTP \d{3}|format or size|checksum)$/.test(error.message)?error.message:'image validation'));}finally{clearTimeout(timer);if(activePhoto===controller)activePhoto=null;}
    const image=node('img','rw-facsimile-img');image.alt='الصفحة '+ar(n)+' من مصحف التجويد - دار المعرفة (رواية حفص)';image.decoding='async';
    const objectUrl=URL.createObjectURL(blob);image.src=objectUrl;
    try{await image.decode();if(image.naturalWidth<500||image.naturalHeight<700)throw Error('image dimensions out of expected range');return{image,objectUrl};}
    catch(e){URL.revokeObjectURL(objectUrl);throw e;}
  };
  const pageFor=(s,a=1)=>{
   const pos=offsets[s-1]+a-1;let l=0,h=603;
   while(l<h){let mid=Math.ceil((l+h)/2);if(starts[mid][2]<=pos)l=mid;else h=mid-1;}return l+1;
  };
  status.remove();
  const cover=node('div','rw-mushaf-cover'), top=node('div','rw-mushaf-top'), mark=node('span','rw-mushaf-word','القرآن الكريم');
  const controls=node('div','rw-mushaf-controls');
  const nav=node('div','rw-mushaf-nav'), pageStatus=node('span','rw-mushaf-position');pageStatus.setAttribute('role','status');pageStatus.setAttribute('aria-live','polite');
  let current=pageNumberFromStorage(), desired=current, rendered=false, loading=false, sound=preferredSound();
  const prev=btn('› السابقة',()=>go(desired-1,true),'rw-mushaf-navbtn'), next=btn('التالية ‹',()=>go(desired+1,true),'rw-mushaf-navbtn');
  prev.setAttribute('aria-label','الصفحة السابقة');next.setAttribute('aria-label','الصفحة التالية');
  nav.append(prev,pageStatus,next);
  const soundButton=btn(sound?'صوت الورق: مفعل':'صوت الورق: متوقف',()=>{sound=!sound;rememberSound(sound);soundButton.textContent=sound?'صوت الورق: مفعل':'صوت الورق: متوقف';soundButton.setAttribute('aria-pressed',String(sound));if(sound)rustle();},'rw-mushaf-tool');soundButton.setAttribute('aria-pressed',String(sound));
  const bookmark=btn('علامة القراءة',()=>{if(!rendered)return;notice.textContent=preview?'المعاينة: لا يتم حفظ أي علامة.':savePage(current)?'تم حفظ علامة الصفحة '+ar(current)+' على جهازك.':'تعذر حفظ العلامة على هذا الجهاز.';},'rw-mushaf-tool');
  const notice=node('p','rw-mushaf-note');notice.setAttribute('role','status');
  if(preview)notice.textContent='المعاينة: لا تحفظ موضع القراءة.';
  else if(current>1)notice.textContent='رجعناك لآخر صفحة فتحتيها على هذا الجهاز.';
  else notice.textContent='آخر صفحة تفتحيها تنحفظ على جهازك فقط.';
  const toolsRow=node('div','rw-mushaf-tools');toolsRow.append(bookmark,soundButton);
  top.append(mark,toolsRow);
  let viewButton=null, zoomButton=null;
  if(facsimile){
    top.prepend(node('p','rw-mushaf-caption','مصحف التجويد المصوّر · دار المعرفة'));
    viewButton=btn(printed?'الرجوع للنص المعتمد':'نسخة دار المعرفة الملوّنة (مختلفة)',()=>{
      printed=!(rendered?shownPrinted:printed);go(rendered?current:desired,false,null,true);
    },'rw-mushaf-tool');
    zoomButton=btn('تكبير الصفحة',()=>{enlarged=!enlarged;sheet.classList.toggle('rw-facsimile-zoom',enlarged);zoomButton.textContent=enlarged?'ملاءمة الشاشة':'تكبير الصفحة';},'rw-mushaf-tool');
    zoomButton.hidden=!printed;toolsRow.append(viewButton,zoomButton);
  }
  const sheet=node('article','rw-mushaf-sheet');sheet.tabIndex=0;sheet.setAttribute('aria-label','صفحة المصحف');sheet.setAttribute('aria-busy','true');
  const well=node('div','rw-mushaf-well');well.append(sheet);
  const lower=node('div','rw-mushaf-nav rw-mushaf-nav-bottom');
  const prevBottom=btn('› السابقة',()=>go(desired-1,true),'rw-mushaf-navbtn'),nextBottom=btn('التالية ‹',()=>go(desired+1,true),'rw-mushaf-navbtn');
  prevBottom.setAttribute('aria-label','الصفحة السابقة');nextBottom.setAttribute('aria-label','الصفحة التالية');
  const bottomStatus=node('span','rw-mushaf-position');lower.append(prevBottom,bottomStatus,nextBottom);
  const advanced=node('details','rw-mushaf-index');advanced.append(node('summary','','فهرس السور والانتقال لصفحة أو آية'));
  const search=node('input','rw-input');search.type='search';search.placeholder='ابحثي باسم السورة';search.setAttribute('aria-label','ابحثي باسم السورة');
  const list=node('div','rw-list');
  const menu=node('select','rw-input');menu.setAttribute('aria-label','اختيار السورة');
  const verseMenu=node('select','rw-input');verseMenu.setAttribute('aria-label','اختيار الآية');
  const jumpRow=node('div','rw-mushaf-jump');const pageInput=node('input','rw-input');pageInput.type='text';pageInput.inputMode='numeric';pageInput.maxLength=3;pageInput.setAttribute('aria-label','رقم الصفحة');pageInput.placeholder='رقم الصفحة ١–٦٠٤';
  const readNumber=s=>Number(String(s).trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const jump=()=>{const n=readNumber(pageInput.value);if(!Number.isInteger(n)||n<1||n>604){notice.textContent='اختاري رقم صفحة من ١ إلى ٦٠٤.';pageInput.focus();return;}advanced.open=false;go(n,true);};
  const jumpButton=btn('انتقال للصفحة',jump,'rw-mushaf-tool');pageInput.addEventListener('keydown',e=>{if(e.key==='Enter')jump();});
  jumpRow.append(pageInput,jumpButton);
  d.surahs.forEach(s=>{const o=node('option','',ar(s.number)+' · '+s.name+' ('+ar(s.count)+' آية)');o.value=s.number;menu.append(o);});
  function setVerseOptions(s,a){
   verseMenu.replaceChildren();
   for(let i=1;i<=d.surahs[s-1].count;i++){const o=node('option','','الآية '+ar(i));o.value=i;verseMenu.append(o);}
   verseMenu.value=a;
  }
  menu.addEventListener('change',()=>{setVerseOptions(+menu.value,1);go(pageFor(+menu.value),true,[+menu.value,1]);});
  verseMenu.addEventListener('change',()=>{go(pageFor(+menu.value,+verseMenu.value),true,[+menu.value,+verseMenu.value]);});
  search.addEventListener('input',()=>{
   const q=normalized(search.value);list.replaceChildren();if(!q)return;
   const found=d.surahs.filter(s=>normalized(s.name).includes(q)||s.number===readNumber(q));
   if(!found.length){list.append(node('p','rw-small','لم يتم العثور على سورة بهذا الاسم.'));return;}
   found.forEach(s=>list.append(btn(ar(s.number)+' · '+s.name,()=>{menu.value=s.number;setVerseOptions(s.number,1);search.value='';list.replaceChildren();advanced.open=false;go(pageFor(s.number),true,[s.number,1]);},'rw-surahpick')));
  });
  advanced.append(search,list,menu,verseMenu,jumpRow);
  const turnFeedback=node('div','rw-mushaf-tools rw-mushaf-turn-feedback');turnFeedback.setAttribute('role','status');turnFeedback.hidden=true;turnFeedback.style.display='none';
  const clearTurnFeedback=()=>{turnFeedback.replaceChildren();turnFeedback.hidden=true;turnFeedback.style.display='none';};
  const showTurnFeedback=(...children)=>{turnFeedback.replaceChildren(...children);turnFeedback.hidden=false;turnFeedback.style.removeProperty('display');};
  const reflectMode=()=>{if(viewButton){viewButton.textContent=printed?'الرجوع للنص المعتمد':'نسخة دار المعرفة الملوّنة (مختلفة)';zoomButton.hidden=rendered?!shownPrinted:!printed;}};
  controls.append(nav,advanced,notice,turnFeedback);
  cover.append(top,controls,well,lower);root.append(cover);
  const caption=node('p','rw-mushaf-caption');caption.append('حدود الصفحات حسب مصحف المدينة (٦٠٤ صفحات) من ',link('بيانات Tanzil','https://tanzil.net/docs/quran_metadata'),'؛ عرض السطور يتناسب مع حجم الشاشة، وليس صورة مطابقة للطبعة الورقية.');
  root.append(caption);
  if(facsimile){const rights=node('p','rw-mushaf-caption');rights.append('مصحف التجويد المصوّر برواية حفص عن عاصم من دار المعرفة. هذه الملفات من مرآة منشورة تنسبها إلى موقع الدار؛ تطابق كل صفحة مع المرآة المفحوصة، دون تعديل. للاستعمال الإلكتروني غير الربحي. ',link('المرآة المصدرية','https://github.com/jahedev/tajweed-quran-pages'),' • ',link('المصدر الرسمي','https://easyquran.com/en/download-pages-from-the-tajweed-quran-in-hafs-an-asim-reading/'),' • ',link('شروط الاستخدام','https://easyquran.com/ar/الأسئلة-الشائعة/'));root.append(rights);}
  source(root,d);
  let study=null,lastStudyPage=null;
  if(tadarus&&window.RamadanTadarus?.mount){
    const studyDrawer=node('details','rw-tadarus-drawer'),studyHost=node('div','rw-tadarus-host');
    studyDrawer.append(node('summary','','تدبر القرآن وتفسيره • حفظ وملاحظات'),studyHost);root.append(studyDrawer);
    function updateStudy(){
      const visible=live()&&studyDrawer.open&&!document.hidden&&!host.closest('.rn-route-hidden,[hidden]');
      if(!visible){if(study){try{study.destroy()}catch(_){}study=null;}return;}
      if(!study){
        study=window.RamadanTadarus.mount(studyHost,{preview,onNavigate:(p,k)=>{
          if(!Number.isInteger(p)||p<1||p>604)return;
          const [,s,a]=String(k||'').match(/^(\d{1,3}):(\d{1,3})$/)||[];let selection=null;
          if(s&&a&&+s>=1&&+s<=114&&+a>=1&&+a<=d.surahs[+s-1].count&&pageFor(+s,+a)===p){selection=[+s,+a];}
          go(p,true,selection).then(ok=>{if(ok&&study&&selection&&lastStudyPage?.page===p)study.selectAyah(k);});
        }});
        if(lastStudyPage){study.setPage(lastStudyPage.page,lastStudyPage.verses);}
      }
    }
    const observer=new MutationObserver(updateStudy);
    for(let el=host;el&&el instanceof Element;el=el.parentElement)observer.observe(el,{attributes:true,attributeFilter:['class','hidden']});
    studyDrawer.addEventListener('toggle',updateStudy);document.addEventListener('visibilitychange',updateStudy);
    cleanupStudy=()=>{observer.disconnect();studyDrawer.removeEventListener('toggle',updateStudy);document.removeEventListener('visibilitychange',updateStudy);if(study){try{study.destroy()}catch(_){}study=null;}};
  }
  function updateNav(n,bound=n){
   pageStatus.textContent=ar(n)+' من '+ar(604);bottomStatus.textContent=pageStatus.textContent;
   prev.disabled=prevBottom.disabled=bound<=1;next.disabled=nextBottom.disabled=bound>=604;
  }
  function bringToPage(){
   // Scroll to the sheet only if it is offscreen; lower controls stay useful
   // when finishing a long mobile page. Never hijack scrolling on initial load.
   const r=sheet.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.65)try{sheet.scrollIntoView({block:'start',behavior:'instant'});}catch(_){}
  }
  async function go(p,gesture=false,selection=null,force=false){
   if(!Number.isInteger(p)||p<1||p>604||(!force&&loading&&p===desired))return false;
   if(rendered&&p===current&&printed===shownPrinted&&!force){
    ++serial;abortPhoto();loading=false;desired=current;clearTurnFeedback();sheet.setAttribute('aria-busy','false');updateNav(current);reflectMode();
    if(selection){menu.value=selection[0];setVerseOptions(selection[0],selection[1]);}
    return true;
   }
   const old=current, usePrinted=printed, run=++serial;
   abortPhoto();desired=p;loading=true;updateNav(current,p);sheet.setAttribute('aria-busy','true');
   showTurnFeedback(node('p','rw-mushaf-note','جاري تجهيز الصفحة '+ar(p)+'…'));
   const willTurn=gesture&&rendered&&p!==old&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(gesture&&sound&&p!==old)rustle();
   try{
    const [firstS,firstA,start,end]=ranges[p-1];let lastS=firstS;
    while(lastS<114&&offsets[lastS]<end)lastS++;
    const data=await Promise.all(Array.from({length:lastS-firstS+1},(_,i)=>surah(firstS+i)));
    if(!live()||run!==serial)return;
    const frag=document.createDocumentFragment();
    const nameTop=node('div','rw-mushaf-running');nameTop.append(node('span','',data[0].name),node('span','','الصفحة '+ar(p)));
    frag.append(nameTop);
    const body=node('div','rw-mushaf-verses');
    let count=0,pageVerses=[];
    for(const s of data){
      const a=Math.max(1,start-offsets[s.number-1]+1), last=Math.min(s.verses.length,end-offsets[s.number-1]);
      if(a===1){const heading=node('h3','rw-mushaf-surah',s.name);body.append(heading);if(s.basmala)body.append(node('p','rw-mushaf-basmala',s.basmala));}
      const runText=node('div','rw-mushaf-flow');
      for(let i=a;i<=last;i++){
       const v=node('span','rw-verse-text',s.verses[i-1]);v.dataset.surah=s.number;v.dataset.ayah=i;
       runText.append(v,node('span','rw-mushaf-ayah-number',ar(i)),' ');pageVerses.push({surah:s.number,ayah:i,text:s.verses[i-1],name:s.name});count++;
      }
      body.append(runText);
    }
    if(count!==end-start)throw Error('page count mismatch');
    frag.append(body,node('div','rw-mushaf-footer',ar(p)));
    let photo=null;
    if(usePrinted){photo=await loadPhoto(p);if(!live()||run!==serial){URL.revokeObjectURL(photo.objectUrl);return;}}
    if(willTurn){
      const flip=node('div','rw-mushaf-turn'+(p<old?' rw-turn-back':''));flip.setAttribute('aria-hidden','true');well.querySelector('.rw-mushaf-turn')?.remove();well.append(flip);
      setTimeout(()=>flip.remove(),520);
    }
    releaseImage();
    sheet.classList.toggle('rw-facsimile-sheet',usePrinted);sheet.classList.remove('rw-facsimile-zoom');enlarged=false;
    if(zoomButton){zoomButton.textContent='تكبير الصفحة';zoomButton.hidden=!usePrinted;}
    if(photo){imageObjectUrl=photo.objectUrl;const frame=node('figure','rw-facsimile-frame');frame.append(photo.image);sheet.replaceChildren(frame);}
    else sheet.replaceChildren(frag);
    sheet.setAttribute('aria-busy','false');
    current=p;desired=p;rendered=true;shownPrinted=usePrinted;loading=false;clearTurnFeedback();updateNav(current);reflectMode();
    // Exposed values correspond to page start; users can navigate to any
    // ayah on this page via the index without inventing a pagination.
    const [selectedS,selectedA]=selection||[firstS,firstA];menu.value=selectedS;setVerseOptions(selectedS,selectedA);pageInput.value='';
    if(preview)notice.textContent='المعاينة: لا تحفظ موضع القراءة.';
    else notice.textContent=savePage(p)?'موضع القراءة محفوظ على جهازك.':'تعذر حفظ موضع القراءة تلقائيا.';
    lastStudyPage={page:p,verses:pageVerses};if(study){try{study.setPage(p,pageVerses);}catch(_){}}
    if(typeof onPageChange==='function')try{onPageChange({page:p,surah:firstS,ayah:firstA,startOrdinal:start,endOrdinal:end-1,preview,verses:pageVerses});}catch(_){}
    root.dispatchEvent(new CustomEvent('ramadan:mushaf-page',{bubbles:true,detail:{page:p,surah:firstS,ayah:firstA,startOrdinal:start,endOrdinal:end-1,preview,verses:pageVerses}}));
    if(gesture)bringToPage();
    return true;
   }catch(error){if(live()&&run===serial){
    loading=false;desired=current;updateNav(current);sheet.setAttribute('aria-busy','false');
    if(rendered){printed=shownPrinted;reflectMode();}
    const detail=preview&&usePrinted?' ('+(/^verified image: [a-zA-Z0-9 /:]+$/.test(error.message)?error.message:'image decode or rendering')+')':'';
    const retry=btn('حاولي مرة ثانية',()=>{printed=usePrinted;go(p,true,selection,true);},'rw-mushaf-tool');
    const fallback=facsimile&&usePrinted?[btn('اقرئي النص المعتمد بدلا من الصورة',()=>{printed=false;go(p,true,selection,true);},'rw-mushaf-tool')]:[];
    const message='تعذر تحميل الصفحة '+ar(p)+'.'+(rendered?' صفحتك الحالية ما زالت مفتوحة وموضع القراءة محفوظ.':'')+detail;
    showTurnFeedback(node('p','rw-mushaf-note',message),retry,...fallback,link('القراءة على Tanzil','https://tanzil.net/'));
    if(!rendered)sheet.replaceChildren(node('p','rw-mushaf-error','لم يتم تحميل الصفحة بعد.'));
   }return false;}
  }
  let pointer=null, listen=true;
  sheet.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.pointerType==='mouse')return;pointer={x:e.clientX,y:e.clientY,id:e.pointerId};});
  sheet.addEventListener('pointercancel',()=>pointer=null);
  sheet.addEventListener('pointerup',e=>{if(pointer?.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)go(desired+(dx>0?1:-1),true);});
  root.addEventListener('ramadan:mushaf-navigate',e=>{const n=Number(e.detail?.page);if(Number.isInteger(n)&&n>=1&&n<=604)go(n);});
  sheet.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(desired+(e.key==='ArrowLeft'?1:-1),true);}});
  updateNav(current);go(current);
 }).catch(()=>{if(live()){status.replaceChildren('تعذر تحميل فهرس المصحف. ',btn('إعادة فتح المصحف',()=>{dead=true;root.remove();closeSound();restartedCleanup=mount(host,{kind,preview,onPageChange,tadarus});}),link('قراءة القرآن على Tanzil','https://tanzil.net/'));}});

 return cleanup;
}
window.RamadanWorship=Object.freeze({mount});
})();
