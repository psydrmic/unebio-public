const CACHE_NAME = 'unebio-shell-v1';
const STATIC_DESTINATIONS = new Set(['style', 'script', 'font', 'image']);

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (
        request.method !== 'GET' ||
        new URL(request.url).origin !== self.location.origin
    ) {
        return;
    }

    // Pages : réseau d'abord, on retombe sur le cache hors-ligne.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches
                        .open(CACHE_NAME)
                        .then((cache) => cache.put(request, copy));
                    return response;
                })
                .catch(() =>
                    caches
                        .match(request)
                        .then((cached) => cached || caches.match('/')),
                ),
        );
        return;
    }

    // Assets statiques (JS/CSS/polices/images) : cache d'abord, ils sont
    // versionnés par Vite donc sûrs à garder longtemps.
    if (STATIC_DESTINATIONS.has(request.destination)) {
        event.respondWith(
            caches.match(request).then(
                (cached) =>
                    cached ||
                    fetch(request).then((response) => {
                        const copy = response.clone();
                        caches
                            .open(CACHE_NAME)
                            .then((cache) => cache.put(request, copy));
                        return response;
                    }),
            ),
        );
    }
});

// Notification push : livrée par le système même app/onglet fermé. Le
// payload correspond à WebPushMessage::toArray() côté Laravel.
self.addEventListener('push', (event) => {
    if (!event.data) return;

    const payload = event.data.json();

    event.waitUntil(
        self.registration.showNotification(payload.title || 'UneBio.com', {
            body: payload.body,
            icon: payload.icon || '/images/icon-512x512.png',
            badge: '/images/favicon.png',
            data: payload.data || {},
            tag: payload.tag,
        }),
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const link = event.notification.data && event.notification.data.link;
    const url = link
        ? new URL(link, self.location.origin).href
        : self.location.origin;

    event.waitUntil(
        self.clients
            .matchAll({ type: 'window', includeUncontrolled: true })
            .then((clientsList) => {
                for (const client of clientsList) {
                    if (client.url === url && 'focus' in client) {
                        return client.focus();
                    }
                }

                if (self.clients.openWindow) {
                    return self.clients.openWindow(url);
                }
            }),
    );
});
