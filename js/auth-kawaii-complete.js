/**
 * NekoMori Kawaii Authentication System
 * Sistema de autenticación completo con Firebase y diseño kawaii
 */

console.log('🔐 Cargando sistema de autenticación kawaii...');

class KawaiiAuth {
    constructor() {
        this.currentUser = null;
        this.isInitialized = false;
        this.init();
    }

    async init() {
        console.log('🔧 Inicializando sistema de autenticación...');
        
        try {
            // Verificar que Firebase esté cargado
            if (typeof firebase === 'undefined') {
                console.warn('⚠️ Firebase no está cargado, usando modo demo');
                this.initDemoMode();
                return;
            }

            // Configurar Firebase Auth
            await this.initFirebase();
            
            // Interceptar función de login INMEDIATAMENTE
            this.interceptLoginFunction();
            
            // Configurar listeners de estado
            this.setupAuthStateListener();
            
            this.isInitialized = true;
            console.log('✅ Sistema de autenticación inicializado');
            
        } catch (error) {
            console.error('❌ Error inicializando autenticación:', error);
            this.initDemoMode();
        }
    }

    async initFirebase() {
        // Configuración de Firebase (usar la existente)
        const firebaseConfig = {
            apiKey: "AIzaSyBIqbPJyFn3xuPkbbyu2CI-N0j4uIpMEbM",
            authDomain: "nekomori-4bfc2.firebaseapp.com",
            projectId: "nekomori-4bfc2",
            storageBucket: "nekomori-4bfc2.firebasestorage.app",
            messagingSenderId: "523757878326",
            appId: "1:523757878326:web:cb57be506416527d6f2c97",
            measurementId: "G-V83HC9HB6E"
        };

        // Inicializar Firebase si no está inicializado
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }

        // Configurar proveedores de autenticación
        this.googleProvider = new firebase.auth.GoogleAuthProvider();
        this.googleProvider.setCustomParameters({
            prompt: 'select_account'
        });

