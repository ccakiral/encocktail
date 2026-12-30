/* İnternetsiz açılış. İnternet varken her dosya önce siteden alınır, bu yüzden yeni sürüm için bir şey yapmak gerekmez.
   Ağ yoksa ya da çok yavaşsa sayfanın tamamı saklanan kopyadan açılır; yarısı eski yarısı yeni olmaz.
   Ortak kayıt (POST) buraya hiç girmez. */
const KASA = 'tezgah-1', YAZI = 'tezgah-yazi-1', BEKLE = 4000;
const DOSYA = ['./', 'panel.css', 'tarifler.js', 'tarifler-ek.js', 'cizim.js', 'bulut.js', 'fiyatlar.js', 'mutfak.js', 'defter.js', 'hesaplayici.js', 'panel.js', 'tezgah.webmanifest', 'simge-180.png', 'simge-192.png'];
const eskiden = new Set(); /* kopyadan açılan sayfalar */

/* yazı tipleri CORS ile alınır ki PNG hazırlarken de kullanılabilsin */
async function yazi(url) {
  const k = await caches.open(YAZI), v = await k.match(url, { ignoreVary: true }); if (v) return v;
  const y = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (y.ok) await k.put(url, y.clone()); return y;
}
async function yaziHazirla(html) {
  const css = html.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)?.[0].replace(/&amp;/g, '&'); if (!css) return;
  const m = await (await yazi(css)).text();
  await Promise.all(m.split('@font-face').filter(p => /U\+0000-00FF|U\+0100-/.test(p)).map(p => p.match(/url\((https:[^)]+)\)/)?.[1]).filter(Boolean).map(yazi));
}
addEventListener('install', e => e.waitUntil((async () => {
  const k = await caches.open(KASA); await k.addAll(DOSYA.map(d => new Request(d, { cache: 'reload' })));
  await yaziHazirla(await (await k.match('./')).text()).catch(() => { }); await skipWaiting();
})()));
addEventListener('activate', e => e.waitUntil((async () => {
  for (const a of await caches.keys()) if (a.startsWith('tezgah-') && a !== KASA && a !== YAZI) await caches.delete(a);
  await clients.claim();
})()));

const sakla = async (istek, y) => { if (y.ok && y.type === 'basic') await (await caches.open(KASA)).put(istek, y); };
const kopya = async istek => (await caches.open(KASA)).match(istek, { ignoreSearch: true });
const sureli = p => new Promise((t, r) => { const s = setTimeout(() => r(new Error('yavas')), BEKLE); p.then(y => { clearTimeout(s); t(y); }, h => { clearTimeout(s); r(h); }); });

async function sayfa(e) {
  const ag = fetch(e.request); ag.catch(() => { });
  try { const y = await sureli(ag); if (y.status >= 500) throw 0; e.waitUntil(sakla('./', y.clone())); return y; }
  catch { const v = await kopya('./'); if (!v) return ag; if (e.resultingClientId) eskiden.add(e.resultingClientId); return v; }
}
async function dosya(e) {
  const v = await kopya(e.request); if (v && eskiden.has(e.clientId)) return v;
  try { const y = await (v ? sureli(fetch(e.request)) : fetch(e.request)); if (y.ok) e.waitUntil(sakla(e.request, y.clone())); return y.ok || !v ? y : v; }
  catch (h) { if (v) return v; throw h; }
}
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(yazi(r.url));
  if (u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  e.respondWith(r.mode === 'navigate' ? sayfa(e) : dosya(e));
});
