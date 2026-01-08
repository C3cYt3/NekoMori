// Sistema de Seguridad - NekoMori!
console.log('Cargando sistema de seguridad...');

// Configuración de seguridad
const SECURITY_CONFIG = {
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutos
    sessionTimeout: 30 * 60 * 1000, // 30 minutos
    maxCartItems: 50,
    maxOrderValue: 10000,
    rateLimits: {
        search: { requests: 10, window: 60000 }, // 10 búsquedas por minuto
        addToCart: { requests: 20, window: 60000 }, // 20 items al carrito por minuto
        checkout: { requests: 3, window: 300000 } // 3 checkouts por 5 minutos
    }
};

// Estado de seguridad
let securityState = {
    loginAttempts: new Map(),
    rateLimiters: new Map(),
    sessionData: null,
    lastActivity: Date.now(),
    isSecure: false
};

// Inicializar sistema de seguridad
function initializeSecurity() {
    try {
        console.log('Inicializando sistema de seguridad...');
        
        // Configurar validación de entrada
        setupInputValidation();
        
        // Configurar rate limiting
        setupRateLimiting();
        
        // Configurar monitoreo de sesión
        setupSessionMonitoring();
        
        // Configurar protección CSRF
        setupCSRFProtection();
        
        // Configurar sanitización de datos
        setupDataSanitization();
        
        // Configurar detección de fraude
        setupFraudDetection();
        
        securityState.isSecure = true;
        console.log('Sistema de seguridad inicializado');
        
    } catch (error) {
        console.error('Error inicializando seguridad:', error);
    }
}

// Configurar validación de entrada
function setupInputValidation() {
    // Interceptar todos los formularios
    document.addEventListener('submit', (e) => {
        if (!validateForm(e.target)) {
            e.preventDefault();
            showSecurityAlert('Datos de formulario inválidos');
        }
    });
    
    // Validar inputs en tiempo real
    document.addEventListener('input', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            validateInput(e.target);
        }
    });
}

