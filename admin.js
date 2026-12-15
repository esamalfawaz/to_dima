
const cfg = window.APP_CONFIG || {};

const configured =
  cfg.SUPABASE_URL?.startsWith("https://") &&
  cfg.SUPABASE_ANON_KEY &&
  cfg.SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

const db = configured
  ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
  : null;

const $ = id => document.getElementById(id);

let feelings = [];
let selected = null;

const setStatus = message => {
  $("adminStatus").textContent = message || "";
};

const setLoginStatus = message => {
  $("loginStatus").textContent = message || "";
};

// تسجيل الدخول
$("emailForm").onsubmit = async event => {
  event.preventDefault();

  if (!db) {
    setLoginStatus("تأكد من إعداد ملف config.js.");
    return;
  }

  const email = $("emailInput").value.trim();

  const { error } = await db.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: location.origin + location.pathname
    }
  });

  setLoginStatus(
    error ? error.message : "تم إرسال رمز التحقق إلى إيميلك."
  );

  if (!error) {
    $("otpForm").classList.remove("hidden");
  }
};

// تأكيد رمز الدخول
$("otpForm").onsubmit = async event => {
  event.preventDefault();

  const { error } = await db.auth.verifyOtp({
    email: $("emailInput").value.trim(),
    token: $("otpInput").value.trim(),
    type: "email"
  });

  if (error) {
    setLoginStatus(error.message);
    return;
  }

  await showAdmin();
};

// تسجيل الخروج
$("logoutBtn").onclick = async () => {
  await db.auth.signOut();
  location.reload();
};

// التحقق من صلاحية المدير
async function showAdmin() {
  const { data: { user }, error: userError } = await db.auth.getUser();

  if (userError || !user) {
    setLoginStatus("تعذر التحقق من تسجيل الدخول. حاول مرة ثانية.");
    return;
  }

  const { data: admin, error } = await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    setLoginStatus("تعذر التحقق من صلاحيات المدير: " + error.message);
    return;
  }

  if (!admin) {
    setLoginStatus("هذا الحساب غير مضاف كمدير في جدول admin_users.");
    await db.auth.signOut();
    return;
  }

  $("loginPanel").classList.add("hidden");
  $("adminPanel").classList.remove("hidden");

  await loadFeelings();
}

// تحميل المشاعر
async function loadFeelings() {
  const { data, error } = await db
    .from("feelings")
    .select("id,title,active,sort_order")
    .order("sort_order", { ascending: true });

  if (error) {
    setStatus("تعذر تحميل المشاعر: " + error.message);
    return;
  }

  feelings = data || [];

  if (selected) {
    selected = feelings.find(item => item.id === selected.id) || null;
  }

  renderFeelings();

  if (selected) {
    updateEditorButtons();
    await renderEntries();
  }
}

// عرض قائمة المشاعر
function renderFeelings() {
  $("adminFeelings").innerHTML = "";

  feelings.forEach(feeling => {
    const button = document.createElement("button");

    button.className =
      "feeling-admin" +
      (selected?.id === feeling.id ? " active" : "");

    button.textContent =
      feeling.title + (feeling.active ? "" : " (مخفي)");

    button.onclick = async () => {
      selected = feeling;

      $("editorHeading").textContent = feeling.title;
      $("emptyEditor").classList.add("hidden");
      $("entriesEditor").classList.remove("hidden");

      updateEditorButtons();
      renderFeelings();
      await renderEntries();
    };

    $("adminFeelings").appendChild(button);
  });
}

// إضافة شعور جديد
$("addFeelingBtn").onclick = async () => {
  const title = prompt("اكتب اسم الشعور الجديد:");

  if (!title?.trim()) return;

  const nextOrder = feelings.length
    ? Math.max(...feelings.map(item => Number(item.sort_order) || 0)) + 1
    : 1;

  const { data, error } = await db
    .from("feelings")
    .insert({
      title: title.trim(),
      sort_order: nextOrder,
      active: true
    })
    .select()
    .single();

  if (error) {
    setStatus("تعذرت إضافة الشعور: " + error.message);
    return;
  }

  selected = data;

  await loadFeelings();

  $("editorHeading").textContent = selected.title;
  $("entriesEditor").classList.remove("hidden");
  $("emptyEditor").classList.add("hidden");

  await renderEntries();
  setStatus("تمت إضافة الشعور بنجاح ❤️");
};

