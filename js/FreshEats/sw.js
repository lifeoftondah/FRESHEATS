// =============================================
//  SERVICE WORKER — makes site work offline
//  and enables install as app
// =============================================
const CACHE_NAME = 'fresheats-v1';

const CACHE_FILES = [
    '/',
    '/index.html',
    '/about.html',
    '/menu.html',
    '/gallery.html',
    '/pricing.html',
    '/contact.html',
    '/order.html',
    '/login.html',
    '/register.html',
    '/css/style.css',
    '/js/main.js',
    '/js/order.js',
    '/js/contact.js',
    '/js/admin.js',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

// Install — cache all files
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(CACHE_FILES);
        })
    );
    self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

// Fetch — serve from cache, fallback to network
self.addEventListener('fetch', event => {
    // Skip non-GET and Netlify function requests
    if (event.request.method !== 'GET' ||
        event.request.url.includes('/.netlify/')) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cached => {
            return cached || fetch(event.request).then(response => {
                // Cache new requests dynamically
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, clone);
                });
                return response;
            });
        }).catch(() => {
            // Offline fallback — show home page
            return caches.match('/index.html');
        })
    );
});
