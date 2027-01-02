(() => {
'use strict';
const base = new URL('.', document.currentScript?.src || location.href);
const promises = new Map();
const get = file => {
  if (!/^ramadan-quran-v1(?:-[1-5])?\.json$/.test(file)) return Promise.reject(new Error('invalid filename'));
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
function mount(host, {kind='quran', preview=false}={}) {
 if(!(host instanceof Element))throw new TypeError('host required');
 const root=node('section','rw-module');root.dir='rtl';root.lang='ar';host.append(root);
 let dead=false, restartedCleanup=null;
 const live=()=>!dead&&root.isConnected;
 const cleanup=()=>{dead=true;root.remove();if(restartedCleanup){restartedCleanup();restartedCleanup=null;}};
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
 root.append(node('p','rw-lead','اقرئي على راحتك، وافتحي أي سورة أو اختاري وردا قصيرا. لا يوجد تتبع لقراءتك.'));
 const status=node('p','rw-small','جار تحميل فهرس السور…');status.setAttribute('role','status');root.append(status);
 let serial=0;
 index().then(d=>{
  if(!live())return;
  status.remove();
  const controls=node('div','rw-card rw-controls'), list=node('div','rw-list'), textArea=node('div','rw-reading');
  const search=node('input','rw-input');search.type='search';search.placeholder='ابحثي باسم السورة';search.setAttribute('aria-label','ابحثي باسم السورة');
  const menu=node('select','rw-input');menu.setAttribute('aria-label','اختيار السورة');
  const start=node('select','rw-input');start.setAttribute('aria-label','بداية القراءة');
  const length=node('select','rw-input');length.setAttribute('aria-label','عدد الآيات');
  [['all','حتى آخر السورة'],['5','٥ آيات'],['10','١٠ آيات'],['20','٢٠ آية']].forEach(([v,label])=>{const o=node('option','',label);o.value=v;length.append(o);});
  let current=1, selected=null;
  function updateList(){
    const q=normalized(search.value);const matches=d.surahs.filter(s=>!q||normalized(s.name).includes(q)||s.number.toString()===q);
    list.replaceChildren();
    if(!matches.length)list.append(node('p','rw-small','لم يتم العثور على سورة بهذا الاسم.'));
    else matches.forEach(s=>{const b=btn(ar(s.number)+' · '+s.name,()=>{menu.value=s.number;load(s.number);search.value='';list.replaceChildren();advanced.open=false;},'rw-surahpick');list.append(b);});
  }
  search.addEventListener('input',()=>{if(search.value.trim())updateList();else list.replaceChildren();});
  d.surahs.forEach(s=>{const o=node('option','',ar(s.number)+' · '+s.name+' ('+ar(s.count)+' آية)');o.value=s.number;menu.append(o);});
  const nav=node('div','rw-tabs');
  const prev=btn('السورة السابقة',()=>{if(current>1)load(current-1);});
  const next=btn('السورة التالية',()=>{if(current<114)load(current+1);});
  nav.append(prev,next);
  const options=node('div','rw-options');options.append(start,length);
  const advanced=node('details','rw-advanced');advanced.append(node('summary','','بحث واختيار ورد قصير'),search,list,node('p','rw-small','اختاري موضع البداية وعدد الآيات من هذه السورة.'),options);
  controls.append(menu,nav,advanced);
  root.append(controls,textArea);
  function render(){
      if(!selected||!live())return;
      const first=Math.max(1,Number(start.value)||1);
      const count=length.value==='all'?selected.verses.length: Number(length.value);
      const last=Math.min(selected.verses.length,first+count-1);
      textArea.replaceChildren(node('h3','rw-read-title',selected.name),node('p','rw-small','الآيات '+ar(first)+' – '+ar(last)+' من '+ar(selected.verses.length)));
      if(first===1 && selected.basmala)textArea.append(node('p','rw-basmala',selected.basmala));
      const flow=node('div','rw-verses');
      for(let i=first;i<=last;i++) {
         const verse=node('span','rw-verse-text',selected.verses[i-1]);
         flow.append(verse,node('span','rw-number',ar(i)),' ');
      }
      textArea.append(flow);
  }
  async function load(n,verse=1){
     const run=++serial;current=n;menu.value=n;selected=null;prev.disabled=n===1;next.disabled=n===114;
     start.disabled=true;length.disabled=true;textArea.replaceChildren(node('p','rw-small','جار تحميل السورة…'));
     try {
       const s=await surah(n);if(!live()||serial!==run)return;
       selected=s;start.replaceChildren();
       s.verses.forEach((_,i)=>{const o=node('option','', 'من الآية '+ar(i+1));o.value=i+1;start.append(o);});
       start.value=Math.min(verse,s.verses.length);start.disabled=false;length.disabled=false;render();
     }catch(e){if(live()&&serial===run)textArea.replaceChildren(node('p','rw-small','تعذر تحميل السورة. تحققي من الاتصال.'),btn('إعادة المحاولة',()=>load(n,verse)),link('قراءة القرآن على Tanzil','https://tanzil.net/'));}
  }
  menu.addEventListener('change',()=>load(+menu.value));start.addEventListener('change',render);length.addEventListener('change',render);
  source(root,d);
  load(1);
 }).catch(()=>{if(live()){status.replaceChildren('تعذر تحميل فهرس القرآن. ',btn('إعادة فتح القارئ',()=>{dead=true;root.remove();restartedCleanup=mount(host,{kind,preview});}),link('قراءة القرآن على Tanzil','https://tanzil.net/'));}});
 return cleanup;
}
window.RamadanWorship=Object.freeze({mount});
})();
