// Service Worker para NekoMori! PWA
const CACHE_NAME = 'nekomori-v1.0.0';
const STATIC_CACHE = 'nekomori-static-v1';
const DYNAMIC_CACHE = 'nekomori-dynamic-v1';

// Archivos para cachear inmediatamente
const STATIC_FILES = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/css/advanced-filters.css',
    '/css/fix-tabs.css',
    '/css/fix-list-view.css',
    '/css/admin-button.css',
    '/js/main.js',
    '/js/products.js',
    '/js/cart.js',
    '/js/auth-simple.js',
    '/js/enhanced-functionality.js',
    '/js/enhanced-sorting.js',
    '/js/FINAL-SOLUTION.js',
    '/js/payments-stripe.js',
    '/js/inventory-system.js',
    '/js/shipping-system.js',
    '/images/favicon.ico',
    'https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;600;700&display=swap',
    'https://kit.fontawesome.com/f001777f51.js'
];

// URLs que siempre deben ir a la red
const NETWORK_ONLY = [
    '/api/',
    'https://js.stripe.com/',
    'https://www.gstatic.com/firebasejs/',
    'https://firestore.googleapis.com/'
];

// Instalar Service Worker
self.addEventListener('install', event => {
    console.log('Service Worker: Instalando...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Service Worker: Cacheando archivos estáticos');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('Service Worker: Instalación completa');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Service Worker: Error en instalación', error);
            })
    );
});

// Activar Service Worker
self.addEventListener('activate', event => {
    console.log('Service Worker: Activando...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('Service Worker: Eliminando cache antiguo', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activación completa');
                return self.clients.claim();
            })
    );
});

// Interceptar requests
self.addEventListener('fetch', event => {
    const requestUrl = new URL(event.request.url);
    
    // Ignorar requests que no son GET
    if (event.request.method !== 'GET') {
        return;
    }
    
    // Network only para ciertas URLs
    if (NETWORK_ONLY.some(url => event.request.url.includes(url))) {
        event.respondWith(fetch(event.request));
        return;
    }
    
    // Estrategia Cache First para archivos estáticos
    if (STATIC_FILES.some(file => event.request.url.includes(file))) {
        event.respondWith(cacheFirst(event.request));
        return;
    }
    
    // Estrategia Network First para contenido dinámico
    event.respondWith(networkFirst(event.request));
});

// Estrategia Cache First
async function cacheFirst(request) {
    try {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        const networkResponse = await fetch(request);
        
        // Cachear la respuesta si es exitosa
        if (networkResponse.status === 200) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('Cache First falló:', error);
        return new Response('Contenido no disponible offline', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Estrategia Network First
async function networkFirst(request) {
    try {
        const networkResponse = await fetch(request);
        
        // Cachear respuestas exitosas
        if (networkResponse.status === 200) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('Network falló, intentando cache:', error);
        
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Fallback para páginas
        if (request.destination === 'document') {
            const fallbackResponse = await caches.match('/index.html');
            if (fallbackResponse) {
                return fallbackResponse;
            }
        }
        
        return new Response('Contenido no disponible', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Manejar mensajes del cliente
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_CACHE_SIZE') {
        getCacheSize().then(size => {
            event.ports[0].postMessage({ cacheSize: size });
        });
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        clearCache().then(() => {
            event.ports[0].postMessage({ success: true });
        });
    }
});

// Obtener tamaño del cache
async function getCacheSize() {
    const cacheNames = await caches.keys();
    let totalSize = 0;
    
    for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            if (response) {
                const blob = await response.blob();
                totalSize += blob.size;
            }
        }
    }
    
    return totalSize;
}

// Limpiar cache
async function clearCache() {
    const cacheNames = await caches.keys();
    await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
    );
}

// Sincronización en background
self.addEventListener('sync', event => {
    console.log('Background Sync:', event.tag);
    
    if (event.tag === 'background-sync-cart') {
        event.waitUntil(syncCart());
    }
    
    if (event.tag === 'background-sync-orders') {
        event.waitUntil(syncOrders());
    }
});

// Sincronizar carrito
async function syncCart() {
    try {
        const cartData = await getStoredData('nekomori-cart');
        if (cartData && cartData.length > 0) {
            // Sincronizar con servidor cuando haya conexión
            console.log('Sincronizando carrito:', cartData);
        }
    } catch (error) {
        console.error('Error sincronizando carrito:', error);
    }
}

// Sincronizar pedidos
async function syncOrders() {
    try {
        const pendingOrders = await getStoredData('nekomori-pending-orders');
        if (pendingOrders && pendingOrders.length > 0) {
            // Enviar pedidos pendientes al servidor
            console.log('Sincronizando pedidos pendientes:', pendingOrders);
        }
    } catch (error) {
        console.error('Error sincronizando pedidos:', error);
    }
}

// Obtener datos almacenados
async function getStoredData(key) {
    return new Promise((resolve) => {
        // Simular obtención de datos del IndexedDB o localStorage
        resolve(JSON.parse(localStorage.getItem(key) || '[]'));
    });
}

// Push notifications
self.addEventListener('push', event => {
    console.log('Push notification recibida:', event);
    
    const options = {
        body: event.data ? event.data.text() : 'Nueva notificación de NekoMori!',
        icon: '/images/favicon.ico',
        badge: '/images/favicon.ico',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Ver productos',
                icon: '/images/favicon.ico'
            },
            {
                action: 'close',
                title: 'Cerrar',
                icon: '/images/favicon.ico'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('NekoMori!', options)
    );
});

// Manejar clicks en notificaciones
self.addEventListener('notificationclick', event => {
    console.log('Notification click:', event);
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    } else if (event.action === 'close') {
        // Solo cerrar la notificación
    } else {
        // Click en la notificación principal
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

console.log('Service Worker cargado correctamente');