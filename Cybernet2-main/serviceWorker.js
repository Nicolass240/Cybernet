const CACHE_NAME = 'cybernet-entrega2-v1';
const APP_SHELL = [
    './index.html',
    './Login.html',
    './Admin.html',
    './encargado.html',
    './estilo.css',
    './adminstyle.css',
    './encargadostyle.css',
    './Admin.js',
    './Funciones.js',
    './registrarPWA.js',
    './serviceWorker.js',
    './manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(cacheNames => Promise.all(
                cacheNames
                    .filter(cacheName => cacheName !== CACHE_NAME)
                    .map(cacheName => caches.delete(cacheName))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') {
        return;
    }

    const requestUrl = new URL(request.url);
    if (requestUrl.origin !== self.location.origin) {
        if (requestUrl.hostname === 'cdn.jsdelivr.net') {
            event.respondWith(
                caches.open(CACHE_NAME).then(async cache => {
                    const cached = await cache.match(request);
                    if (cached) {
                        return cached;
                    }

                    const response = await fetch(request);
                    if (response.ok || response.type === 'opaque') {
                        await cache.put(request, response.clone());
                    }
                    return response;
                })
            );
        }
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    const response = await fetch(request);
                    if (response.ok) {
                        const copy = response.clone();
                        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
                    }
                    return response;
                } catch {
                    const cached = await caches.match(request);
                    if (cached) {
                        return cached;
                    }

                    const login = await caches.match('./Login.html');
                    if (!login) {
                        throw new Error('No hay una página disponible sin conexión.');
                    }
                    return login;
                }
            })()
        );
        return;
    }

    event.respondWith(
        (async () => {
            const cached = await caches.match(request);
            if (cached) {
                return cached;
            }

            const response = await fetch(request);
            if (response.ok) {
                const copy = response.clone();
                event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
            }
            return response;
        })()
    );
});
