/* One Piece Wiki — кеш для повторных заходов и работы без сети.
   Положи рядом с index.html (корень сайта). Пуши живут отдельно, в firebase-messaging-sw.js.
   v2: страница всегда проверяется на сервере (no-cache), а не берётся из HTTP-кеша браузера;
   старый кеш страниц (wk-page-v2) сбрасывается при установке. */
const PAGE = 'wk-page-v3', IMG = 'wk-img-v1', STATIC = 'wk-static-v1';
const KEEP = [PAGE, IMG, STATIC];
const IMG_LIMIT = 900;
const WAIT = 9000;

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.indexOf('wk-') === 0 && KEEP.indexOf(n) < 0).map((n) => caches.delete(n)));
    await pageTidy();
    await self.clients.claim();
  })());
});

async function trim(cache, limit) {
  const keys = await cache.keys();
  if (keys.length > limit) await Promise.all(keys.slice(0, keys.length - limit).map((k) => cache.delete(k)));
}

/* страница: сначала сеть, с обязательной проверкой на сервере.
   v4 (1919): проверяем по метке своей копии (If-None-Match / If-Modified-Since) — ответ 304 приходит без тела,
   и страница отдаётся из кеша сервис-воркера сразу, не завися от маленького HTTP-кеша телефона.
   Свежая страница отдаётся потоком, а в кеш пишется фоном (раньше страница ждала, пока все 7 МБ лягут в кеш).
   Копия одна на путь, без параметров адреса.
   Если сеть отвечает дольше 9 секунд или не отвечает, показываем кеш, но запрос не бросаем:
   когда свежая версия догрузится, она ляжет в кеш и страница получит сообщение wk-update. */
function pageKey(req) { const u = new URL(req.url); return u.origin + u.pathname; }
async function page(req, evt) {
  // v1919: проверка версии читает только начало страницы (Range) — пропускаем её в сеть как есть.
  if (req.headers.has('range')) return fetch(req);
  // v1290: storage failures must not prevent a fresh network page from loading.
  let cache = null, old = null;
  const key = pageKey(req);
  try {
    cache = await caches.open(PAGE);
    old = (await cache.match(key)) || (await cache.match(req, { ignoreSearch: true })) || (await cache.match('./')) || (await cache.match('index.html'));
  } catch (_) {}
  const oldEtag = old ? (old.headers.get('etag') || '') : '', oldLm = old ? (old.headers.get('last-modified') || '') : '';
  const oldTag = oldEtag || oldLm || (old ? old.headers.get('content-length') || '' : '');
  const headers = {};
  if (oldEtag) headers['If-None-Match'] = oldEtag; else if (oldLm) headers['If-Modified-Since'] = oldLm;
  const net = fetch(req.url, { headers: headers, cache: 'no-store', credentials: 'same-origin', redirect: 'follow' }).then((res) => {
    if (res && res.status === 304 && old) return { res: old, same: true };
    if (cache && res && res.ok && res.status === 200) {
      const w = cache.put(key, res.clone()).catch(() => {});
      if (evt && evt.waitUntil) evt.waitUntil(w);
    }
    return { res: res, same: false };
  });
  let timeout;
  const first = await Promise.race([
    net.then((x) => ({ r: x.res }), () => ({ r: null })),
    new Promise((ok) => { timeout = setTimeout(() => ok({ late: true }), WAIT); })
  ]);
  clearTimeout(timeout);
  if (first.r) return first.r;
  if (!old) return net.then((x) => x.res);
  const tail = net.then(async (x) => {
    const res = x.res; if (x.same || !res || !res.ok) return;
    const tag = res.headers.get('etag') || res.headers.get('last-modified') || res.headers.get('content-length') || '';
    if (tag && tag === oldTag) return;
    const list = await self.clients.matchAll({ type: 'window' });
    list.forEach((c) => c.postMessage({ type: 'wk-update' }));
  }).catch(() => {});
  if (evt && evt.waitUntil) evt.waitUntil(tail);
  return old;
}
/* v1919: старые копии страницы с параметрами адреса больше не нужны */
async function pageTidy() {
  try { const c = await caches.open(PAGE); const ks = await c.keys(); await Promise.all(ks.filter((r) => new URL(r.url).search).map((r) => c.delete(r))); } catch (_) {}
}

