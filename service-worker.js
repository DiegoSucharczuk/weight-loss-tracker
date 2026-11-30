// Keres PWA service worker
// Enables "Add to Home Screen" install + lets browser notifications
// keep working a little more reliably while the installed app is
// backgrounded (mainly relevant for iOS Safari installed web apps).

const CACHE_NAME = 'keres-shell-v1';
const APP_SHELL = ['./', './index.html'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first for navigation requests, falling back to the cached shell
// when offline; cache-first for everything else that was already cached.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// Lets the page ask the service worker to display a notification via
// registration.showNotification(), which is the more reliable path for
// installed PWAs (including iOS 16.4+ home-screen apps).
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'show-notification') {
    self.registration.showNotification(data.title || 'Keres', data.options || {});
  }
});
