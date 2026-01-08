// PWA Manager - NekoMori!
console.log('Cargando PWA Manager...');

// Estado de la PWA
let pwaState = {
    isInstalled: false,
    isOnline: navigator.onLine,
    swRegistration: null,
    deferredPrompt: null,
    updateAvailable: false
};

// Inicializar PWA
async function initializePWA() {
    try {
        console.log('Inicializando PWA...');
        
        // Registrar Service Worker
        await registerServiceWorker();
        
        // Configurar eventos de instalación
        setupInstallPrompt();
        
        // Configurar detección de conexión
        setupNetworkDetection();
        
        // Configurar notificaciones push
        await setupPushNotifications();
        
        // Configurar sincronización en background
        setupBackgroundSync();
        
        // Mostrar indicadores de PWA
        updatePWAIndicators();
        
        console.log('PWA inicializada correctamente');
        
    } catch (error) {
        console.error('Error inicializando PWA:', error);
    }
}

// Registrar Service Worker
async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            pwaState.swRegistration = registration;
            
            console.log('Service Worker registrado:', registration.scope);
            
            // Escuchar actualizaciones
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        pwaState.updateAvailable = true;
                        showUpdateAvailable();
                    }
                });
            });
            
            // Escuchar mensajes del SW
            navigator.serviceWorker.addEventListener('message', handleSWMessage);
            
        } catch (error) {
            console.error('Error registrando Service Worker:', error);
        }
    }
}

// Configurar prompt de instalación
function setupInstallPrompt() {
    // Capturar evento beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e) => {
        console.log('PWA instalable detectada');
        e.preventDefault();
        pwaState.deferredPrompt = e;
        showInstallButton();
    });
    
    // Detectar si ya está instalada
    window.addEventListener('appinstalled', () => {
        console.log('PWA instalada exitosamente');
        pwaState.isInstalled = true;
        pwaState.deferredPrompt = null;
        hideInstallButton();
        
        if (window.showMessage) {
            window.showMessage('¡NekoMori! instalada correctamente!', 'success');
        }
    });
    
    // Detectar modo standalone
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
        pwaState.isInstalled = true;
        console.log('PWA ejecutándose en modo standalone');
    }
}

