// Futinnova — تطبيق زيارات المناديب: يخلي التطبيق يفتح من غير نت
const CACHE = 'futinnova-visits-v2.1.2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './IMG-20261206-WA0015.jpg', './IMG-20261206-WA0016.jpg'];
const FB = ['firebase-app.js', 'firebase-firestore.js', 'firebase-auth.js'].map(f => 'https://www.gstatic.com/firebasejs/10.12.2/' + f);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => Promise.all(FB.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // اتصالات Firebase نفسها (بيانات/دخول) لا تُخزّن هنا — Firestore عنده كاش خاص بيه
  if (/firestore\.googleapis|identitytoolkit|securetoken|googleapis\.com\/(?!css)/.test(u.href) && !u.href.includes('fonts.googleapis')) return;
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('/index.html');
  if (isPage) {
    // الصفحة: من النت الأول (عشان التحديثات توصل)، ولو مفيش نت من الكاش
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  if (u.origin === location.origin || u.hostname === 'www.gstatic.com' || u.hostname.includes('fonts.g')) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })));
  }
});
