(() => {
  const button = document.getElementById('installDima');
  const help = document.getElementById('installHelp');
  const panel = document.getElementById('installDimaPanel');
  let promptEvent;
  const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const refresh = () => { panel.hidden = installed(); };
  refresh();
  window.matchMedia('(display-mode: standalone)').addEventListener?.('change', refresh);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    panel.hidden = true;
  });
  button.addEventListener('click', async () => {
    if (promptEvent) {
      const event = promptEvent;
      promptEvent = null;
      try { await event.prompt(); await event.userChoice; } catch (_) {}
      refresh();
      return;
    }
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    help.textContent = ios
      ? 'افتح الموقع في Safari، ثم اضغط مشاركة واختر إضافة إلى الشاشة الرئيسية.'
      : 'من قائمة المتصفح ⋮ اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية. إذا لم يظهر الخيار، افتح الرابط بمتصفح Chrome.';
    help.hidden = false;
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Asem app installation:', error));
  }
})();
