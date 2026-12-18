const CACHE_VERSION = 'mangaldeep-v7';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const API_CACHE = `${CACHE_VERSION}-api`;
const IMAGE_CACHE = `${CACHE_VERSION}-images`;

const PRECACHE_URLS = ['/', '/categories', '/products', '/saved', '/offline', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !k.startsWith(CACHE_VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function shouldBypassCache(url, request) {
  if (request.method !== 'GET') return true;
  if (url.pathname.startsWith('/admin')) return true;
  if (url.pathname.startsWith('/_next/')) return true;
  if (url.pathname.startsWith('/api/auth')) return true;
  if (url.pathname.startsWith('/api/dashboard')) return true;
  if (url.pathname.startsWith('/api/qr')) return true;
  if (url.pathname.startsWith('/api/uploads')) return true;
  if (url.pathname.startsWith('/api/catalog/version')) return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (shouldBypassCache(url, request)) return;

  // Settings must always prefer fresh network so showPrices & catalogEnabled apply immediately
  if (url.pathname === '/api/settings') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(request);
        return cached || new Response(JSON.stringify({ success: false, error: { code: 'OFFLINE', message: 'Offline' } }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
    return;
  }

  // Network-first for public catalog API reads (fallback to last cached data offline)
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(API_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response(
            JSON.stringify({
              success: false,
              error: { code: 'OFFLINE', message: 'Unable to fetch fresh data while offline.' },
            }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          );
        })
    );
    return;
  }

  // Stale-while-revalidate for Cloudinary product/category photos only
  // (local same-origin icons use network-first below so brand updates appear immediately)
  if (url.hostname === 'res.cloudinary.com') {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // Navigation requests: network-first with /offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match('/offline');
        })
    );
    return;
  }

  // Same-origin JS/CSS/manifest/icons/fonts: network-first so deployed updates show immediately
  // (falls back to cache when offline)
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
  }
});
