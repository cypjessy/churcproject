// A basic service worker for PWA functionality

self.addEventListener('install', (event) => {
  // console.log('Service Worker: Installing...');
  // Skip waiting to activate the new service worker immediately.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // console.log('Service Worker: Activating...');
  // Take control of all clients (pages) as soon as the service worker activates.
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // For a basic PWA, we can use a network-first strategy.
  // This ensures the user always gets the latest content if they are online.
  // More complex caching strategies can be added later for offline support.
  event.respondWith(
    fetch(event.request).catch(() => {
      // This catch block is where you could serve a fallback offline page.
      // For now, it will just fail if the network request fails, which is standard browser behavior.
    })
  );
});
