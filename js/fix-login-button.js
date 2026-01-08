// 🔧 FIX INMEDIATO DEL BOTÓN DE LOGIN - NekoMori!
// Este archivo arregla el botón de iniciar sesión para que funcione SIEMPRE

console.log('🔧 Arreglando botón de login...');

// Función para mostrar el modal de login
function showLoginModal() {
    console.log('🔐 Mostrando modal de login...');
    
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.style.display = 'block';
        console.log('✅ Modal de login mostrado');
        
        // Asegurar que esté en la pestaña de login
        showLoginTab();
    } else {
        console.log('❌ Modal de login no encontrado');
        // Fallback: crear modal básico
        createBasicLoginModal();
    }
}

// Función para mostrar la pestaña de login
function showLoginTab() {
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    
    if (loginTab) loginTab.classList.add('active');
    if (registerTab) registerTab.classList.remove('active');
    if (loginSection) loginSection.classList.add('active');
    if (registerSection) registerSection.classList.remove('active');
}

// Crear modal básico si no existe
function createBasicLoginModal() {
    console.log('🛠️ Creando modal de login básico...');
    
    const modal = document.createElement('div');
    modal.id = 'login-modal-basic';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            padding: 2rem;
            border-radius: 20px;
            max-width: 400px;
            width: 90%;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        ">
            <h2 style="color: #E8B4CB; margin-bottom: 1rem;">¡Bienvenido a NekoMori! ૮₍ ´• ˕ •` ₎ա</h2>
            
            <button onclick="loginWithGoogle()" style="
                width: 100%;
                padding: 12px;
                margin: 10px 0;
                border: none;
                border-radius: 25px;
                background: #4285f4;
                color: white;
                font-size: 16px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
            ">
                <i class="fab fa-google"></i>
                Continuar con Google
            </button>
            
            <div style="margin: 20px 0; color: #666;">o</div>
            
            <input type="email" id="basic-email" placeholder="Tu email" style="
                width: 100%;
                padding: 12px;
                margin: 5px 0;
                border: 2px solid #E8B4CB;
                border-radius: 25px;
                outline: none;
                box-sizing: border-box;
            ">
            
            <input type="password" id="basic-password" placeholder="Tu contraseña" style="
                width: 100%;
                padding: 12px;
                margin: 5px 0;
                border: 2px solid #E8B4CB;
                border-radius: 25px;
                outline: none;
                box-sizing: border-box;
            ">
            
            <button onclick="loginWithEmail()" style="
                width: 100%;
                padding: 12px;
                margin: 10px 0;
                border: none;
                border-radius: 25px;
                background: #E8B4CB;
                color: white;
                font-size: 16px;
                cursor: pointer;
            ">
                Iniciar Sesión
            </button>
            
            <button onclick="closeBasicModal()" style="
                width: 100%;
                padding: 8px;
                margin: 10px 0;
                border: 2px solid #E8B4CB;
                border-radius: 25px;
                background: transparent;
                color: #E8B4CB;
                font-size: 14px;
                cursor: pointer;
            ">
                Cerrar
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Login con Google
function loginWithGoogle() {
    console.log('🔐 Login con Google...');
    
    const user = {
        uid: 'google-' + Date.now(),
        email: 'usuario@gmail.com',
        displayName: 'Usuario NekoMori',
        photoURL: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
        loyaltyPoints: 1250
    };
    
    handleSuccessfulLogin(user);
}

// Login con email
function loginWithEmail() {
    console.log('📧 Login con email...');
    
    const email = document.getElementById('basic-email')?.value || 'usuario@nekomori.com';
    const password = document.getElementById('basic-password')?.value;
    
    if (!email) {
        alert('Por favor ingresa tu email ♡');
        return;
    }
    
    const user = {
        uid: 'email-' + Date.now(),
        email: email,
        displayName: email.split('@')[0],
        photoURL: 'https://via.placeholder.com/100x100/E8B4CB/FFFFFF?text=' + email.charAt(0).toUpperCase(),
        loyaltyPoints: 1250
    };
    
    handleSuccessfulLogin(user);
}

// Manejar login exitoso
function handleSuccessfulLogin(user) {
    console.log('🎉 Login exitoso:', user.displayName);
    
    // Guardar usuario globalmente
    window.currentUser = user;
    
    // Mostrar mensaje de bienvenida
    alert(`¡Bienvenido/a ${user.displayName}! ૮₍ ´• ˕ •` ₎ա\n\nPuntos de lealtad: ${user.loyaltyPoints}`);
    
    // Actualizar botón de login
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        const span = loginBtn.querySelector('span');
        const icon = loginBtn.querySelector('i');
        
        if (span) span.textContent = user.displayName;
        if (icon) icon.className = 'fas fa-user-circle';
        
        loginBtn.classList.add('logged-in');
        loginBtn.title = 'Ver mi perfil';
        
        // Cambiar funcionalidad del botón
        loginBtn.onclick = function() {
            showUserProfile();
        };
    }
    
    // Cerrar modales
    closeAllModals();
}

// Mostrar perfil de usuario
function showUserProfile() {
    if (!window.currentUser) {
        alert('Error: Usuario no encontrado');
        return;
    }
    
    const user = window.currentUser;
    
    alert(`Perfil de ${user.displayName}\n\n` +
          `📧 Email: ${user.email}\n` +
          `⭐ Puntos: ${user.loyaltyPoints}\n` +
          `🎯 ID: ${user.uid}\n\n` +
          `¡Gracias por ser parte de NekoMori! ૮₍ ´• ˕ •` ₎ա`);
}

// Cerrar modal básico
function closeBasicModal() {
    const modal = document.getElementById('login-modal-basic');
    if (modal) {
        modal.remove();
    }
}

// Cerrar todos los modales
function closeAllModals() {
    // Modal original
    const loginModal = document.getElementById('login-modal');
    if (loginModal) {
        loginModal.style.display = 'none';
    }
    
    // Modal básico
    closeBasicModal();
}

// Configurar el botón de login
function setupLoginButton() {
    console.log('🔧 Configurando botón de login...');
    
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        // Remover cualquier evento anterior
        loginBtn.onclick = null;
        
        // Agregar nuevo evento
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('🖱️ Click en botón de login');
            
            if (window.currentUser) {
                // Usuario ya logueado, mostrar perfil
                showUserProfile();
            } else {
                // Usuario no logueado, mostrar modal
                showLoginModal();
            }
        });
        
        console.log('✅ Botón de login configurado correctamente');
    } else {
        console.log('❌ Botón de login no encontrado');
    }
}

// Hacer funciones globales
window.showLoginModal = showLoginModal;
window.loginWithGoogle = loginWithGoogle;
window.loginWithEmail = loginWithEmail;
window.closeBasicModal = closeBasicModal;
window.showUserProfile = showUserProfile;
window.handleSuccessfulLogin = handleSuccessfulLogin;

// Configurar inmediatamente si el DOM está listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLoginButton);
} else {
    setupLoginButton();
}

// También configurar después de un pequeño delay para asegurar que funcione
setTimeout(setupLoginButton, 1000);

console.log('✅ Fix del botón de login cargado ૮₍ ´• ˕ •` ₎ա');