// زر تعديل الاسم
const renameButton = document.createElement("button");
renameButton.type = "button";
renameButton.className = "outline-btn";
renameButton.textContent = "تعديل الاسم";
$("deleteFeelingBtn").before(renameButton);

renameButton.onclick = async () => {
  if (!selected) return;

  const newTitle = prompt("اكتب الاسم الجديد:", selected.title);

  if (!newTitle?.trim() || newTitle.trim() === selected.title) return;

  const { error } = await db
    .from("feelings")
    .update({ title: newTitle.trim() })
    .eq("id", selected.id);

  if (error) {
    setStatus("تعذر تعديل الاسم: " + error.message);
    return;
  }

  selected.title = newTitle.trim();

  await loadFeelings();

  $("editorHeading").textContent = selected.title;
  setStatus("تم تعديل اسم الشعور ❤️");
};

// إخفاء الشعور أو إظهاره
function updateEditorButtons() {
  if (!selected) return;

  $("deleteFeelingBtn").classList.remove("hidden");
  $("deleteFeelingBtn").textContent =
    selected.active ? "إخفاء الشعور" : "إظهار الشعور";
}

$("deleteFeelingBtn").onclick = async () => {
  if (!selected) return;

  const newActive = !selected.active;

  const question = newActive
    ? "إظهار هذا الشعور للزائرة؟"
    : "إخفاء هذا الشعور؟ رسائله ستبقى محفوظة.";

  if (!confirm(question)) return;

  const { error } = await db
    .from("feelings")
    .update({ active: newActive })
    .eq("id", selected.id);

  if (error) {
    setStatus("تعذر تحديث الشعور: " + error.message);
    return;
  }

  selected.active = newActive;

  await loadFeelings();
  updateEditorButtons();

  setStatus(
    newActive
      ? "تم إظهار الشعور ❤️"
      : "تم إخفاء الشعور. رسائله محفوظة ❤️"
  );
};

// تحويل مرجع الآية إلى اسم السورة ورقم الآية
function parseReference(reference) {
  const text = reference.trim();

  const match = text.match(
    /^(.*?)\s*[:：،,]\s*(?:الآية\s*)?(\d+)\s*$/
  );

  if (!match) {
    return {
      surah: text,
      verse_number: 1
    };
  }

  return {
    surah: match[1].trim(),
    verse_number: Number(match[2])
  };
}

// تجهيز مرجع الآية للعرض
function formatReference(entry) {
  const surah = entry.surah || "";
  const number = entry.verse_number;

  if (surah && number) {
    return `${surah}، الآية ${number}`;
  }

  return surah;
}

// تحميل رسائل الشعور
async function renderEntries() {
  if (!selected) return;

  const { data, error } = await db
    .from("messages")
    .select("id,feeling_id,position,verse,surah,verse_number,personal_message")
    .eq("feeling_id", selected.id)
    .order("position", { ascending: true });

  if (error) {
    setStatus("تعذر تحميل الرسائل: " + error.message);
    return;
  }

  const map = new Map(
    (data || []).map(entry => [Number(entry.position), entry])
  );

  $("entriesList").innerHTML = "";

  for (let position = 1; position <= 20; position++) {
    const entry = map.get(position) || {
      id: null,
      position,
      verse: "",
      surah: "",
      verse_number: "",
      personal_message: ""
    };

    const card = document.createElement("div");
    card.className = "entry-card";

    card.innerHTML = `
      <div class="entry-card-head">
        <strong>الخانة ${position} من 20</strong>
        <span class="muted small">${entry.id ? "محفوظة" : "فارغة"}</span>
      </div>

      <div class="entry-fields">
        <label>
          الآية الكريمة
          <input class="verse-input" maxlength="1500"
            placeholder="اكتب نص الآية كما هو من المصحف">
        </label>

        <label>
          مرجع الآية
          <input class="ref-input" maxlength="150"
            placeholder="مثال: سورة الشرح، الآية 5">
        </label>

        <label class="wide">
          رسالتك لديما التي تربط الآية فيها
          <textarea class="message-input" maxlength="3000"
            placeholder="اكتب كلماتك أنت..."></textarea>
        </label>
      </div>

      <div class="entry-actions">
        <button class="delete-entry" type="button">مسح الخانة</button>
        <button class="save-entry" type="button">حفظ الخانة</button>
      </div>
    `;

    card.querySelector(".verse-input").value = entry.verse || "";
    card.querySelector(".ref-input").value = formatReference(entry);
    card.querySelector(".message-input").value =
      entry.personal_message || "";

    card.querySelector(".save-entry").onclick = () =>
      saveEntry(entry, card);

    card.querySelector(".delete-entry").onclick = () =>
      clearEntry(entry);

    $("entriesList").appendChild(card);
  }
}