// Validar formulario
function validateForm(form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateInput(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

// Validar input individual
function validateInput(input) {
    const value = input.value;
    const type = input.type || input.tagName.toLowerCase();
    
    // Validaciones básicas
    if (input.required && !value.trim()) {
        markInputInvalid(input, 'Campo requerido');
        return false;
    }
    
    // Validaciones específicas por tipo
    switch (type) {
        case 'email':
            if (value && !isValidEmail(value)) {
                markInputInvalid(input, 'Email inválido');
                return false;
            }
            break;
            
        case 'tel':
            if (value && !isValidPhone(value)) {
                markInputInvalid(input, 'Teléfono inválido');
                return false;
            }
            break;
            
        case 'text':
            if (value && containsSuspiciousContent(value)) {
                markInputInvalid(input, 'Contenido no permitido');
                return false;
            }
            break;
            
        case 'number':
            const num = parseFloat(value);
            if (value && (isNaN(num) || num < 0)) {
                markInputInvalid(input, 'Número inválido');
                return false;
            }
            break;
    }
    
    // Validar longitud
    if (value.length > 1000) {
        markInputInvalid(input, 'Texto demasiado largo');
        return false;
    }
    
    markInputValid(input);
    return true;
}

// Validar email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
}

// Validar teléfono
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

// Detectar contenido sospechoso
function containsSuspiciousContent(text) {
    const suspiciousPatterns = [
        /<script/i,
        /javascript:/i,
        /on\w+\s*=/i,
        /eval\s*\(/i,
        /document\.cookie/i,
        /window\.location/i
    ];
    
    return suspiciousPatterns.some(pattern => pattern.test(text));
}

// Marcar input como inválido
function markInputInvalid(input, message) {
    input.classList.add('invalid');
    input.classList.remove('valid');
    
    // Mostrar mensaje de error
    let errorMsg = input.parentNode.querySelector('.error-message');
    if (!errorMsg) {
        errorMsg = document.createElement('div');
        errorMsg.className = 'error-message';
        input.parentNode.appendChild(errorMsg);
    }
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
}

// Marcar input como válido
function markInputValid(input) {
    input.classList.add('valid');
    input.classList.remove('invalid');
    
    const errorMsg = input.parentNode.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.style.display = 'none';
    }
}

// Configurar rate limiting
function setupRateLimiting() {
    // Interceptar funciones críticas
    const originalAddToCart = window.addToCart;
    window.addToCart = function(productId) {
        if (!checkRateLimit('addToCart')) {
            showSecurityAlert('Demasiadas solicitudes. Espera un momento.');
            return;
        }
        return originalAddToCart ? originalAddToCart(productId) : null;
    };
    
    const originalPerformSearch = window.performSearch;
    window.performSearch = function() {
        if (!checkRateLimit('search')) {
            showSecurityAlert('Demasiadas búsquedas. Espera un momento.');
            return;
        }
        return originalPerformSearch ? originalPerformSearch() : null;
    };
}

// Verificar rate limit
function checkRateLimit(action) {
    const config = SECURITY_CONFIG.rateLimits[action];
    if (!config) return true;
    
    const now = Date.now();
    const key = `${action}_${getUserId()}`;
    
    if (!securityState.rateLimiters.has(key)) {
        securityState.rateLimiters.set(key, []);
    }
    
    const requests = securityState.rateLimiters.get(key);
    
    // Limpiar requests antiguos
    const validRequests = requests.filter(time => now - time < config.window);
    
    if (validRequests.length >= config.requests) {
        return false;
    }
    
    validRequests.push(now);
    securityState.rateLimiters.set(key, validRequests);
    
    return true;
}

// Obtener ID de usuario para rate limiting
function getUserId() {
    return window.currentUser?.uid || 
           localStorage.getItem('guest-id') || 
           generateGuestId();
}

// Generar ID de invitado
function generateGuestId() {
    const guestId = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('guest-id', guestId);
    return guestId;
}

// Configurar monitoreo de sesión - DESACTIVADO para mejor UX
function setupSessionMonitoring() {
    console.log('Sistema de monitoreo de sesión desactivado para mejor experiencia de usuario');
    
    // Solo actualizar actividad básica sin restricciones
    ['click', 'keypress'].forEach(event => {
        document.addEventListener(event, updateLastActivity, { passive: true });
    });
    
    // Sin timeout de sesión molesto
    // Sin detección de múltiples pestañas
    // Sin alertas de seguridad
}

// Actualizar última actividad
function updateLastActivity() {
    securityState.lastActivity = Date.now();
    localStorage.setItem('nekomori-session-active', Date.now().toString());
}

// Verificar timeout de sesión - DESACTIVADO
function checkSessionTimeout() {
    // Sin timeout de sesión para mejor UX
    // El usuario puede usar la página sin restricciones de tiempo
}

// Manejar timeout de sesión
function handleSessionTimeout() {
    console.log('Sesión expirada por inactividad');
    
    if (window.currentUser) {
        // Cerrar sesión automáticamente
        if (window.signOut) {
            window.signOut();
        }
        
        showSecurityAlert('Tu sesión ha expirado por inactividad. Por favor inicia sesión nuevamente.');
    }
    
    // Limpiar datos sensibles
    clearSensitiveData();
}

// Detectar múltiples pestañas
function handleMultipleTabsDetected() {
    const lastActivity = parseInt(localStorage.getItem('nekomori-session-active') || '0');
    const timeDiff = Date.now() - lastActivity;
    
    if (timeDiff < 5000) { // Otra pestaña activa en los últimos 5 segundos
        console.log('Múltiples pestañas detectadas');
        // En producción: podríamos limitar funcionalidad o mostrar advertencia
    }
}

// Configurar protección CSRF
function setupCSRFProtection() {
    // Generar token CSRF
    const csrfToken = generateCSRFToken();
    sessionStorage.setItem('csrf-token', csrfToken);
    
    // Interceptar requests AJAX
    const originalFetch = window.fetch;
    window.fetch = function(url, options = {}) {
        if (options.method && options.method !== 'GET') {
            options.headers = options.headers || {};
            options.headers['X-CSRF-Token'] = sessionStorage.getItem('csrf-token');
        }
        return originalFetch(url, options);
    };
}

// Generar token CSRF
function generateCSRFToken() {
    return 'csrf_' + Date.now() + '_' + Math.random().toString(36).substr(2, 16);
}

// Configurar sanitización de datos
function setupDataSanitization() {
    // Interceptar localStorage y sessionStorage
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
        const sanitizedValue = sanitizeData(value);
        return originalSetItem.call(this, key, sanitizedValue);
    };
}

