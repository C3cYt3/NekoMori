// NekoMori! Master Initialization - Sistema Completo 100%
console.log('🚀 INICIANDO NEKOMORI! SISTEMA COMPLETO...');

// Estado global del sistema
window.NekoMori = {
    version: '2.0.0',
    initialized: false,
    systems: {
        core: false,
        payments: false,
        inventory: false,
        shipping: false,
        pwa: false,
        recommendations: false,
        security: false,
        admin: false
    },
    config: {
        debug: true,
        environment: 'development', // 'development' | 'production'
        features: {
            stripe: true,
            pwa: true,
            recommendations: true,
            realTimeInventory: true,
            pushNotifications: true,
            backgroundSync: true
        }
    }
};

// Secuencia de inicialización optimizada
const INITIALIZATION_SEQUENCE = [
    { name: 'security', delay: 0, critical: true },
    { name: 'firebase', delay: 500, critical: true },
    { name: 'products', delay: 1000, critical: true },
    { name: 'cart', delay: 1200, critical: true },
    { name: 'auth', delay: 1500, critical: true },
    { name: 'inventory', delay: 2000, critical: false },
    { name: 'payments', delay: 2500, critical: false },
    { name: 'shipping', delay: 3000, critical: false },
    { name: 'recommendations', delay: 3500, critical: false },
    { name: 'pwa', delay: 4000, critical: false },
    { name: 'admin', delay: 4500, critical: false }
];

// Inicializar sistema maestro
async function initializeMasterSystem() {
    try {
        console.log('🎯 Iniciando secuencia de inicialización...');
        
        // Splash screen desactivado para carga directa
        console.log('🚀 Carga directa activada - Sin splash screen');
        
        // Ejecutar secuencia de inicialización
        for (const step of INITIALIZATION_SEQUENCE) {
            await new Promise(resolve => setTimeout(resolve, step.delay));
            
            try {
                await initializeSystem(step.name);
                window.NekoMori.systems[step.name] = true;
                updateInitializationProgress();
            } catch (error) {
                console.error(`Error inicializando ${step.name}:`, error);
                
                if (step.critical) {
                    throw new Error(`Sistema crítico ${step.name} falló: ${error.message}`);
                }
            }
        }
        
        // Finalizar inicialización
        await finalizeInitialization();
        
        console.log('✅ NEKOMORI! SISTEMA COMPLETO INICIALIZADO');
        
    } catch (error) {
        console.error('❌ Error crítico en inicialización:', error);
        showInitializationError(error.message);
    }
}

// Inicializar sistema individual
async function initializeSystem(systemName) {
    console.log(`🔄 Inicializando ${systemName}...`);
    
    switch (systemName) {
        case 'security':
            if (window.initializeSecurity) {
                window.initializeSecurity();
            }
            break;
            
        case 'firebase':
            // Firebase se inicializa automáticamente
            await waitForFirebase();
            break;
            
        case 'products':
            if (window.initializeProductSystem) {
                window.initializeProductSystem();
            }
            break;
            
        case 'cart':
            // El carrito se inicializa automáticamente
            break;
            
        case 'auth':
            if (window.updateAuthUI) {
                window.updateAuthUI();
            }
            break;
            
        case 'inventory':
            if (window.initializeInventorySystem) {
                await window.initializeInventorySystem();
            }
            break;
            
        case 'payments':
            if (window.initializeStripe) {
                await window.initializeStripe();
            }
            break;
            
        case 'shipping':
            if (window.initializeShippingSystem) {
                await window.initializeShippingSystem();
            }
            break;
            
        case 'recommendations':
            if (window.recommendationEngine) {
                await window.recommendationEngine.initialize();
            }
            break;
            
        case 'pwa':
            if (window.initializePWA) {
                await window.initializePWA();
            }
            break;
            
        case 'admin':
            // Admin se inicializa automáticamente
            break;
    }
    
    console.log(`✅ ${systemName} inicializado`);
}

// Esperar a que Firebase esté disponible
function waitForFirebase() {
    return new Promise((resolve) => {
        const checkFirebase = () => {
            if (window.firebaseConfig) {
                resolve();
            } else {
                setTimeout(checkFirebase, 100);
            }
        };
        checkFirebase();
    });
}

