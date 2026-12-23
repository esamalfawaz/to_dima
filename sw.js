// Network-first navigation; no personal content, requests or journals are cached.
const scope = new URL(self.registration.scope);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  event.respondWith(fetch(request).catch(() => new Response(
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>إلى ديما</title><body style="background:#290f19;color:#fff5e9;text-align:center;font-family:Tahoma,sans-serif;padding:50px 15px"><h1>ديما ♡</h1><p>يبدو ان اتصال الإنترنت انقطع. اتصلي بالإنترنت وافتحي التطبيق من جديد.</p><a style="color:#eac99d" href="'+ scope.href +'">العودة للبيت الدافي</a></body></html>',
    {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});
