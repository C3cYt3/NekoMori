/**
 * Fix de emergencia para botones que no funcionan
 * Restaura funcionalidad básica de login y favoritos
 */

console.log('🚨 Cargando fix de emergencia para botones...');

// Esperar a que todo esté cargado
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔧 Aplicando fix de emergencia...');
    
    // Fix para botón de login
    setTimeout(() => {
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            // Remover todos los event listeners existentes
            const newLoginBtn = loginBtn.cloneNode(true);
            loginBtn.parentNode.replaceChild(newLoginBtn, loginBtn);
            
            // Agregar nuevo event listener
            newLoginBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('🔐 [EMERGENCY] Click en login detectado');
                
                // Intentar mostrar modal kawaii
                if (window.kawaiiAuth && window.kawaiiAuth.showKawaiiLoginModal) {
                    console.log('✅ [EMERGENCY] Usando sistema kawaii');
                    window.kawaiiAuth.showKawaiiLoginModal();
                } else if (window.showLogin) {
                    console.log('✅ [EMERGENCY] Usando showLogin global');
                    window.showLogin();
                } else {
                    console.log('⚠️ [EMERGENCY] Creando modal básico');
                    createBasicLoginModal();
                }
            });
            
            console.log('✅ [EMERGENCY] Botón de login reparado');
        }
    }, 500);
    
    // Fix para botón de favoritos
    setTimeout(() => {
        const favoritesBtn = document.getElementById('favorites-btn');
        if (favoritesBtn) {
            // Remover todos los event listeners existentes
            const newFavoritesBtn = favoritesBtn.cloneNode(true);
            favoritesBtn.parentNode.replaceChild(newFavoritesBtn, favoritesBtn);
            
            // Agregar nuevo event listener
            newFavoritesBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('💖 [EMERGENCY] Click en favoritos detectado');
                
                // Intentar mostrar favoritos
                if (window.showFavorites) {
                    console.log('✅ [EMERGENCY] Usando showFavorites');
                    window.showFavorites();
                } else if (window.favoritesRenderer && window.favoritesRenderer.showFavoritesModal) {
                    console.log('✅ [EMERGENCY] Usando favoritesRenderer');
                    window.favoritesRenderer.showFavoritesModal();
                } else {
                    console.log('⚠️ [EMERGENCY] Creando modal básico de favoritos');
                    createBasicFavoritesModal();
                }
            });
            
            console.log('✅ [EMERGENCY] Botón de favoritos reparado');
        }
    }, 500);
});