// حفظ رسالة
async function saveEntry(oldEntry, card) {
  const verse = card.querySelector(".verse-input").value.trim();
  const reference = card.querySelector(".ref-input").value.trim();
  const personalMessage =
    card.querySelector(".message-input").value.trim();

 const isFuture = selected.title.includes("المستقبل");

if (!personalMessage) {
  setStatus("اكتب رسالتك قبل الحفظ.");
  return;
}

if (!isFuture && (!verse || !reference)) {
  setStatus("اكتب الآية والمرجع ورسالتك قبل الحفظ.");
  return;
}


let parsed = {
  surah: null,
  verse_number: null
};

if (!isFuture) {
  parsed = parseReference(reference);

  if (
    !parsed.surah ||
    !Number.isInteger(parsed.verse_number) ||
    parsed.verse_number < 1
  ) {
    setStatus("اكتب مرجعاً صحيحاً مثل: التوبة: 40");
    return;
  }
}

const payload = {
  feeling_id: selected.id,
  position: oldEntry.position,
  verse: isFuture ? null : verse,
  surah: isFuture ? null : parsed.surah,
  verse_number: isFuture ? null : parsed.verse_number,
  personal_message: personalMessage
};


  if (
    !parsed.surah ||
    !Number.isInteger(parsed.verse_number) ||
    parsed.verse_number < 1
  ) {
    setStatus("اكتب مرجعاً صحيحاً مثل: التوبة: 40");
    return;
  }

  const payload = {
    feeling_id: selected.id,
    position: oldEntry.position,
    verse,
    surah: parsed.surah,
    verse_number: parsed.verse_number,
    personal_message: personalMessage
  };

  let result;

  if (oldEntry.id) {
    result = await db
      .from("messages")
      .update(payload)
      .eq("id", oldEntry.id);
  } else {
    result = await db
      .from("messages")
      .insert(payload);
  }

  if (result.error) {
    setStatus("تعذر حفظ الخانة: " + result.error.message);
    return;
  }

  setStatus(`تم حفظ الخانة ${oldEntry.position} ❤️`);
  await renderEntries();
}

