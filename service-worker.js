const CACHE_NAME = 'barbearia-fabinho-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/styles/admin-styles.css',
    '/styles/client-styles.css',
    '/modules/bookingSystem.js',
    '/modules/adminSystem.js',
    '/modules/calendarManager.js',
    '/modules/financeiroManager.js',
    '/modules/servicosManager.js',
    '/modules/manualManager.js',
    '/modules/authManager.js',
    '/modules/tabManager.js',
    '/logo para o app.png'
];

// Install event - cache resources
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Cache aberto');
                return cache.addAll(urlsToCache);
            })
    );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Return cached version or fetch from network
                return response || fetch(event.request);
            })
            .catch(() => {
                // Return offline page if available
                if (event.request.destination === 'document') {
                    return caches.match('/');
                }
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});