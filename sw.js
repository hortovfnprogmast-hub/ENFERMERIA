/* ==========================================================================
   Service Worker - Hospital de Ortopedia (Enfermería)
   --------------------------------------------------------------------------
   PLACEHOLDER funcional mínimo para que el registro en index.html
   (navigator.serviceWorker.register('./sw.js')) no falle.

   Estrategia: cache-first para el shell de la app con stale-while-revalidate
   para los recursos del CDN. Ajusta las rutas y la versión si lo amplías.
   ========================================================================== */

const CACHE_NAME = 'enfermeria-cache-v1';
const APP_SHELL = [
    './',
    './index.html',
    './inicio.html',
    './menu.html',
    './kardex.html',
    './formato_kardex.html',
    './datos_generales.html',
    './rol.html',
    './marca.html',
    './dias_festivos.html',
    './veladas.html',
    './servicio.html',
    './categoria.html',
    './manifest.json'
];

// Instalación: precarga el shell de la app
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

// Activación: limpia caches antiguas
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// Fetch: cache-first para mismo origen; red para el resto (Firebase, CDN, Google Apps Script)
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // No interceptar peticiones a Firebase / Google Apps Script / fuentes externas
    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cached) => {
            return cached || fetch(event.request).then((response) => {
                // Guarda en cache las respuestas válidas de mismo origen
                if (response && response.status === 200 && event.request.method === 'GET') {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                }
                return response;
            }).catch(() => cached);
        })
    );
});