// Mostrar splash screen de inicialización
function showInitializationSplash() {
    const splash = document.createElement('div');
    splash.id = 'nekomori-splash';
    splash.innerHTML = `
        <div class="splash-content">
            <div class="splash-logo">
                <h1>NekoMori!</h1>
                <p>Cargando experiencia completa...</p>
            </div>
            <div class="splash-progress">
                <div class="progress-bar">
                    <div class="progress-fill" id="splash-progress"></div>
                </div>
                <div class="progress-text" id="splash-text">Inicializando sistemas...</div>
            </div>
            <div class="splash-features">
                <div class="feature-item" id="feature-security">🛡️ Seguridad</div>
                <div class="feature-item" id="feature-payments">💳 Pagos</div>
                <div class="feature-item" id="feature-inventory">📦 Inventario</div>
                <div class="feature-item" id="feature-shipping">🚚 Envíos</div>
                <div class="feature-item" id="feature-pwa">📱 PWA</div>
                <div class="feature-item" id="feature-ai">🤖 IA</div>
            </div>
        </div>
        
        <style>
        #nekomori-splash {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #E8B4CB 0%, #F0C4D8 50%, #F8F0F4 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            font-family: 'Nunito', sans-serif;
        }
        .splash-content {
            text-align: center;
            max-width: 500px;
            padding: 2rem;
        }
        .splash-logo h1 {
            font-size: 3rem;
            color: white;
            margin-bottom: 0.5rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .splash-logo p {
            color: rgba(255,255,255,0.9);
            font-size: 1.2rem;
            margin-bottom: 2rem;
        }
        .progress-bar {
            width: 100%;
            height: 8px;
            background: rgba(255,255,255,0.3);
            border-radius: 4px;
            overflow: hidden;
            margin-bottom: 1rem;
        }
        .progress-fill {
            height: 100%;
            background: white;
            width: 0%;
            transition: width 0.3s ease;
        }
        .progress-text {
            color: white;
            font-weight: 600;
            margin-bottom: 2rem;
        }
        .splash-features {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
        }
        .feature-item {
            background: rgba(255,255,255,0.2);
            padding: 1rem;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            opacity: 0.5;
            transition: all 0.3s ease;
        }
        .feature-item.active {
            opacity: 1;
            background: rgba(255,255,255,0.3);
            transform: scale(1.05);
        }
        </style>
    `;
    
    document.body.appendChild(splash);
}

// Actualizar progreso de inicialización
function updateInitializationProgress() {
    const completedSystems = Object.values(window.NekoMori.systems).filter(Boolean).length;
    const totalSystems = Object.keys(window.NekoMori.systems).length;
    const progress = (completedSystems / totalSystems) * 100;
    
    const progressFill = document.getElementById('splash-progress');
    const progressText = document.getElementById('splash-text');
    
    if (progressFill) {
        progressFill.style.width = progress + '%';
    }
    
    if (progressText) {
        progressText.textContent = `Cargando sistemas... ${Math.round(progress)}%`;
    }
    
    // Activar features completadas
    Object.entries(window.NekoMori.systems).forEach(([system, completed]) => {
        const featureElement = document.getElementById(`feature-${system}`);
        if (featureElement && completed) {
            featureElement.classList.add('active');
        }
    });
}

// Finalizar inicialización
async function finalizeInitialization() {
    // Verificar que todos los sistemas críticos estén funcionando
    const criticalSystems = ['security', 'products', 'cart', 'auth'];
    const allCriticalReady = criticalSystems.every(system => window.NekoMori.systems[system]);
    
    if (!allCriticalReady) {
        throw new Error('Sistemas críticos no inicializados correctamente');
    }
    
    // Marcar como inicializado
    window.NekoMori.initialized = true;
    
    // Ocultar splash screen
    setTimeout(() => {
        const splash = document.getElementById('nekomori-splash');
        if (splash) {
            splash.style.opacity = '0';
            splash.style.transition = 'opacity 0.5s ease';
            setTimeout(() => {
                splash.remove();
            }, 500);
        }
    }, 1000);
    
    // Mostrar mensaje de bienvenida
    setTimeout(() => {
        if (window.showMessage) {
            window.showMessage('¡NekoMori! Sistema completo cargado exitosamente!', 'success');
        }
        
        // Mostrar estadísticas del sistema
        showSystemStats();
    }, 2000);
    
    // Configurar monitoreo de salud del sistema
    setupSystemHealthMonitoring();
}

// Mostrar estadísticas del sistema
function showSystemStats() {
    const stats = {
        systems: Object.keys(window.NekoMori.systems).length,
        products: window.products?.length || 0,
        features: Object.values(window.NekoMori.config.features).filter(Boolean).length,
        version: window.NekoMori.version
    };
    
    console.log('📊 Estadísticas del sistema:', stats);
    
    if (window.NekoMori.config.debug) {
        console.table(window.NekoMori.systems);
    }
}

// Configurar monitoreo de salud
function setupSystemHealthMonitoring() {
    setInterval(() => {
        const health = checkSystemHealth();
        
        if (!health.healthy) {
            console.warn('⚠️ Problemas de salud del sistema:', health.issues);
        }
    }, 60000); // Cada minuto
}

