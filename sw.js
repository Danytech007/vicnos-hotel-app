const CACHE_NAME = 'vicnos-v14'; // Bumped to v14 to force cache clear
const ASSETS = [
  'index.html',
  'dashboard.html',
  'checkin.html',
  'checkout.html',
  'guest-history.html',
  'guest-login.html',
  'guest-portal.html',
  'qr-code.html',
  'pos.html',
  'waitress-sales.html',
  'order-board.html',
  'bar-orders.html',
  'manifest.json',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://unpkg.com/lucide@latest'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) return caches.delete(cache);
      }));
    })
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => response || fetch(e.request))
  );
});

// --- PUSH NOTIFICATION LISTENER FOR LAUNDRY ALARMS ---
self.addEventListener('push', function(event) {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: 'https://yphhfnbzgexwkzaoiokf.supabase.co/storage/v1/object/public/assets/icon-192.png',
      badge: 'https://yphhfnbzgexwkzaoiokf.supabase.co/storage/v1/object/public/assets/icon-192.png',
      vibrate: [500, 200, 500, 200, 500, 200, 500], // Long urgent vibration
      data: { url: data.url || '/dashboard.html' },
      requireInteraction: true // Keeps notification on screen until clicked
    };
    event.waitUntil(self.registration.showNotification(data.title, options));
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});