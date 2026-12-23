
const cfg = window.APP_CONFIG || {};

const configured =
  cfg.SUPABASE_URL?.startsWith("https://") &&
  cfg.SUPABASE_ANON_KEY &&
  cfg.SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

const db = configured
  ? window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_ANON_KEY
    )
  : null;

const $ = id => document.getElementById(id);

let currentFeeling = null;
let currentEntries = [];
let currentIndex = 0;

// المربعات الأربعة والإيموجي
const feelingOrder = [
  "حزينة",
  "متضايقة",
  "ضايعة",
  "رسالة من المستقبل"
];

const captions = {"حزينة":"لما قلبك يكون ثقيل","متضايقة":"لما الدنيا تضيق عليكي","ضايعة":"لما تحتاجي تلاقي طريقك","رسالة من المستقبل":"من أيامنا اللي لسه جاية"};
const icons = {
  "حزينة": "🥀",
  "متضايقة": "💗",
  "ضايعة": "🦋",
  "رسالة من المستقبل": "🔮"
};

// الاسم الجديد مع الحفاظ على معرف الشعور القديم
function displayFeelingTitle(title) {
  if (title === "مخنوقة") return "متضايقة";
  return title;
}

function showSetup() {
  $("feelings").innerHTML =
    '<p class="muted">لم يتم إعداد الاتصال بقاعدة البيانات. راجع ملف config.js.</p>';
}

async function init() {
  if (!db) {
    showSetup();
    return;
  }

  const { data, error } = await db
    .from("feelings")
    .select("id,title,sort_order,active")
    .order("sort_order");

  if (error) {
    console.error("Feelings error:", error);
    $("feelings").innerHTML =
      '<p class="muted">تعذّر تحميل المشاعر. تحقق من صلاحيات القراءة في Supabase.</p>';
    return;
  }

  $("feelings").innerHTML = "";

  // اختيار الأربعة المطلوبة فقط
  const selectedFeelings = [];

  feelingOrder.forEach(name => {
    const feeling = (data || []).find(f =>
      displayFeelingTitle(f.title) === name
    );

    if (feeling) selectedFeelings.push(feeling);
  });

  if (!selectedFeelings.length) {
    $("feelings").innerHTML =
      '<p class="muted">لا توجد مشاعر مفعّلة حالياً.</p>';
    return;
  }

  selectedFeelings.forEach(f => {
    const label = displayFeelingTitle(f.title);

    const b = document.createElement("button");
    b.className = "feeling-btn";

    const icon = document.createElement("span");
    icon.className = "feeling-icon";
    icon.textContent = icons[label];

    b.dataset.feeling=label;
    icon.textContent="";
    icon.setAttribute("aria-hidden","true");
    const title=document.createElement("strong");title.className="feeling-title";title.textContent=label;
    const hint=document.createElement("span");hint.className="feeling-hint";hint.textContent=captions[label]||"";
    const copy=document.createElement("span");copy.className="feeling-copy";copy.append(title,hint);
    b.append(icon,copy);
    const action=document.createElement("span");action.className="feeling-action";action.textContent="افتحي الرسالة";b.append(action);

    b.onclick = () => openFeeling(f);

    $("feelings").appendChild(b);
  });
}

async function openFeeling(f) {
  currentFeeling = f;

  const { data, error } = await db
    .from("messages")
    .select("id,verse,surah,verse_number,personal_message,position")
    .eq("feeling_id", f.id)
    .order("position");

  if (error) {
    console.error("Messages error:", error);
    alert("صار خطأ بتحميل الرسائل. تحقق من صلاحيات Supabase.");
    return;
  }

  const future = window.DimaLetters.isFuture(f.title);
  $("verseCard").classList.toggle("hidden", future);
  $("messageView").classList.toggle("future-view", future);
  $("letterLabel").textContent=future?"من عاصم إلك.. من المستقبل":"ومنّي إلك";
  currentEntries = window.DimaLetters.complete(data || [], f.title)
    .map(x => ({
      id: x.id,
      slot: x.position,
      verse_text: x.verse,
      verse_ref: window.VerseReference.format(x.surah, x.verse_number, " - "),
      message: x.personal_message
    }));

  if (!currentEntries.length) {
    alert("لسه ما في رسائل مكتملة بهذا الشعور. ارجعي قريباً ♡");
    return;
  }

 
const key = "diema_progress_" + f.id;
const saved = localStorage.getItem(key);

if (saved === null) {
  currentIndex = 0;
} else {
  const previous=Number(saved); currentIndex=Number.isInteger(previous)&&previous>=0?(previous+1)%currentEntries.length:0;
}

localStorage.setItem(key, String(currentIndex));

  $("feelingsView").classList.add("hidden");
  $("messageView").classList.remove("hidden");

  $("feelingLabel").textContent =
    displayFeelingTitle(f.title);

  renderEntry();
}

function renderEntry() {
  const e = currentEntries[currentIndex];

  $("verseText").textContent = e.verse_text || "";
  $("verseRef").textContent = window.DimaLetters.isFuture(currentFeeling?.title) ? "" : window.VerseReference.cleanDuplicateOne(e.verse_ref);
  $("personalMessage").textContent = e.message;

  $("progressText").textContent =
    `رسالتك ${currentIndex + 1} من ${currentEntries.length}`;

  $("progressFill").style.width =
    ((currentIndex + 1) / currentEntries.length * 100) + "%";
}

$("nextBtn").onclick = () => {
  if (!currentFeeling || !currentEntries.length) return;

  const key = "diema_progress_" + currentFeeling.id;

  if (currentIndex < currentEntries.length - 1) {
    currentIndex++;
  } else {
    currentIndex = 0;
  }

  localStorage.setItem(key, String(currentIndex));
  renderEntry();
};

$("backBtn").onclick = () => {
  $("messageView").classList.add("hidden");
  $("feelingsView").classList.remove("hidden");

  currentFeeling = null;
  currentEntries = [];
  currentIndex = 0;
};

const envelopeButton=$("openEnvelope");
const secretLetter=$("secretLetter");
function toggleEnvelope(){
  const opened=envelopeButton.getAttribute("aria-expanded")==="true";
  envelopeButton.setAttribute("aria-expanded",String(!opened));
  $("envelopeVisual").classList.toggle("is-open",!opened);
  secretLetter.hidden=opened;
  $("envelopeHint").textContent=opened?"افتحي الظرف":"سكري الظرف";
}
envelopeButton.addEventListener("click",toggleEnvelope);
$("brandEnvelope").addEventListener("click",()=>{
  if(!$("messageView").classList.contains("hidden")) $("backBtn").click();
  if(envelopeButton.getAttribute("aria-expanded")!=="true") toggleEnvelope();
  $("envelopeVisual").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
});
init();
