/**
 * Fix simple para el botón de login
 * Soluciona el problema de que no responde al click
 */

console.log('🔧 Cargando fix para botón de login...');

// Función principal que se ejecuta cuando todo está listo
function initializeLoginFix() {
    console.log('🔧 Inicializando fix de login...');
    
    // Esperar a que los elementos estén disponibles
    const checkElements = setInterval(() => {
        const loginBtn = document.getElementById('login-btn');
        const loginModal = document.getElementById('login-modal');
        
        if (loginBtn && loginModal) {
            console.log('✅ Elementos encontrados, configurando...');
            clearInterval(checkElements);
            setupLoginButton(loginBtn, loginModal);
        } else {
            console.log('⏳ Esperando elementos...', { btn: !!loginBtn, modal: !!loginModal });
        }
    }, 100);
    
    // Timeout de seguridad
    setTimeout(() => {
        clearInterval(checkElements);
        console.log('⏰ Timeout alcanzado para búsqueda de elementos');
    }, 10000);
}

function setupLoginButton(loginBtn, loginModal) {
    console.log('🔧 Configurando botón de login...');
    
    // Remover todos los event listeners existentes clonando el elemento
    const newLoginBtn = loginBtn.cloneNode(true);
    loginBtn.parentNode.replaceChild(newLoginBtn, loginBtn);
    
    // Configurar el nuevo event listener
    newLoginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('🔐 ¡Click en botón de login detectado!');
        
        // Mostrar el modal con múltiples métodos para asegurar que funcione
        showLoginModal();
    });
    
    // También agregar el event listener usando onclick como backup
    newLoginBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('🔐 ¡Click via onclick detectado!');
        showLoginModal();
    };
    
    console.log('✅ Event listeners configurados');
    
    // Configurar botón de cerrar
    setupCloseButton(loginModal);
    
    // Test del botón
    setTimeout(() => {
        testLoginButton(newLoginBtn);
    }, 1000);
}

function showLoginModal() {
    console.log('🔐 Mostrando modal de login...');
    
    const loginModal = document.getElementById('login-modal');
    if (!loginModal) {
        console.error('❌ Modal no encontrado');
        return;
    }
    
    // Múltiples métodos para mostrar el modal
    loginModal.style.display = 'block';
    loginModal.style.opacity = '1';
    loginModal.style.visibility = 'visible';
    loginModal.style.zIndex = '10000';
    
    // Agregar clases si existen
    if (loginModal.classList) {
        loginModal.classList.add('show');
        loginModal.classList.remove('hide');
    }
    
    // Prevenir scroll del body
    document.body.style.overflow = 'hidden';
    
    console.log('✅ Modal mostrado');
    
    // Verificar que realmente se mostró
    setTimeout(() => {
        const isVisible = loginModal.offsetWidth > 0 && loginModal.offsetHeight > 0;
        console.log('🔍 Verificación de visibilidad:', isVisible);
        
        if (!isVisible) {
            console.warn('⚠️ Modal no es visible, intentando método alternativo...');
            forceShowModal();
        }
    }, 100);
}

function forceShowModal() {
    console.log('🔓 Forzando visualización del modal...');
    
    const loginModal = document.getElementById('login-modal');
    if (!loginModal) return;
    
    // Método más agresivo
    loginModal.setAttribute('style', `
        display: block !important;
        opacity: 1 !important;
        visibility: visible !important;
        z-index: 10000 !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        background: rgba(0, 0, 0, 0.5) !important;
    `);
    
    console.log('✅ Modal forzado');
}

function setupCloseButton(loginModal) {
    const closeBtn = loginModal.querySelector('.close');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            hideLoginModal();
        });
        console.log('✅ Botón de cerrar configurado');
    }
    
    // Cerrar al hacer click fuera del modal
    loginModal.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            hideLoginModal();
        }
    });
    
    // Cerrar con ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && loginModal.style.display === 'block') {
            hideLoginModal();
        }
    });
}

function hideLoginModal() {
    console.log('❌ Ocultando modal de login...');
    
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.style.display = 'none';
        loginModal.style.opacity = '0';
        loginModal.style.visibility = 'hidden';
        
        if (loginModal.classList) {
            loginModal.classList.remove('show');
            loginModal.classList.add('hide');
        }
        
        // Restaurar scroll del body
        document.body.style.overflow = 'auto';
        
        console.log('✅ Modal ocultado');
    }
}

function testLoginButton(loginBtn) {
    console.log('🧪 Probando botón de login...');
    
    if (!loginBtn) {
        console.error('❌ No se puede probar: botón no encontrado');
        return;
    }
    
    // Verificar que el botón es clickeable
    const rect = loginBtn.getBoundingClientRect();
    const isVisible = rect.width > 0 && rect.height > 0;
    
    console.log('🔍 Estado del botón:', {
        visible: isVisible,
        hasClick: !!loginBtn.onclick,
        hasListeners: !!loginBtn.addEventListener,
        position: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
    });
    
    if (isVisible) {
        console.log('✅ Botón es visible y clickeable');
    } else {
        console.warn('⚠️ Botón puede no ser visible');
    }
}

// Funciones globales para compatibilidad
window.showLogin = function() {
    console.log('🔐 showLogin() llamada globalmente');
    showLoginModal();
};

window.hideLogin = function() {
    console.log('❌ hideLogin() llamada globalmente');
    hideLoginModal();
};

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLoginFix);
} else {
    // DOM ya está listo
    initializeLoginFix();
}

// También inicializar después de un delay para asegurar que todo esté cargado
setTimeout(initializeLoginFix, 500);
setTimeout(initializeLoginFix, 1000);
setTimeout(initializeLoginFix, 2000);

console.log('🔧 Fix de login button cargado completamente');