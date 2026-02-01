// Service Worker for X-Diary PWA

const CACHE_NAME = 'x-diary-v1.0.0';
const STATIC_CACHE = 'x-diary-static-v1';
const RUNTIME_CACHE = 'x-diary-runtime-v1';

// Static assets to cache on install
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/css/variables.css',
    '/css/base.css',
    '/css/components.css',
    '/css/themes.css',
    '/js/utils.js',
    '/js/db.js',
    '/js/store.js',
    '/js/router.js',
    '/js/entries.js',
    '/js/images.js',
    '/js/views/timeline.js',
    '/js/views/calendar.js',
    '/js/views/time-capsule.js',
    '/js/views/composer.js',
    '/js/views/settings.js',
    '/js/app.js'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
    console.log('[SW] Installing service worker...');

    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            console.log('[SW] Caching static assets');
            return cache.addAll(STATIC_ASSETS);
        }).then(() => {
            // Force activation
            return self.skipWaiting();
        })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating service worker...');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // Delete old caches
                    if (cacheName !== STATIC_CACHE && cacheName !== RUNTIME_CACHE) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            // Take control of all clients immediately
            return self.clients.claim();
        })
    );
});

// Fetch event - cache-first for static, network-first for API
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip for non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Skip for chrome extensions and other protocols
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Cache-first strategy for static assets
    if (isStaticAsset(request)) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // Network-first strategy for other requests
    event.respondWith(networkFirst(request));
});

// Determine if request is for a static asset
function isStaticAsset(request) {
    const url = new URL(request.url);

    // Same origin and path matches static assets
    if (url.origin === self.location.origin) {
        return STATIC_ASSETS.some(asset => url.pathname === asset) ||
               url.pathname.startsWith('/css/') ||
               url.pathname.startsWith('/js/') ||
               url.pathname.startsWith('/icons/');
    }

    return false;
}

// Cache-first strategy
async function cacheFirst(request) {
    const cache = await caches.open(STATIC_CACHE);

    // Try cache first
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
        return cachedResponse;
    }

    // If not in cache, fetch from network
    try {
        const networkResponse = await fetch(request);

        // Cache the response for future use
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        console.error('[SW] Cache-first failed:', error);
        throw error;
    }
}

// Network-first strategy
async function networkFirst(request) {
    const cache = await caches.open(RUNTIME_CACHE);

    try {
        // Try network first
        const networkResponse = await fetch(request);

        // Cache successful responses
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }

        return networkResponse;
    } catch (error) {
        // If network fails, try cache
        const cachedResponse = await cache.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        // If no cached response, return offline fallback
        return new Response('Offline - no cached data available', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
                'Content-Type': 'text/plain'
            })
        });
    }
}

// Message handling for skip-waiting
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Background sync (placeholder for future use)
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync:', event.tag);

    if (event.tag === 'sync-entries') {
        event.waitUntil(syncEntries());
    }
});

// Placeholder for background sync logic
async function syncEntries() {
    // This would sync any offline-created entries
    // For now, X-Diary stores everything locally in IndexedDB
    // so background sync is mainly for potential future cloud features
    console.log('[SW] Syncing entries...');
}

// Push notifications (placeholder for future use)
self.addEventListener('push', (event) => {
    console.log('[SW] Push notification received');

    const options = {
        body: event.data ? event.data.text() : 'You have a new reminder',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-72.png',
        vibrate: [200, 100, 200],
        data: {
            url: '/'
        }
    };

    event.waitUntil(
        self.registration.showNotification('X-Diary', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    event.waitUntil(
        self.clients.openWindow(event.notification.data.url || '/')
    );
});

// Periodic sync for reminders (placeholder)
self.addEventListener('periodicsync', (event) => {
    console.log('[SW] Periodic sync:', event.tag);

    if (event.tag === 'daily-reminder') {
        event.waitUntil(showDailyReminder());
    }
});

// Placeholder for daily reminder logic
async function showDailyReminder() {
    // This could show a notification to write today's entry
    console.log('[SW] Showing daily reminder...');
}

console.log('[SW] Service Worker loaded');
