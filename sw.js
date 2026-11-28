---
layout: null
---
// Offline support, registered from assets/js/app.js

const CACHE = 'whisky-{{ site.time | date: "%s" }}';

const NETWORK_TIMEOUT_MS = 3000;
const SKIP_NETWORK_WAIT_MS = 10000;
let networkFailedAt = 0;

const PRECACHE = [
{%- for p in site.html_pages %}{% unless p.url == '/404.html' %}
  '{{ p.url | replace: ".html", "" }}',
{%- endunless %}{% endfor %}
{%- for region in site.regions %}
  '{{ region.url }}',
{%- endfor %}
  // search data and assets
  '/api/whisky.json',
  '/assets/css/style.css',
  '/favicon.ico',
{%- for file in site.static_files %}{% if file.path contains '/assets/' %}{% if file.extname == '.js' or file.extname == '.css' or file.extname == '.woff2' %}
  '{{ file.path }}',
{%- endif %}{% endif %}{% endfor %}
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async (path) => {
      const response = await fetch(path, { cache: 'no-cache' });
      if (!isCacheable(response)) throw new Error(`Couldn't save ${path} (${response.status})`);
      await cache.put(path, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith('whisky-') && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/assets/vendor/')) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(networkFirst(event, cacheKey(url)));
  }
});

function cacheKey(url) {
  let path = url.pathname.replace(/\.html$/, '');
  if (path.length > 1) path = path.replace(/\/$/, '');
  return path === '/index' ? '/' : path;
}

function isCacheable(response) {
  return response.ok && response.type === 'basic' && !response.redirected;
}

function networkFirst(event, key) {
  const network = fetch(event.request);

  event.waitUntil(network
    .then((response) => {
      networkFailedAt = 0;
      if (!isCacheable(response)) return;
      const copy = response.clone();
      return caches.open(CACHE).then((cache) => cache.put(key, copy));
    })
    .catch(() => {}));

  const skipWait = event.request.mode !== 'navigate' && Date.now() - networkFailedAt < SKIP_NETWORK_WAIT_MS;
  const timeout = new Promise((resolve, reject) => setTimeout(reject, skipWait ? 0 : NETWORK_TIMEOUT_MS));

  return Promise.race([network, timeout])
    .catch(() => {
      if (!skipWait) networkFailedAt = Date.now();
      return null;
    })
    .then(async (response) => response || (await fromCache(event.request, key)) || network);
}

async function fromCache(request, key) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(key, { ignoreVary: true });
  if (saved) return saved;
  if (request.mode === 'navigate') return cache.match('/');
  return undefined;
}

async function cacheFirst(request) {
  const saved = await caches.match(request, { ignoreSearch: true, ignoreVary: true });
  if (saved) return saved;
  const response = await fetch(request);
  if (isCacheable(response)) {
    const copy = response.clone();
    const cache = await caches.open(CACHE);
    await cache.put(request, copy);
  }
  return response;
}