// مسح رسالة من خانة محددة بعد التأكيد
async function clearEntry(entry) {
  if (!entry.id) {
    setStatus("هذه الخانة فارغة أصلاً.");
    return;
  }

  if (!confirm("هل أنت متأكد من مسح الآية والرسالة من هذه الخانة؟")) {
    return;
  }

  const { error } = await db
    .from("messages")
    .delete()
    .eq("id", entry.id);

  if (error) {
    setStatus("تعذر مسح الخانة: " + error.message);
    return;
  }

  setStatus(`تم مسح الخانة ${entry.position}.`);
  await 
async function renderEntries() {
  if (!selected) return;

  const isFuture = selected.title.includes("المستقبل");

  const { data, error } = await db
    .from("messages")
    .select("id,feeling_id,position,verse,surah,verse_number,personal_message")
    .eq("feeling_id", selected.id)
    .order("position", { ascending: true });

  if (error) {
    setStatus("تعذر تحميل الرسائل: " + error.message);
    return;
  }

  const map = new Map(
    (data || []).map(entry => [Number(entry.position), entry])
  );

  $("entriesList").innerHTML = "";

  for (let position = 1; position <= 20; position++) {
    const entry = map.get(position) || {
      id: null,
      position,
      verse: "",
      surah: "",
      verse_number: "",
      personal_message: ""
    };

    const card = document.createElement("div");
    card.className = "entry-card";

    card.innerHTML = `
      <div class="entry-card-head">
        <strong>الخانة ${position} من 20</strong>
        <span class="muted small">${entry.id ? "محفوظة" : "فارغة"}</span>
      </div>

      <div class="entry-fields">
        ${
          isFuture
            ? `
              <label class="wide">
                رسالتك من المستقبل لديما ❤️
                <textarea class="message-input" maxlength="3000"
                  placeholder="اكتب أي كلام حلو بدك ياه..."></textarea>
              </label>
            `
            : `
              <label>
                الآية الكريمة
                <input class="verse-input" maxlength="1500"
                  placeholder="اكتب نص الآية كما هو من المصحف">
              </label>

              <label>
                مرجع الآية
                <input class="ref-input" maxlength="150"
                  placeholder="مثال: سورة الشرح، الآية 5">
              </label>

              <label class="wide">
                رسالتك لديما التي تربط الآية فيها
                <textarea class="message-input" maxlength="3000"
                  placeholder="اكتب كلماتك أنت..."></textarea>
              </label>
            `
        }
      </div>

      <div class="entry-actions">
        <button class="delete-entry" type="button">مسح الخانة</button>
        <button class="save-entry" type="button">حفظ الخانة</button>
      </div>
    `;

    if (!isFuture) {
      card.querySelector(".verse-input").value = entry.verse || "";
      card.querySelector(".ref-input").value = formatReference(entry);
    }

    card.querySelector(".message-input").value =
      entry.personal_message || "";

    card.querySelector(".save-entry").onclick = () =>
      
async function saveEntry(oldEntry, card) {
  const isFuture = selected.title.includes("المستقبل");

  const personalMessage =
    card.querySelector(".message-input").value.trim();

  if (!personalMessage) {
    setStatus("اكتب رسالتك قبل الحفظ.");
    return;
  }

  let verse = "";
  let surah = "";
  let verse_number = null;

  if (!isFuture) {
    verse = card.querySelector(".verse-input").value.trim();
    const reference = card.querySelector(".ref-input").value.trim();

    if (!verse || !reference) {
      setStatus("اكتب الآية والمرجع ورسالتك قبل الحفظ.");
      return;
    }

    const parsed = parseReference(reference);

    if (
      !parsed.surah ||
      !Number.isInteger(parsed.verse_number) ||
      parsed.verse_number < 1
    ) {
      setStatus("اكتب مرجعاً صحيحاً مثل: التوبة: 40");
      return;
    }

    surah = parsed.surah;
    verse_number = parsed.verse_number;
  }

  const payload = {
    feeling_id: selected.id,
    position: oldEntry.position,
    verse,
    surah,
    verse_number,
    personal_message: personalMessage
  };

  let result;

  if (oldEntry.id) {
    result = await db
      .from("messages")
      .update(payload)
      .eq("id", oldEntry.id);
  } else {
    result = await db
      .from("messages")
      .insert(payload);
  }

  if (result.error) {
    setStatus("تعذر حفظ الخانة: " + result.error.message);
    return;
  }

  setStatus(`تم حفظ الخانة ${oldEntry.position} ❤️`);
  await renderEntries();
}


    card.querySelector(".delete-entry").onclick = () =>
      clearEntry(entry);

    $("entriesList").appendChild(card);
  }
}

}

// تشغيل لوحة الإدارة
async function boot() {
  if (!db) {
    setLoginStatus("تأكد من إعداد Supabase في ملف config.js.");
    return;
  }

  const { data: { session }, error } = await db.auth.getSession();

  if (error) {
    setLoginStatus(error.message);
    return;
  }

  if (session) {
    await showAdmin();
  }
}

boot();