// Mostrar botón de instalación
function showInstallButton() {
    // Crear botón de instalación si no existe
    let installBtn = document.getElementById('pwa-install-btn');
    
    if (!installBtn) {
        installBtn = document.createElement('button');
        installBtn.id = 'pwa-install-btn';
        installBtn.className = 'pwa-install-button';
        installBtn.innerHTML = `
            <i class="fas fa-download"></i>
            <span>Instalar App</span>
        `;
        
        installBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: linear-gradient(45deg, var(--primary-pink), var(--secondary-pink));
            color: white;
            border: none;
            padding: 1rem 1.5rem;
            border-radius: 25px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 20px rgba(232, 180, 203, 0.4);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            transition: all 0.3s ease;
            animation: bounceIn 0.5s ease;
        `;
        
        installBtn.addEventListener('click', installPWA);
        document.body.appendChild(installBtn);
    }
    
    installBtn.style.display = 'flex';
}

// Ocultar botón de instalación
function hideInstallButton() {
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
        installBtn.style.display = 'none';
    }
}

// Instalar PWA
async function installPWA() {
    if (!pwaState.deferredPrompt) {
        console.log('No hay prompt de instalación disponible');
        return;
    }
    
    try {
        // Mostrar prompt de instalación
        pwaState.deferredPrompt.prompt();
        
        // Esperar respuesta del usuario
        const { outcome } = await pwaState.deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('Usuario aceptó instalar la PWA');
        } else {
            console.log('Usuario rechazó instalar la PWA');
        }
        
        pwaState.deferredPrompt = null;
        hideInstallButton();
        
    } catch (error) {
        console.error('Error instalando PWA:', error);
    }
}

// Configurar detección de red
function setupNetworkDetection() {
    // Estado inicial
    updateNetworkStatus();
    
    // Escuchar cambios de conexión
    window.addEventListener('online', () => {
        pwaState.isOnline = true;
        updateNetworkStatus();
        syncWhenOnline();
    });
    
    window.addEventListener('offline', () => {
        pwaState.isOnline = false;
        updateNetworkStatus();
    });
}

// Actualizar estado de red
function updateNetworkStatus() {
    const networkIndicator = getOrCreateNetworkIndicator();
    
    if (pwaState.isOnline) {
        // Indicador de red desactivado para mejor UX
        return;
        
        if (window.showMessage) {
            window.showMessage('Conexión restaurada', 'success');
        }
    } else {
        networkIndicator.className = 'network-indicator offline';
        networkIndicator.innerHTML = '<i class="fas fa-wifi-slash"></i> Sin conexión';
        
        if (window.showMessage) {
            window.showMessage('Modo offline - Funcionalidad limitada', 'warning');
        }
    }
}

// Crear indicador de red
function getOrCreateNetworkIndicator() {
    let indicator = document.getElementById('network-indicator');
    
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'network-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 600;
            z-index: 10000;
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(indicator);
    }
    
    return indicator;
}

// Configurar notificaciones push
async function setupPushNotifications() {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
        console.log('Push notifications no soportadas');
        return;
    }
    
    try {
        // Solicitar permiso para notificaciones
        const permission = await Notification.requestPermission();
        
        if (permission === 'granted') {
            console.log('Permisos de notificación concedidos');
            
            // Suscribirse a push notifications
            if (pwaState.swRegistration) {
                const subscription = await pwaState.swRegistration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array('YOUR_VAPID_PUBLIC_KEY') // Reemplazar con tu clave VAPID
                });
                
                console.log('Suscripción push creada:', subscription);
                
                // Enviar suscripción al servidor
                await sendSubscriptionToServer(subscription);
            }
        } else {
            console.log('Permisos de notificación denegados');
        }
    } catch (error) {
        console.error('Error configurando push notifications:', error);
    }
}

// Convertir clave VAPID
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    
    return outputArray;
}

// Enviar suscripción al servidor
async function sendSubscriptionToServer(subscription) {
    try {
        // En producción, enviar al servidor real
        console.log('Enviando suscripción al servidor:', subscription);
        
        // Guardar localmente como fallback
        localStorage.setItem('push-subscription', JSON.stringify(subscription));
        
    } catch (error) {
        console.error('Error enviando suscripción:', error);
    }
}

// Configurar sincronización en background
function setupBackgroundSync() {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        console.log('Background Sync disponible');
        
        // Registrar sync cuando se agregue algo al carrito offline
        window.addEventListener('cart-updated-offline', () => {
            registerBackgroundSync('background-sync-cart');
        });
        
        // Registrar sync cuando se cree un pedido offline
        window.addEventListener('order-created-offline', () => {
            registerBackgroundSync('background-sync-orders');
        });
    }
}

// Registrar background sync
async function registerBackgroundSync(tag) {
    try {
        if (pwaState.swRegistration) {
            await pwaState.swRegistration.sync.register(tag);
            console.log('Background sync registrado:', tag);
        }
    } catch (error) {
        console.error('Error registrando background sync:', error);
    }
}

// Sincronizar cuando vuelva la conexión
function syncWhenOnline() {
    if (pwaState.isOnline) {
        // Sincronizar carrito
        registerBackgroundSync('background-sync-cart');
        
        // Sincronizar pedidos pendientes
        registerBackgroundSync('background-sync-orders');
        
        // Actualizar datos
        if (window.loadInventoryFromFirebase) {
            window.loadInventoryFromFirebase();
        }
    }
}

// Mostrar actualización disponible
function showUpdateAvailable() {
    const updateBanner = document.createElement('div');
    updateBanner.id = 'update-banner';
    updateBanner.className = 'update-banner';
    updateBanner.innerHTML = `
        <div class="update-content">
            <div class="update-message">
                <i class="fas fa-download"></i>
                <span>Nueva versión disponible</span>
            </div>
            <div class="update-actions">
                <button onclick="dismissUpdate()" class="btn-secondary">Después</button>
                <button onclick="applyUpdate()" class="btn-primary">Actualizar</button>
            </div>
        </div>
    `;
    
    updateBanner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(45deg, var(--primary-pink), var(--secondary-pink));
        color: white;
        padding: 1rem;
        z-index: 10001;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(updateBanner);
}

// Aplicar actualización
window.applyUpdate = function() {
    if (pwaState.swRegistration && pwaState.swRegistration.waiting) {
        pwaState.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
        
        // Recargar página cuando el nuevo SW tome control
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            window.location.reload();
        });
    }
};

// Descartar actualización
window.dismissUpdate = function() {
    const updateBanner = document.getElementById('update-banner');
    if (updateBanner) {
        updateBanner.remove();
    }
};

// Manejar mensajes del Service Worker
function handleSWMessage(event) {
    const { data } = event;
    
    if (data.type === 'CACHE_UPDATED') {
        console.log('Cache actualizado');
    }
    
    if (data.type === 'BACKGROUND_SYNC_SUCCESS') {
        console.log('Sincronización exitosa:', data.tag);
        
        if (window.showMessage) {
            window.showMessage('Datos sincronizados correctamente', 'success');
        }
    }
}

// Actualizar indicadores de PWA
function updatePWAIndicators() {
    // Agregar estilos para indicadores
    const style = document.createElement('style');
    style.textContent = `
        .network-indicator.online {
            background: #28a745;
            color: white;
        }
        .network-indicator.offline {
            background: #dc3545;
            color: white;
        }
        .update-banner .update-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            max-width: 1200px;
            margin: 0 auto;
        }
        .update-actions {
            display: flex;
            gap: 1rem;
        }
        .update-actions button {
            padding: 0.5rem 1rem;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
        }
        .btn-secondary {
            background: rgba(255,255,255,0.2);
            color: white;
        }
        .btn-primary {
            background: white;
            color: var(--primary-pink);
        }
        @keyframes bounceIn {
            0% { transform: scale(0.3); opacity: 0; }
            50% { transform: scale(1.05); }
            70% { transform: scale(0.9); }
            100% { transform: scale(1); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
}

// Obtener información de la PWA
window.getPWAInfo = function() {
    return {
        isInstalled: pwaState.isInstalled,
        isOnline: pwaState.isOnline,
        hasServiceWorker: !!pwaState.swRegistration,
        updateAvailable: pwaState.updateAvailable,
        canInstall: !!pwaState.deferredPrompt
    };
};

// Obtener estadísticas de cache
window.getCacheStats = async function() {
    if (pwaState.swRegistration) {
        const messageChannel = new MessageChannel();
        
        return new Promise((resolve) => {
            messageChannel.port1.onmessage = (event) => {
                resolve(event.data);
            };
            
            pwaState.swRegistration.active.postMessage(
                { type: 'GET_CACHE_SIZE' },
                [messageChannel.port2]
            );
        });
    }
    
    return { cacheSize: 0 };
};

// Limpiar cache
window.clearPWACache = async function() {
    if (pwaState.swRegistration) {
        const messageChannel = new MessageChannel();
        
        return new Promise((resolve) => {
            messageChannel.port1.onmessage = (event) => {
                resolve(event.data);
            };
            
            pwaState.swRegistration.active.postMessage(
                { type: 'CLEAR_CACHE' },
                [messageChannel.port2]
            );
        });
    }
    
    return { success: false };
};

// Inicializar PWA cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializePWA, 2000);
});

// Exportar funciones
window.installPWA = installPWA;
window.pwaState = pwaState;

console.log('PWA Manager cargado!');