// Sanitizar datos
function sanitizeData(data) {
    if (typeof data !== 'string') {
        data = JSON.stringify(data);
    }
    
    // Remover scripts y contenido peligroso
    return data
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
}

// Configurar detección de fraude
function setupFraudDetection() {
    // Monitorear patrones sospechosos
    let rapidClicks = 0;
    let lastClickTime = 0;
    
    document.addEventListener('click', (e) => {
        const now = Date.now();
        
        if (now - lastClickTime < 100) {
            rapidClicks++;
            if (rapidClicks > 10) {
                handleSuspiciousActivity('Clicks demasiado rápidos detectados');
            }
        } else {
            rapidClicks = 0;
        }
        
        lastClickTime = now;
    });
    
    // Monitorear intentos de manipulación del DOM
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.tagName === 'SCRIPT') {
                        handleSuspiciousActivity('Intento de inyección de script detectado');
                    }
                });
            }
        });
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Manejar actividad sospechosa
function handleSuspiciousActivity(reason) {
    console.log('Actividad detectada:', reason, '- Sistema de monitoreo desactivado para mejor UX');
    
    // Sistema de seguridad en modo silencioso
    // No mostrar alertas molestas al usuario
    // Solo log para desarrollo si es necesario
}

// Registrar incidente de seguridad
async function logSecurityIncident(incident) {
    try {
        // Guardar localmente
        const incidents = JSON.parse(localStorage.getItem('security-incidents') || '[]');
        incidents.push(incident);
        localStorage.setItem('security-incidents', JSON.stringify(incidents.slice(-50))); // Mantener últimos 50
        
        // Enviar a Firebase si está disponible
        if (window.db) {
            await window.db.collection('security_incidents').add(incident);
        }
        
    } catch (error) {
        console.error('Error registrando incidente de seguridad:', error);
    }
}

// Validar integridad del carrito
function validateCartIntegrity(cart) {
    if (!Array.isArray(cart)) {
        return { valid: false, reason: 'Carrito no es un array válido' };
    }
    
    if (cart.length > SECURITY_CONFIG.maxCartItems) {
        return { valid: false, reason: 'Demasiados items en el carrito' };
    }
    
    let totalValue = 0;
    for (const item of cart) {
        if (!item.id || !item.price || !item.quantity) {
            return { valid: false, reason: 'Item de carrito inválido' };
        }
        
        if (item.quantity > 100 || item.quantity < 1) {
            return { valid: false, reason: 'Cantidad inválida en item' };
        }
        
        if (item.price < 0 || item.price > 1000) {
            return { valid: false, reason: 'Precio inválido en item' };
        }
        
        totalValue += item.price * item.quantity;
    }
    
    if (totalValue > SECURITY_CONFIG.maxOrderValue) {
        return { valid: false, reason: 'Valor total del pedido excede el límite' };
    }
    
    return { valid: true };
}

// Validar datos de pago
function validatePaymentData(paymentData) {
    const requiredFields = ['cardName', 'shippingName', 'shippingAddress', 'shippingCity', 'shippingZip'];
    
    for (const field of requiredFields) {
        if (!paymentData[field] || paymentData[field].trim().length === 0) {
            return { valid: false, reason: `Campo requerido faltante: ${field}` };
        }
        
        if (paymentData[field].length > 100) {
            return { valid: false, reason: `Campo demasiado largo: ${field}` };
        }
        
        if (containsSuspiciousContent(paymentData[field])) {
            return { valid: false, reason: `Contenido sospechoso en: ${field}` };
        }
    }
    
    // Validar código postal
    if (!/^\d{5}$/.test(paymentData.shippingZip)) {
        return { valid: false, reason: 'Código postal inválido' };
    }
    
    // Validar teléfono si está presente
    if (paymentData.shippingPhone && !isValidPhone(paymentData.shippingPhone)) {
        return { valid: false, reason: 'Teléfono inválido' };
    }
    
    return { valid: true };
}