        console.log('✅ Firebase configurado');
    }

    initDemoMode() {
        console.log('🎭 Iniciando modo demo de autenticación');
        this.isInitialized = true;
        this.interceptLoginFunction();
    }

    interceptLoginFunction() {
        // SOBRESCRIBIR SOLO las funciones de login específicas
        console.log('🔄 Sobrescribiendo funciones de login específicas...');
        
        // Función principal de login - ESTA ES LA IMPORTANTE
        window.showLogin = () => {
            console.log('🔐 Mostrando modal de login kawaii...');
            this.showKawaiiLoginModal();
        };

        // Función de cerrar login
        window.hideLogin = () => {
            console.log('❌ Cerrando modal kawaii...');
            this.closeModal();
        };

        // NO sobrescribir signInWithGoogle global, solo crear nuestra versión
        // window.signInWithGoogle se mantiene para otros usos

        // Limpiar cualquier modal anterior que pueda existir
        this.cleanupOldModals();

        console.log('✅ Funciones de login específicas sobrescritas');
    }

    cleanupOldModals() {
        // Remover SOLO modales de autenticación anteriores, no otros elementos
        console.log('🧹 Limpiando modales de autenticación anteriores...');
        
        // Solo ocultar el modal específico de login anterior
        const loginModal = document.getElementById('login-modal');
        if (loginModal) {
            loginModal.style.display = 'none';
            loginModal.style.visibility = 'hidden';
            loginModal.style.opacity = '0';
            loginModal.style.pointerEvents = 'none';
            console.log('🧹 Modal de login anterior ocultado');
        }

        // Ocultar solo elementos con clase auth-modal que sean de autenticación
        const authModals = document.querySelectorAll('.auth-modal');
        authModals.forEach(element => {
            // Solo si es realmente un modal de autenticación
            if (element.closest('#login-modal') || element.id === 'login-modal') {
                element.style.display = 'none';
                element.style.visibility = 'hidden';
                element.style.opacity = '0';
                element.style.pointerEvents = 'none';
                console.log('🧹 Modal auth anterior ocultado');
            }
        });
    }

    setupAuthStateListener() {
        if (typeof firebase !== 'undefined' && firebase.auth) {
            firebase.auth().onAuthStateChanged((user) => {
                if (user) {
                    this.currentUser = user;
                    this.updateUIForLoggedInUser(user);
                    console.log('✅ Usuario autenticado:', user.displayName || user.email);
                } else {
                    this.currentUser = null;
                    this.updateUIForLoggedOutUser();
                    console.log('👋 Usuario desconectado');
                }
            });
        }
    }

    showKawaiiLoginModal() {
        // Remover modal existente
        const existingModal = document.querySelector('.kawaii-auth-modal');
        if (existingModal) {
            existingModal.remove();
        }

        // Crear modal kawaii
        const modal = document.createElement('div');
        modal.className = 'kawaii-auth-modal';
        modal.innerHTML = this.generateLoginModalHTML();

        document.body.appendChild(modal);
        this.setupModalEvents(modal);

        // Animación de entrada
        setTimeout(() => {
            modal.classList.add('show');
        }, 10);
    }

    generateLoginModalHTML() {
        return `
            <div class="kawaii-auth-overlay">
                <div class="kawaii-auth-content">
                    <button class="kawaii-auth-close">&times;</button>
                    
                    <!-- Decoraciones kawaii -->
                    <div class="kawaii-decorations">
                        <div class="kawaii-heart">♡</div>
                        <div class="kawaii-star">✧</div>
                        <div class="kawaii-flower">🌸</div>
                    </div>
                    
                    <!-- Header -->
                    <div class="kawaii-auth-header">
                        <div class="kawaii-auth-avatar">
                            <div class="avatar-placeholder">ᐢ⑅ᐢ</div>
                        </div>
                        <h2>¡Bienvenido de vuelta!</h2>
                        <p>Inicia sesión para continuar tu experiencia de compra kawaii ♡</p>
                    </div>
                    
                    <!-- Tabs -->
                    <div class="kawaii-auth-tabs">
                        <button class="kawaii-tab active" data-tab="login">
                            <i class="fas fa-sign-in-alt"></i>
                            Iniciar Sesión
                        </button>
                        <button class="kawaii-tab" data-tab="register">
                            <i class="fas fa-user-plus"></i>
                            Registrarse
                        </button>
                    </div>
                    
                    <!-- Login Tab -->
                    <div class="kawaii-tab-content active" id="kawaii-login-tab">
                        <div class="kawaii-social-login">
                            <button class="kawaii-social-btn google" onclick="kawaiiAuth.signInWithGoogle()">
                                <i class="fab fa-google"></i>
                                <span>Continuar con Google</span>
                                <div class="btn-sparkle">✨</div>
                            </button>
                            
                            <button class="kawaii-social-btn phone" onclick="kawaiiAuth.showPhoneLogin()">
                                <i class="fas fa-mobile-alt"></i>
                                <span>Continuar con Teléfono</span>
                                <div class="btn-sparkle">📱</div>
                            </button>
                        </div>
                        
                        <div class="kawaii-divider">
                            <span>o continúa con email</span>
                        </div>
                        
                        <form class="kawaii-email-form" onsubmit="kawaiiAuth.signInWithEmail(event)">
                            <div class="kawaii-input-group">
                                <i class="fas fa-envelope"></i>
                                <input type="email" id="login-email" placeholder="tu-email@kawaii.com" required>
                                <label>Email</label>
                            </div>
                            
                            <div class="kawaii-input-group">
                                <i class="fas fa-lock"></i>
                                <input type="password" id="login-password" placeholder="••••••••" required>
                                <label>Contraseña</label>
                                <button type="button" class="password-toggle" onclick="kawaiiAuth.togglePassword('login-password')">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                            
                            <div class="kawaii-form-options">
                                <label class="kawaii-checkbox">
                                    <input type="checkbox" id="remember-me">
                                    <span class="checkmark">♡</span>
                                    Recordarme
                                </label>
                                <a href="#" class="kawaii-link" onclick="kawaiiAuth.showForgotPassword()">
                                    ¿Olvidaste tu contraseña?
                                </a>
                            </div>
                            
                            <button type="submit" class="kawaii-submit-btn">
                                <i class="fas fa-sign-in-alt"></i>
                                <span>Iniciar Sesión</span>
                                <div class="btn-loading" style="display: none;">
                                    <i class="fas fa-spinner fa-spin"></i>
                                </div>
                            </button>
                        </form>
                    </div>
                    
                    <!-- Register Tab -->
                    <div class="kawaii-tab-content" id="kawaii-register-tab">
                        <div class="kawaii-social-login">
                            <button class="kawaii-social-btn google" onclick="kawaiiAuth.signInWithGoogle()">
                                <i class="fab fa-google"></i>
                                <span>Registrarse con Google</span>
                                <div class="btn-sparkle">✨</div>
                            </button>
                        </div>
                        
                        <div class="kawaii-divider">
                            <span>o crea tu cuenta</span>
                        </div>
                        
                        <form class="kawaii-email-form" onsubmit="kawaiiAuth.signUpWithEmail(event)">
                            <div class="kawaii-input-group">
                                <i class="fas fa-user"></i>
                                <input type="text" id="register-name" placeholder="Tu nombre kawaii" required>
                                <label>Nombre</label>
                            </div>
                            
                            <div class="kawaii-input-group">
                                <i class="fas fa-envelope"></i>
                                <input type="email" id="register-email" placeholder="tu-email@kawaii.com" required>
                                <label>Email</label>
                            </div>
                            
                            <div class="kawaii-input-group">
                                <i class="fas fa-lock"></i>
                                <input type="password" id="register-password" placeholder="••••••••" required minlength="6">
                                <label>Contraseña</label>
                                <button type="button" class="password-toggle" onclick="kawaiiAuth.togglePassword('register-password')">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                            
                            <div class="kawaii-form-options">
                                <label class="kawaii-checkbox">
                                    <input type="checkbox" id="accept-terms" required>
                                    <span class="checkmark">♡</span>
                                    Acepto los <a href="#" class="kawaii-link">términos y condiciones</a>
                                </label>
                            </div>
                            
                            <button type="submit" class="kawaii-submit-btn">
                                <i class="fas fa-user-plus"></i>
                                <span>Crear Cuenta</span>
                                <div class="btn-loading" style="display: none;">
                                    <i class="fas fa-spinner fa-spin"></i>
                                </div>
                            </button>
                        </form>
                    </div>
                    
                    <!-- Footer -->
                    <div class="kawaii-auth-footer">
                        <p>¿Necesitas ayuda? <a href="#" class="kawaii-link">Contáctanos ♡</a></p>
                    </div>
                </div>
            </div>
        `;
    }

    setupModalEvents(modal) {
        // Botón de cerrar
        const closeBtn = modal.querySelector('.kawaii-auth-close');
        closeBtn.addEventListener('click', () => this.closeModal());

        // Click fuera del modal
        const overlay = modal.querySelector('.kawaii-auth-overlay');
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.closeModal();
            }
        });

        // Tabs
        const tabs = modal.querySelectorAll('.kawaii-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Inputs con efectos
        const inputs = modal.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('focus', (e) => this.onInputFocus(e));
            input.addEventListener('blur', (e) => this.onInputBlur(e));
        });

        // Tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.parentNode) {
                this.closeModal();
            }
        });
    }

    switchTab(tabName) {
        // Actualizar tabs
        const tabs = document.querySelectorAll('.kawaii-tab');
        const contents = document.querySelectorAll('.kawaii-tab-content');

        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        contents.forEach(content => {
            content.classList.toggle('active', content.id === `kawaii-${tabName}-tab`);
        });
    }

    onInputFocus(e) {
        const group = e.target.closest('.kawaii-input-group');
        if (group) {
            group.classList.add('focused');
        }
    }

    onInputBlur(e) {
        const group = e.target.closest('.kawaii-input-group');
        if (group) {
            group.classList.remove('focused');
            if (e.target.value) {
                group.classList.add('filled');
            } else {
                group.classList.remove('filled');
            }
        }
    }

    togglePassword(inputId) {
        const input = document.getElementById(inputId);
        const toggle = input.parentNode.querySelector('.password-toggle i');

        if (input.type === 'password') {
            input.type = 'text';
            toggle.className = 'fas fa-eye-slash';
        } else {
            input.type = 'password';
            toggle.className = 'fas fa-eye';
        }
    }

    async signInWithGoogle() {
        try {
            this.showLoading('google');

            if (typeof firebase === 'undefined') {
                // Modo demo
                this.simulateGoogleLogin();
                return;
            }

            const result = await firebase.auth().signInWithPopup(this.googleProvider);
            const user = result.user;

            this.showMessage('¡Bienvenido ' + user.displayName + '! ♡', 'success');
            this.closeModal();

        } catch (error) {
            console.error('Error con Google login:', error);
            this.showMessage('Error al iniciar sesión con Google', 'error');
        } finally {
            this.hideLoading('google');
        }
    }

    async signInWithEmail(event) {
        event.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            this.showLoading('email');

            if (typeof firebase === 'undefined') {
                // Modo demo
                this.simulateEmailLogin(email);
                return;
            }

            const result = await firebase.auth().signInWithEmailAndPassword(email, password);
            const user = result.user;

            this.showMessage('¡Bienvenido de vuelta! ♡', 'success');
            this.closeModal();

        } catch (error) {
            console.error('Error con email login:', error);
            let message = 'Error al iniciar sesión';
            
            if (error.code === 'auth/user-not-found') {
                message = 'Usuario no encontrado';
            } else if (error.code === 'auth/wrong-password') {
                message = 'Contraseña incorrecta';
            } else if (error.code === 'auth/invalid-email') {
                message = 'Email inválido';
            }
            
            this.showMessage(message, 'error');
        } finally {
            this.hideLoading('email');
        }
    }

    async signUpWithEmail(event) {
        event.preventDefault();
        
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;

        try {
            this.showLoading('register');

            if (typeof firebase === 'undefined') {
                // Modo demo
                this.simulateEmailRegister(name, email);
                return;
            }

            const result = await firebase.auth().createUserWithEmailAndPassword(email, password);
            const user = result.user;

            // Actualizar perfil con el nombre
            await user.updateProfile({
                displayName: name
            });

            this.showMessage('¡Cuenta creada exitosamente! Bienvenido ' + name + ' ♡', 'success');
            this.closeModal();

        } catch (error) {
            console.error('Error creando cuenta:', error);
            let message = 'Error al crear cuenta';
            
            if (error.code === 'auth/email-already-in-use') {
                message = 'Este email ya está registrado';
            } else if (error.code === 'auth/weak-password') {
                message = 'La contraseña es muy débil';
            } else if (error.code === 'auth/invalid-email') {
                message = 'Email inválido';
            }
            
            this.showMessage(message, 'error');
        } finally {
            this.hideLoading('register');
        }
    }

    showPhoneLogin() {
        this.closeModal();
        
        // Usar el sistema SMS existente si está disponible
        if (window.smsAuth && window.smsAuth.showSMSModal) {
            window.smsAuth.showSMSModal();
        } else {
            this.showMessage('Función de SMS en desarrollo ♡', 'info');
        }
    }

    showForgotPassword() {
        const email = document.getElementById('login-email').value;
        
        if (!email) {
            this.showMessage('Por favor ingresa tu email primero', 'warning');
            return;
        }

        if (typeof firebase === 'undefined') {
            this.showMessage('Email de recuperación enviado (modo demo) ♡', 'success');
            return;
        }

        firebase.auth().sendPasswordResetEmail(email)
            .then(() => {
                this.showMessage('Email de recuperación enviado ♡', 'success');
            })
            .catch((error) => {
                console.error('Error enviando email:', error);
                this.showMessage('Error enviando email de recuperación', 'error');
            });
    }

    // Simulaciones para modo demo
    simulateGoogleLogin() {
        setTimeout(() => {
            const demoUser = {
                displayName: 'Usuario Kawaii',
                email: 'usuario@kawaii.com',
                photoURL: null,
                uid: 'demo-user-123'
            };
            
            this.currentUser = demoUser;
            this.updateUIForLoggedInUser(demoUser);
            this.showMessage('¡Bienvenido ' + demoUser.displayName + '! ♡ (Demo)', 'success');
            this.closeModal();
        }, 1500);
    }

    simulateEmailLogin(email) {
        setTimeout(() => {
            const demoUser = {
                displayName: email.split('@')[0],
                email: email,
                photoURL: null,
                uid: 'demo-user-email'
            };
            
            this.currentUser = demoUser;
            this.updateUIForLoggedInUser(demoUser);
            this.showMessage('¡Bienvenido de vuelta! ♡ (Demo)', 'success');
            this.closeModal();
        }, 1500);
    }

    simulateEmailRegister(name, email) {
        setTimeout(() => {
            const demoUser = {
                displayName: name,
                email: email,
                photoURL: null,
                uid: 'demo-user-new'
            };
            
            this.currentUser = demoUser;
            this.updateUIForLoggedInUser(demoUser);
            this.showMessage('¡Cuenta creada! Bienvenido ' + name + ' ♡ (Demo)', 'success');
            this.closeModal();
        }, 1500);
    }

    updateUIForLoggedInUser(user) {
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.innerHTML = `
                <div class="user-avatar-small">
                    ${user.photoURL ? 
                        `<img src="${user.photoURL}" alt="${user.displayName}">` : 
                        '<div class="avatar-placeholder">ᐢ⑅ᐢ</div>'
                    }
                </div>
                <span>${user.displayName || user.email}</span>
                <i class="fas fa-chevron-down"></i>
            `;
            
            loginBtn.onclick = () => this.showUserMenu();
        }

        // Actualizar variable global
        window.currentUser = user;
    }

    updateUIForLoggedOutUser() {
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.innerHTML = `
                <i class="fas fa-user"></i>
                <span>Iniciar Sesión</span>
            `;
            
            loginBtn.onclick = () => this.showKawaiiLoginModal();
        }

        // Limpiar variable global
        window.currentUser = null;
    }

    showUserMenu() {
        // Implementar menú de usuario
        this.showMessage('Menú de usuario en desarrollo ♡', 'info');
    }

    async signOut() {
        try {
            if (typeof firebase !== 'undefined' && firebase.auth) {
                await firebase.auth().signOut();
            } else {
                // Modo demo
                this.currentUser = null;
                this.updateUIForLoggedOutUser();
            }
            
            this.showMessage('Sesión cerrada ♡', 'success');
        } catch (error) {
            console.error('Error cerrando sesión:', error);
            this.showMessage('Error cerrando sesión', 'error');
        }
    }

    showLoading(type) {
        const buttons = {
            'google': '.kawaii-social-btn.google',
            'email': '.kawaii-submit-btn',
            'register': '.kawaii-submit-btn'
        };

        const button = document.querySelector(buttons[type]);
        if (button) {
            button.disabled = true;
            const loading = button.querySelector('.btn-loading');
            const text = button.querySelector('span');
            
            if (loading) loading.style.display = 'inline-block';
            if (text) text.style.opacity = '0.7';
        }
    }

    hideLoading(type) {
        const buttons = {
            'google': '.kawaii-social-btn.google',
            'email': '.kawaii-submit-btn',
            'register': '.kawaii-submit-btn'
        };

        const button = document.querySelector(buttons[type]);
        if (button) {
            button.disabled = false;
            const loading = button.querySelector('.btn-loading');
            const text = button.querySelector('span');
            
            if (loading) loading.style.display = 'none';
            if (text) text.style.opacity = '1';
        }
    }

    closeModal() {
        const modal = document.querySelector('.kawaii-auth-modal');
        if (modal) {
            modal.classList.add('closing');
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.remove();
                }
            }, 300);
        }
    }

    showMessage(message, type = 'info') {
        const messageEl = document.createElement('div');
        messageEl.className = `kawaii-message ${type}`;
        messageEl.textContent = message;
        
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196F3'
        };
        
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 15px 20px;
            border-radius: 25px;
            font-weight: 600;
            z-index: 10002;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 4.7s;
        `;
        
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 5000);
    }
}

// Inicializar INMEDIATAMENTE cuando se carga el script
console.log('🚀 Iniciando sistema kawaii inmediatamente...');
window.kawaiiAuth = new KawaiiAuth();

// También inicializar cuando se carga la página (por seguridad)
document.addEventListener('DOMContentLoaded', () => {
    if (!window.kawaiiAuth || !window.kawaiiAuth.isInitialized) {
        console.log('🔄 Reinicializando sistema kawaii...');
        window.kawaiiAuth = new KawaiiAuth();
    }
});

// Inicializar después de un delay corto (para sobrescribir otros sistemas)
setTimeout(() => {
    if (window.kawaiiAuth) {
        window.kawaiiAuth.interceptLoginFunction();
        window.kawaiiAuth.cleanupOldModals();
        console.log('🔄 Sistema kawaii reforzado');
    }
}, 100);

// Inicializar después de un delay más largo (para asegurar sobrescritura)
setTimeout(() => {
    if (window.kawaiiAuth) {
        window.kawaiiAuth.interceptLoginFunction();
        window.kawaiiAuth.cleanupOldModals();
        console.log('🔄 Sistema kawaii asegurado');
    }
}, 1000);

console.log('🔐 Sistema de autenticación kawaii cargado completamente');