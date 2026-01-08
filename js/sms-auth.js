/**
 * NekoMori SMS Authentication
 * Sistema de autenticación por SMS usando Firebase Phone Auth
 */

class SMSAuthentication {
    constructor() {
        this.recaptchaVerifier = null;
        this.confirmationResult = null;
        this.currentPhoneNumber = null;
        this.init();
    }

    init() {
        // Verificar que Firebase esté cargado
        if (typeof firebase === 'undefined') {
            console.error('Firebase no está cargado');
            return;
        }

        // Configurar reCAPTCHA
        this.setupRecaptcha();
        
        // Agregar botón de SMS al modal de login
        this.addSMSLoginOption();
    }

    setupRecaptcha() {
        try {
            this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
                'size': 'invisible',
                'callback': (response) => {
                    console.log('reCAPTCHA resuelto');
                },
                'expired-callback': () => {
                    console.log('reCAPTCHA expirado');
                    this.recaptchaVerifier.render().then(() => {
                        this.recaptchaVerifier.reset();
                    });
                }
            });
        } catch (error) {
            console.error('Error configurando reCAPTCHA:', error);
        }
    }

    addSMSLoginOption() {
        // Buscar el modal de login existente y agregar opción de SMS
        document.addEventListener('click', (e) => {
            if (e.target.id === 'login-btn' || e.target.closest('#login-btn')) {
                setTimeout(() => {
                    this.addSMSButtonToModal();
                }, 100);
            }
        });
    }

    addSMSButtonToModal() {
        const loginModal = document.querySelector('.auth-modal');
        if (!loginModal) return;

        // Verificar si ya existe el botón SMS
        if (loginModal.querySelector('.sms-login-section')) return;

        // Crear sección de SMS
        const smsSection = document.createElement('div');
        smsSection.className = 'sms-login-section';
        smsSection.innerHTML = `
            <div class="auth-divider">
                <span>o continúa con</span>
            </div>
            <button class="sms-login-btn" onclick="window.smsAuth.showSMSModal()">
                <i class="fas fa-sms"></i>
                Iniciar sesión con SMS
            </button>
        `;

        // Insertar después de los botones de Google
        const googleBtn = loginModal.querySelector('.google-login-btn');
        if (googleBtn && googleBtn.parentNode) {
            googleBtn.parentNode.insertBefore(smsSection, googleBtn.nextSibling);
        }

        // Agregar contenedor de reCAPTCHA si no existe
        if (!document.getElementById('recaptcha-container')) {
            const recaptchaDiv = document.createElement('div');
            recaptchaDiv.id = 'recaptcha-container';
            recaptchaDiv.style.display = 'none';
            document.body.appendChild(recaptchaDiv);
        }
    }

    showSMSModal() {
        // Crear modal de SMS
        const modal = document.createElement('div');
        modal.className = 'sms-modal';
        modal.innerHTML = `
            <div class="sms-modal-content">
                <div class="sms-modal-header">
                    <h3>📱 Verificación por SMS</h3>
                    <button class="sms-modal-close">&times;</button>
                </div>
                <div class="sms-modal-body">
                    <div class="sms-step" id="sms-step-1">
                        <div class="sms-icon">
                            <i class="fas fa-mobile-alt"></i>
                        </div>
                        <h4>Ingresa tu número de teléfono</h4>
                        <p>Te enviaremos un código de verificación</p>
                        
                        <div class="phone-input-group">
                            <select class="country-code" id="country-code">
                                <option value="+1">🇺🇸 +1</option>
                                <option value="+52">🇲🇽 +52</option>
                                <option value="+34">🇪🇸 +34</option>
                                <option value="+54">🇦🇷 +54</option>
                                <option value="+56">🇨🇱 +56</option>
                                <option value="+57">🇨🇴 +57</option>
                                <option value="+51">🇵🇪 +51</option>
                                <option value="+81">🇯🇵 +81</option>
                            </select>
                            <input type="tel" id="phone-number" placeholder="123 456 7890" maxlength="15">
                        </div>
                        
                        <button class="sms-send-btn" onclick="window.smsAuth.sendSMSCode()">
                            <i class="fas fa-paper-plane"></i>
                            Enviar código
                        </button>
                        
                        <div class="sms-loading" id="sms-loading" style="display: none;">
                            <i class="fas fa-spinner fa-spin"></i>
                            Enviando código...
                        </div>
                    </div>
                    
                    <div class="sms-step" id="sms-step-2" style="display: none;">
                        <div class="sms-icon">
                            <i class="fas fa-shield-alt"></i>
                        </div>
                        <h4>Ingresa el código de verificación</h4>
                        <p>Enviamos un código a <span id="sent-to-number"></span></p>
                        
                        <div class="verification-code-input">
                            <input type="text" id="verification-code" placeholder="123456" maxlength="6">
                        </div>
                        
                        <button class="sms-verify-btn" onclick="window.smsAuth.verifySMSCode()">
                            <i class="fas fa-check"></i>
                            Verificar código
                        </button>
                        
                        <button class="sms-resend-btn" onclick="window.smsAuth.resendSMSCode()">
                            <i class="fas fa-redo"></i>
                            Reenviar código
                        </button>
                        
                        <div class="sms-loading" id="sms-verify-loading" style="display: none;">
                            <i class="fas fa-spinner fa-spin"></i>
                            Verificando...
                        </div>
                    </div>
                    
                    <div class="sms-step" id="sms-step-success" style="display: none;">
                        <div class="sms-icon success">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <h4>¡Verificación exitosa!</h4>
                        <p>Bienvenido a NekoMori</p>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Eventos del modal
        modal.querySelector('.sms-modal-close').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });

        // Formatear número de teléfono mientras se escribe
        const phoneInput = modal.querySelector('#phone-number');
        phoneInput.addEventListener('input', this.formatPhoneNumber);

        // Permitir solo números en el código de verificación
        const codeInput = modal.querySelector('#verification-code');
        codeInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }

    formatPhoneNumber(e) {
        let value = e.target.value.replace(/\D/g, '');
        let formattedValue = '';
        
        if (value.length > 0) {
            if (value.length <= 3) {
                formattedValue = value;
            } else if (value.length <= 6) {
                formattedValue = value.slice(0, 3) + ' ' + value.slice(3);
            } else {
                formattedValue = value.slice(0, 3) + ' ' + value.slice(3, 6) + ' ' + value.slice(6, 10);
            }
        }
        
        e.target.value = formattedValue;
    }

    async sendSMSCode() {
        const countryCode = document.getElementById('country-code').value;
        const phoneNumber = document.getElementById('phone-number').value.replace(/\s/g, '');
        
        if (!phoneNumber || phoneNumber.length < 8) {
            this.showSMSError('Por favor ingresa un número de teléfono válido');
            return;
        }

        this.currentPhoneNumber = countryCode + phoneNumber;
        
        // Mostrar loading
        document.getElementById('sms-loading').style.display = 'block';
        document.querySelector('.sms-send-btn').disabled = true;

        try {
            // Enviar SMS usando Firebase
            this.confirmationResult = await firebase.auth().signInWithPhoneNumber(
                this.currentPhoneNumber, 
                this.recaptchaVerifier
            );

            // Cambiar al paso 2
            document.getElementById('sms-step-1').style.display = 'none';
            document.getElementById('sms-step-2').style.display = 'block';
            document.getElementById('sent-to-number').textContent = this.currentPhoneNumber;

            console.log('✅ Código SMS enviado');
        } catch (error) {
            console.error('Error enviando SMS:', error);
            this.showSMSError(this.getErrorMessage(error));
        } finally {
            document.getElementById('sms-loading').style.display = 'none';
            document.querySelector('.sms-send-btn').disabled = false;
        }
    }

    async verifySMSCode() {
        const code = document.getElementById('verification-code').value;
        
        if (!code || code.length !== 6) {
            this.showSMSError('Por favor ingresa el código de 6 dígitos');
            return;
        }

        if (!this.confirmationResult) {
            this.showSMSError('Error: No hay código pendiente de verificación');
            return;
        }

        // Mostrar loading
        document.getElementById('sms-verify-loading').style.display = 'block';
        document.querySelector('.sms-verify-btn').disabled = true;

        try {
            // Verificar código
            const result = await this.confirmationResult.confirm(code);
            const user = result.user;

            console.log('✅ Usuario autenticado por SMS:', user.phoneNumber);

            // Mostrar éxito
            document.getElementById('sms-step-2').style.display = 'none';
            document.getElementById('sms-step-success').style.display = 'block';

            // Actualizar UI
            this.updateUIAfterLogin(user);

            // Cerrar modal después de 2 segundos
            setTimeout(() => {
                const modal = document.querySelector('.sms-modal');
                if (modal) {
                    document.body.removeChild(modal);
                }
            }, 2000);

        } catch (error) {
            console.error('Error verificando código:', error);
            this.showSMSError(this.getErrorMessage(error));
        } finally {
            document.getElementById('sms-verify-loading').style.display = 'none';
            document.querySelector('.sms-verify-btn').disabled = false;
        }
    }

    async resendSMSCode() {
        if (!this.currentPhoneNumber) {
            this.showSMSError('Error: No hay número de teléfono');
            return;
        }

        try {
            // Reenviar código
            this.confirmationResult = await firebase.auth().signInWithPhoneNumber(
                this.currentPhoneNumber, 
                this.recaptchaVerifier
            );

            this.showSMSSuccess('Código reenviado exitosamente');
        } catch (error) {
            console.error('Error reenviando SMS:', error);
            this.showSMSError(this.getErrorMessage(error));
        }
    }

    updateUIAfterLogin(user) {
        // Actualizar botón de login
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.innerHTML = `
                <i class="fas fa-user-check"></i>
                <span>${user.phoneNumber}</span>
            `;
            loginBtn.onclick = () => this.showUserMenu();
        }

        // Cerrar modal de login si está abierto
        const authModal = document.querySelector('.auth-modal');
        if (authModal) {
            document.body.removeChild(authModal);
        }
    }

    showUserMenu() {
        // Implementar menú de usuario (similar al existente)
        console.log('Mostrar menú de usuario');
    }

    showSMSError(message) {
        // Crear o actualizar mensaje de error
        let errorDiv = document.querySelector('.sms-error');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'sms-error';
            const activeStep = document.querySelector('.sms-step:not([style*="display: none"])');
            if (activeStep) {
                activeStep.appendChild(errorDiv);
            }
        }
        
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            ${message}
        `;
        
        // Remover después de 5 segundos
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }

    showSMSSuccess(message) {
        // Crear mensaje de éxito
        const successDiv = document.createElement('div');
        successDiv.className = 'sms-success';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle"></i>
            ${message}
        `;
        
        const activeStep = document.querySelector('.sms-step:not([style*="display: none"])');
        if (activeStep) {
            activeStep.appendChild(successDiv);
        }
        
        // Remover después de 3 segundos
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.parentNode.removeChild(successDiv);
            }
        }, 3000);
    }

    getErrorMessage(error) {
        switch (error.code) {
            case 'auth/invalid-phone-number':
                return 'Número de teléfono inválido';
            case 'auth/missing-phone-number':
                return 'Falta el número de teléfono';
            case 'auth/quota-exceeded':
                return 'Se excedió la cuota de SMS. Intenta más tarde';
            case 'auth/user-disabled':
                return 'Esta cuenta ha sido deshabilitada';
            case 'auth/invalid-verification-code':
                return 'Código de verificación inválido';
            case 'auth/code-expired':
                return 'El código ha expirado. Solicita uno nuevo';
            default:
                return 'Error de verificación. Intenta nuevamente';
        }
    }
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que Firebase se cargue
    setTimeout(() => {
        window.smsAuth = new SMSAuthentication();
    }, 1000);
});

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SMSAuthentication;
}