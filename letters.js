(() => {
"use strict";
const $ = id => document.getElementById(id);
const book = $("letterBook"), cover = $("openLetterBook"), pages = $("letterPages");
const title = $("letterTitle"), body = $("letterBody"), send = $("sendLetter"), status = $("letterStatus");
let sending = false;
cover.addEventListener("click", () => {
  book.classList.add("open");
  cover.setAttribute("aria-expanded", "true");
  cover.tabIndex = -1;
  pages.inert = false;
  $("closeLetterBook").focus({preventScroll:true});
});
$("closeLetterBook").addEventListener("click", () => {
  if (sending) return;
  book.classList.remove("open");
  cover.setAttribute("aria-expanded", "false");
  cover.tabIndex = 0;
  pages.inert = true;
  cover.focus({preventScroll:true});
});
$("letterForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (sending) return;
  const text = body.value.trim();
  if (!text) {status.textContent = "اكتبي رسالتك قبل الإرسال.";body.focus();return;}
  const config = window.APP_CONFIG || {};
  const url = config.SUPABASE_URL, key = config.SUPABASE_ANON_KEY;
  if (!url || !key) {status.textContent = "الإرسال مش متاح حاليا. جربي بعد شوي.";return;}
  sending = true;
  send.disabled = true; title.readOnly = true; body.readOnly = true;
  status.textContent = "جاري إرسال رسالتك ...";
  try {
    const response = await fetch(url + "/rest/v1/dima_letters_to_asem", {
      method: "POST",
      credentials: "omit",
      headers: {"apikey": key, "Content-Type": "application/json", "Prefer": "return=minimal"},
      body: JSON.stringify({ title: title.value.trim(), body: text })
    });
    if (!response.ok) throw new Error("Send failed");
    title.value = "";
    body.value = "";
    status.textContent = "وصلت رسالتك لعاصم ❤️";
  } catch (error) {
    status.textContent = "ما قدرنا نأكد وصول الرسالة. كتابتك لسه موجودة، تأكدي من اتصالك وجربي مرة ثانية.";
  } finally {
    sending = false;send.disabled = false;title.readOnly = false;body.readOnly = false;
  }
});
window.addEventListener("beforeunload", event => {
  if (title.value.trim() || body.value.trim() || sending) {event.preventDefault();event.returnValue="";}
});
})();