// Limpiar datos sensibles
function clearSensitiveData() {
    // Limpiar datos del carrito
    localStorage.removeItem('nekomori-cart');
    
    // Limpiar datos de pago temporales
    sessionStorage.removeItem('payment-data');
    sessionStorage.removeItem('checkout-data');
    
    // Limpiar tokens
    sessionStorage.removeItem('csrf-token');
    
    console.log('Datos sensibles limpiados');
}

// Mostrar alerta de seguridad
function showSecurityAlert(message) {
    if (window.showMessage) {
        window.showMessage(message, 'error');
    } else {
        alert('Alerta de Seguridad: ' + message);
    }
}

// Verificar integridad del sistema
function checkSystemIntegrity() {
    const checks = [
        () => typeof window.addToCart === 'function',
        () => typeof window.showMessage === 'function',
        () => document.getElementById('products-grid') !== null,
        () => securityState.isSecure === true
    ];
    
    const results = checks.map(check => {
        try {
            return check();
        } catch (error) {
            return false;
        }
    });
    
    const integrity = results.every(result => result === true);
    
    if (!integrity) {
        handleSuspiciousActivity('Falla en verificación de integridad del sistema');
    }
    
    return integrity;
}

// Integrar con sistemas existentes
function integrateSecurityWithExistingSystems() {
    // Interceptar función de checkout
    const originalProcessPayment = window.processPayment;
    window.processPayment = function(paymentData) {
        // Validar datos de pago
        const validation = validatePaymentData(paymentData);
        if (!validation.valid) {
            showSecurityAlert('Error de validación: ' + validation.reason);
            return Promise.resolve({ success: false, error: validation.reason });
        }
        
        // Validar carrito
        const cartValidation = validateCartIntegrity(window.cart || []);
        if (!cartValidation.valid) {
            showSecurityAlert('Error en carrito: ' + cartValidation.reason);
            return Promise.resolve({ success: false, error: cartValidation.reason });
        }
        
        return originalProcessPayment ? originalProcessPayment(paymentData) : Promise.resolve({ success: false });
    };
}

// Agregar estilos de seguridad
function addSecurityStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .invalid {
            border-color: #dc3545 !important;
            box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25) !important;
        }
        .valid {
            border-color: #28a745 !important;
            box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25) !important;
        }
        .error-message {
            color: #dc3545;
            font-size: 0.875rem;
            margin-top: 0.25rem;
            display: none;
        }
        .security-indicator {
            position: fixed;
            bottom: 10px;
            left: 10px;
            background: #28a745;
            color: white;
            padding: 0.5rem;
            border-radius: 5px;
            font-size: 0.8rem;
            z-index: 10000;
        }
        .security-indicator.warning {
            background: #ffc107;
            color: #212529;
        }
        .security-indicator.danger {
            background: #dc3545;
        }
    `;
    document.head.appendChild(style);
}

// Mostrar indicador de seguridad
function showSecurityIndicator() {
    // Indicador de seguridad desactivado para mejor UX
    console.log('🔒 Indicador de seguridad desactivado');
    
    // Verificar integridad periódicamente
    setInterval(() => {
        const isSecure = checkSystemIntegrity();
        if (isSecure) {
            // Indicador visual desactivado
            console.log('🔒 Seguridad activa (sin indicador visual)');
        } else {
            indicator.className = 'security-indicator danger';
            indicator.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Alerta';
        }
    }, 30000); // Cada 30 segundos
}

// Inicializar sistema de seguridad
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        initializeSecurity();
        integrateSecurityWithExistingSystems();
        addSecurityStyles();
        showSecurityIndicator();
    }, 1000);
});

// Exportar funciones
window.validateCartIntegrity = validateCartIntegrity;
window.validatePaymentData = validatePaymentData;
window.checkSystemIntegrity = checkSystemIntegrity;
window.securityState = securityState;

console.log('Sistema de seguridad cargado!');