// Self-destroying service worker. An old Gatsby build registered an offline
// service worker at /sw.js; browsers that still have it fetch this file,
// which unregisters it and reloads the page fresh. Safe to delete in 2027.
self.addEventListener('install', function(e) {
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  self.registration.unregister()
    .then(function() {
      return self.clients.matchAll();
    })
    .then(function(clients) {
      clients.forEach(client => client.navigate(client.url))
    });
});