// Función de emergencia para crear modal básico de login
function createBasicLoginModal() {
    console.log('🚨 Creando modal básico de login...');
    
    // Remover modal existente si hay
    const existing = document.getElementById('emergency-login-modal');
    if (existing) existing.remove();
    
    const modal = document.createElement('div');
    modal.id = 'emergency-login-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        z-index: 10001;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
    `;
    
    modal.innerHTML = `
        <div style="
            background: linear-gradient(135deg, #FFE4E6 0%, #FFC0CB 50%, #FFB6C1 100%);
            border-radius: 25px;
            padding: 40px;
            max-width: 400px;
            width: 90%;
            text-align: center;
            box-shadow: 0 15px 35px rgba(255, 105, 180, 0.3);
            border: 3px solid rgba(255, 182, 193, 0.3);
            position: relative;
        ">
            <button onclick="closeEmergencyModal()" style="
                position: absolute;
                top: 15px;
                right: 15px;
                background: rgba(255, 255, 255, 0.3);
                border: none;
                color: #FF69B4;
                width: 35px;
                height: 35px;
                border-radius: 50%;
                font-size: 18px;
                cursor: pointer;
                font-weight: bold;
            ">&times;</button>
            
            <h2 style="
                color: #8B4B8C;
                font-size: 2em;
                font-weight: 700;
                margin-bottom: 20px;
                background: linear-gradient(45deg, #FF69B4, #8B4B8C, #FFB6C1);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            ">¡Sistema en Reparación! 🔧</h2>
            
            <p style="color: #B8860B; margin-bottom: 30px; font-size: 1.1em;">
                El sistema de autenticación está siendo reparado.<br>
                Por favor, recarga la página e intenta de nuevo.
            </p>
            
            <button onclick="location.reload()" style="
                background: linear-gradient(135deg, #FF69B4, #FFB6C1);
                border: none;
                color: white;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                box-shadow: 0 6px 20px rgba(255, 105, 180, 0.3);
                margin: 10px;
            ">🔄 Recargar Página</button>
            
            <button onclick="closeEmergencyModal()" style="
                background: linear-gradient(135deg, #8B4B8C, #B8860B);
                border: none;
                color: white;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                box-shadow: 0 6px 20px rgba(139, 75, 140, 0.3);
                margin: 10px;
            ">❌ Cerrar</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Función de emergencia para crear modal básico de favoritos
function createBasicFavoritesModal() {
    console.log('🚨 Creando modal básico de favoritos...');
    
    const favorites = JSON.parse(localStorage.getItem('nekomori_favorites')) || [];
    
    // Remover modal existente si hay
    const existing = document.getElementById('emergency-favorites-modal');
    if (existing) existing.remove();
    
    const modal = document.createElement('div');
    modal.id = 'emergency-favorites-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        z-index: 10001;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
    `;
    
    const favoritesHtml = favorites.length > 0 
        ? favorites.map(fav => `
            <div style="
                background: rgba(255, 255, 255, 0.8);
                border-radius: 15px;
                padding: 15px;
                margin: 10px 0;
                border: 2px solid rgba(255, 182, 193, 0.3);
            ">
                <h4 style="color: #8B4B8C; margin-bottom: 5px;">${fav.name}</h4>
                <p style="color: #FF69B4; font-weight: 600;">${fav.price}</p>
            </div>
        `).join('')
        : '<p style="color: #8B4B8C; font-style: italic;">No tienes favoritos aún 💔</p>';
    
    modal.innerHTML = `
        <div style="
            background: linear-gradient(135deg, #FFE4E6 0%, #FFC0CB 50%, #FFB6C1 100%);
            border-radius: 25px;
            padding: 40px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            text-align: center;
            box-shadow: 0 15px 35px rgba(255, 105, 180, 0.3);
            border: 3px solid rgba(255, 182, 193, 0.3);
            position: relative;
        ">
            <button onclick="closeEmergencyModal()" style="
                position: absolute;
                top: 15px;
                right: 15px;
                background: rgba(255, 255, 255, 0.3);
                border: none;
                color: #FF69B4;
                width: 35px;
                height: 35px;
                border-radius: 50%;
                font-size: 18px;
                cursor: pointer;
                font-weight: bold;
            ">&times;</button>
            
            <h2 style="
                color: #8B4B8C;
                font-size: 2em;
                font-weight: 700;
                margin-bottom: 20px;
                background: linear-gradient(45deg, #FF69B4, #8B4B8C, #FFB6C1);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            ">💖 Tus Favoritos</h2>
            
            <div style="text-align: left;">
                ${favoritesHtml}
            </div>
            
            <button onclick="closeEmergencyModal()" style="
                background: linear-gradient(135deg, #FF69B4, #FFB6C1);
                border: none;
                color: white;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                box-shadow: 0 6px 20px rgba(255, 105, 180, 0.3);
                margin-top: 20px;
            ">❌ Cerrar</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Función para cerrar modales de emergencia
function closeEmergencyModal() {
    const modals = [
        document.getElementById('emergency-login-modal'),
        document.getElementById('emergency-favorites-modal')
    ];
    
    modals.forEach(modal => {
        if (modal) modal.remove();
    });
}

// Hacer funciones globales
window.createBasicLoginModal = createBasicLoginModal;
window.createBasicFavoritesModal = createBasicFavoritesModal;
window.closeEmergencyModal = closeEmergencyModal;

console.log('✅ Fix de emergencia cargado completamente');