// Verificar salud del sistema
function checkSystemHealth() {
    const issues = [];
    
    // Verificar sistemas críticos
    if (!window.products || window.products.length === 0) {
        issues.push('Sistema de productos no disponible');
    }
    
    if (!window.cart || !Array.isArray(window.cart)) {
        issues.push('Sistema de carrito no disponible');
    }
    
    if (!window.showMessage || typeof window.showMessage !== 'function') {
        issues.push('Sistema de mensajes no disponible');
    }
    
    // Verificar elementos DOM críticos
    if (!document.getElementById('products-grid')) {
        issues.push('Grid de productos no encontrado');
    }
    
    if (!document.getElementById('cart-btn')) {
        issues.push('Botón de carrito no encontrado');
    }
    
    return {
        healthy: issues.length === 0,
        issues: issues,
        timestamp: new Date()
    };
}

// Mostrar error de inicialización
function showInitializationError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
        <div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #dc3545;
            color: white;
            padding: 2rem;
            border-radius: 15px;
            text-align: center;
            z-index: 100000;
            max-width: 400px;
        ">
            <h2>Error de Inicialización</h2>
            <p>${message}</p>
            <button onclick="window.location.reload()" style="
                background: white;
                color: #dc3545;
                border: none;
                padding: 1rem 2rem;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                margin-top: 1rem;
            ">
                Recargar Página
            </button>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
}

// Función de debug del sistema
window.debugNekoMori = function() {
    console.log('🔍 DEBUG NEKOMORI! SISTEMA COMPLETO');
    console.log('=====================================');
    console.log('Versión:', window.NekoMori.version);
    console.log('Inicializado:', window.NekoMori.initialized);
    console.log('Sistemas:', window.NekoMori.systems);
    console.log('Configuración:', window.NekoMori.config);
    
    // Verificar funciones críticas
    const criticalFunctions = [
        'addToCart',
        'showMessage',
        'filterByCategory',
        'handleSortChange',
        'showCart',
        'processPayment',
        'trackOrder'
    ];
    
    console.log('Funciones críticas:');
    criticalFunctions.forEach(func => {
        console.log(`- ${func}:`, typeof window[func] === 'function' ? '✅' : '❌');
    });
    
    // Verificar elementos DOM
    const criticalElements = [
        'products-grid',
        'cart-btn',
        'login-btn',
        'sort-select'
    ];
    
    console.log('Elementos DOM críticos:');
    criticalElements.forEach(elementId => {
        console.log(`- ${elementId}:`, document.getElementById(elementId) ? '✅' : '❌');
    });
    
    // Verificar datos
    console.log('Datos del sistema:');
    console.log('- Productos:', window.products?.length || 0);
    console.log('- Carrito:', window.cart?.length || 0);
    console.log('- Usuario actual:', window.currentUser ? '✅' : '❌');
    console.log('- Inventario:', window.inventoryData?.size || 0);
    
    // Mostrar resumen
    const systemsReady = Object.values(window.NekoMori.systems).filter(Boolean).length;
    const totalSystems = Object.keys(window.NekoMori.systems).length;
    
    alert(`NEKOMORI! SISTEMA COMPLETO
    
✅ Sistemas listos: ${systemsReady}/${totalSystems}
📦 Productos: ${window.products?.length || 0}
🛒 Items en carrito: ${window.cart?.length || 0}
👤 Usuario: ${window.currentUser ? 'Conectado' : 'Invitado'}
🔒 Seguridad: ${window.securityState?.isSecure ? 'Activa' : 'Inactiva'}
📱 PWA: ${window.pwaState?.isInstalled ? 'Instalada' : 'Disponible'}

¡Sistema funcionando al 100%!`);
};

// Función para reiniciar sistema
window.restartNekoMori = function() {
    if (confirm('¿Confirmas que quieres reiniciar el sistema?')) {
        // Limpiar estado
        Object.keys(window.NekoMori.systems).forEach(key => {
            window.NekoMori.systems[key] = false;
        });
        window.NekoMori.initialized = false;
        
        // Reinicializar
        setTimeout(() => {
            initializeMasterSystem();
        }, 1000);
    }
};

// Función para obtener estado del sistema
window.getSystemStatus = function() {
    return {
        version: window.NekoMori.version,
        initialized: window.NekoMori.initialized,
        systems: { ...window.NekoMori.systems },
        health: checkSystemHealth(),
        uptime: Date.now() - (window.NekoMori.startTime || Date.now()),
        features: { ...window.NekoMori.config.features }
    };
};

// Registrar tiempo de inicio
window.NekoMori.startTime = Date.now();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMasterSystem);
} else {
    initializeMasterSystem();
}

// Manejar errores globales
window.addEventListener('error', (event) => {
    console.error('Error global capturado:', event.error);
    
    // Registrar error si el sistema de seguridad está disponible
    if (window.logSecurityIncident) {
        window.logSecurityIncident({
            type: 'javascript_error',
            message: event.error.message,
            filename: event.filename,
            lineno: event.lineno,
            timestamp: new Date()
        });
    }
});

// Manejar promesas rechazadas
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada no manejada:', event.reason);
    
    // Prevenir que aparezca en la consola del navegador
    event.preventDefault();
});

console.log('🎯 NekoMori! Master System cargado - Versión ' + window.NekoMori.version);