/* картинки: из кеша сразу, если нет — из сети и в кеш */
async function image(req) {
  const cache = await caches.open(IMG);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) { cache.put(req, res.clone()); trim(cache, IMG_LIMIT); }
  return res;
}

/* остальное своё (манифест, иконки): из кеша и тихо обновить */
async function stale(req) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}

/* v1285: only public local WebP art, with exact URL (including version query).
   Reuse the existing static cache so already downloaded art stays usable offline.
   Refresh at most once per 5 minutes per active worker, unless explicitly reloaded.
   No timers: freshness and bounded pruning are driven by actual requests. */
const ART_PREFIX = new URL('assets/webp/', self.registration.scope).pathname;
const ART_LIMIT = 1200, ART_BATCH = 32, ART_FRESH_MS = 5 * 60 * 1000;
const artFresh = new Map(), artPending = new Map();
let artWrites = ART_BATCH - 1, artPrune = Promise.resolve();

function isLocalArt(url) {
  return url.origin === self.location.origin && url.pathname.startsWith(ART_PREFIX) && /\.webp$/i.test(url.pathname);
}
function artKey(req) {
  return JSON.stringify([req.url, req.mode, req.credentials, req.headers.get('accept') || '']);
}
function rememberArt(key) {
  artFresh.delete(key);
  artFresh.set(key, Date.now());
  if (artFresh.size > ART_LIMIT) artFresh.delete(artFresh.keys().next().value);
}
function pruneArtAfterWrite(cache) {
  if (++artWrites < ART_BATCH) return Promise.resolve();
  artWrites = 0;
  // Serialise pruning and scan only once per batch, never on a cache hit.
  artPrune = artPrune.catch(() => {}).then(async () => {
    const keys = (await cache.keys()).filter((req) => isLocalArt(new URL(req.url)));
    const excess = keys.length - ART_LIMIT;
    if (excess > 0) await Promise.all(keys.slice(0, excess).map((req) => cache.delete(req)));
  }).catch(() => {});
  return artPrune;
}
function refreshArt(req, cache, key) {
  const pending = artPending.get(key);
  if (pending) return pending;
  // Keep the original response unread; each consumer receives its own clone.
  const response = fetch(req, { cache: 'no-cache' });
  const job = { response, done: null };
  artPending.set(key, job);
  job.done = response.then(async (res) => {
    if (!cache || !res.ok || res.status !== 200 || /(?:^|,)\s*no-store\b/i.test(res.headers.get('cache-control') || '')) return;
    await cache.put(req, res.clone());
    rememberArt(key);
    await pruneArtAfterWrite(cache);
  }).catch(() => {}).finally(() => {
    if (artPending.get(key) === job) artPending.delete(key);
  });
  return job;
}
function localArt(req, evt) {
  const task = (async () => {
    const key = artKey(req);
    let cache = null, hit = null;
    try { cache = await caches.open(STATIC); hit = await cache.match(req); } catch (_) {}
    const force = req.cache === 'reload' || req.cache === 'no-cache' || /(?:no-cache|max-age=0)/i.test(req.headers.get('cache-control') || '');
    const last = artFresh.get(key);
    if (hit && !force && last !== undefined && Date.now() - last >= 0 && Date.now() - last < ART_FRESH_MS) {
      return { response: hit, background: Promise.resolve() };
    }
    const job = refreshArt(req, cache, key);
    return { response: hit || job.response.then((res) => res.clone()), background: job.done };
  })();
  // Extend lifetime before returning the cached response. Quota/network errors
  // cannot reject a cache hit or a valid network response.
  evt.waitUntil(task.then((result) => result.background).catch(() => {}));
  return task.then((result) => result.response);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'i.pinimg.com' || url.hostname === 'res.cloudinary.com') { e.respondWith(image(req)); return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/wk-push/') >= 0 || url.pathname.indexOf('firebase-messaging-sw') >= 0) return;
  if (req.mode === 'navigate' || /\.html?$/.test(url.pathname) || url.pathname.endsWith('/')) { e.respondWith(page(req, e)); return; }
  if (isLocalArt(url)) {
    if (req.cache === 'no-store' || req.headers.has('range') || req.headers.has('authorization')) return;
    e.respondWith(localArt(req, e)); return;
  }
  if (/\.(?:webmanifest|png|jpe?g|webp|svg|ico|woff2?|css|js)$/.test(url.pathname)) { e.respondWith(stale(req)); return; }
});
