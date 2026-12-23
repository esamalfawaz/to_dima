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
      ? 'افتحي الموقع في Safari، ثم اضغطي مشاركة واختاري إضافة إلى الشاشة الرئيسية.'
      : 'من قائمة المتصفح ⋮ اختاري تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية. إذا لم يظهر الخيار، افتحي الرابط بمتصفح Chrome.';
    help.hidden = false;
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('App installation:', error));
  }
})();
