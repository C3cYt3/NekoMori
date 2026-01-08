// Profile Management for NekoMori! ૮₍ ´• ˕ •` ₎ა

// Mock user data
let currentUser = {
    name: "Usuario NekoMori!",
    email: "usuario@nekomori.com",
    avatar: null,
    loyaltyPoints: 1250,
    memberSince: "2024-01-15",
    orders: [
        {
            id: "NK240001",
            date: "2024-12-10",
            status: "delivered",
            items: [
                { name: "Manga Sailor Moon", emoji: "📚", quantity: 2 },
                { name: "Stickers Exclusivos", emoji: "✨", quantity: 1 }
            ],
            total: 45.99
        },
        {
            id: "NK240002",
            date: "2024-12-08",
            status: "shipped",
            items: [
                { name: "Album J-Pop", emoji: "🎵", quantity: 1 }
            ],
            total: 25.50
        },
        {
            id: "NK240003",
            date: "2024-12-05",
            status: "processing",
            items: [
                { name: "Comic Exclusivo", emoji: "📖", quantity: 3 }
            ],
            total: 67.25
        }
    ],
    favorites: [
        { id: 1, name: "Manga Naruto", emoji: "🍥", price: 15.99 },
        { id: 2, name: "Album BTS", emoji: "💜", price: 29.99 },
        { id: 3, name: "Stickers Anime", emoji: "⭐", price: 8.50 },
        { id: 4, name: "Figura Exclusiva", emoji: "🎀", price: 45.00 }
    ],
    addresses: [
        {
            id: 1,
            name: "Casa",
            street: "Calle Principal 123",
            city: "Ciudad Anime",
            zipCode: "12345",
            isDefault: true
        }
    ],
    paymentMethods: [
        {
            id: 1,
            type: "card",
            last4: "1234",
            brand: "Visa",
            isDefault: true
        }
    ],
    coupons: [
        { id: 1, code: "NEKOMORI10", discount: "10%", expires: "2024-12-31" },
        { id: 2, code: "MANGA20", discount: "20%", expires: "2024-12-25" },
        { id: 3, code: "NEWUSER", discount: "$5", expires: "2024-12-20" }
    ]
};

// Show profile modal
function showProfile() {
    const profileModal = document.getElementById('profile-modal');
    if (profileModal) {
        updateProfileDisplay();
        profileModal.style.display = 'block';
    }
}

// Hide profile modal
function hideProfile() {
    const profileModal = document.getElementById('profile-modal');
    if (profileModal) {
        profileModal.style.display = 'none';
    }
}

// Update profile display
function updateProfileDisplay() {
    const nameElement = document.getElementById('profile-name');
    const emailElement = document.getElementById('profile-email');
    const avatarElement = document.querySelector('.profile-avatar');
    
    // Use Google user data if available, otherwise use local data
    const userData = window.currentUser || currentUser;
    
    if (nameElement) {
        nameElement.textContent = userData.displayName || userData.name || 'Usuario NekoMori!';
    }
    
    if (emailElement) {
        emailElement.textContent = userData.email || 'usuario@nekomori.com';
    }
    
    // Update avatar with Google photo if available
    if (avatarElement && userData.photoURL) {
        avatarElement.innerHTML = `<img src="${userData.photoURL}" alt="Foto de perfil" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    } else if (avatarElement && !userData.photoURL) {
        // Reset to default icon if no photo
        avatarElement.innerHTML = '<i class="fas fa-user-circle"></i>';
    }
}

// Show specific profile section
function showProfileSection(section) {
    const sectionModal = document.getElementById('profile-section-modal');
    const sectionTitle = document.getElementById('section-title');
    const sectionContent = document.getElementById('section-content');
    
    if (!sectionModal || !sectionTitle || !sectionContent) return;
    
    // Hide profile modal
    hideProfile();
    
    // Set title and content based on section
    switch (section) {
        case 'orders':
            sectionTitle.textContent = 'Mis Pedidos';
            sectionContent.innerHTML = generateOrdersContent();
            break;
        case 'favorites':
            sectionTitle.textContent = 'Favoritos';
            sectionContent.innerHTML = generateFavoritesContent();
            break;
        case 'reviews':
            sectionTitle.textContent = 'Mis Reseñas';
            sectionContent.innerHTML = generateReviewsContent();
            break;
        case 'addresses':
            sectionTitle.textContent = 'Direcciones';
            sectionContent.innerHTML = generateAddressesContent();
            break;
        case 'payment':
            sectionTitle.textContent = 'Métodos de Pago';
            sectionContent.innerHTML = generatePaymentContent();
            break;
        case 'coupons':
            sectionTitle.textContent = 'Cupones';
            sectionContent.innerHTML = generateCouponsContent();
            break;
        case 'offers':
            sectionTitle.textContent = 'Ofertas Especiales';
            sectionContent.innerHTML = generateOffersContent();
            break;
        case 'subscriptions':
            sectionTitle.textContent = 'Suscripciones';
            sectionContent.innerHTML = generateSubscriptionsContent();
            break;
        case 'notifications':
            sectionTitle.textContent = 'Notificaciones';
            sectionContent.innerHTML = generateNotificationsContent();
            break;
        case 'loyalty-points':
            sectionTitle.textContent = 'Puntos de Lealtad';
            sectionContent.innerHTML = generateLoyaltyPointsContent();
            break;
        case 'manga-collection':
            sectionTitle.textContent = 'Mi Colección Manga';
            sectionContent.innerHTML = generateMangaCollectionContent();
            break;
        case 'wishlist':
            sectionTitle.textContent = 'Lista de Deseos';
            sectionContent.innerHTML = generateWishlistContent();
            break;
        case 'community':
            sectionTitle.textContent = 'Comunidad Exclusiva';
            sectionContent.innerHTML = generateCommunityContent();
            break;
        case 'settings':
            sectionTitle.textContent = 'Configuración';
            sectionContent.innerHTML = generateSettingsContent();
            break;
        case 'help':
            sectionTitle.textContent = 'Ayuda';
            sectionContent.innerHTML = generateHelpContent();
            break;
        case 'about':
            sectionTitle.textContent = 'Acerca de NekoMori!';
            sectionContent.innerHTML = generateAboutContent();
            break;
        default:
            sectionTitle.textContent = 'Sección';
            sectionContent.innerHTML = '<p>Contenido en desarrollo ૮₍ ´• ˕ •` ₎ა</p>';
    }
    
    // Show section modal
    sectionModal.style.display = 'block';
}

// Generate content functions
function generateOrdersContent() {
    if (currentUser.orders.length === 0) {
        return `
            <div style="text-align: center; padding: 3rem;">
                <i class="fas fa-shopping-bag" style="font-size: 4rem; color: var(--primary-pink); margin-bottom: 1rem;"></i>
                <h3>No tienes pedidos aún</h3>
                <p>¡Explora nuestros productos exclusivos y haz tu primer pedido! ✨</p>
                <button class="cta-button" onclick="backToProfile(); scrollToProducts();">Explorar Productos</button>
            </div>
        `;
    }
    
    return currentUser.orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-id">#${order.id}</span>
                <span class="order-status ${order.status}">
                    ${order.status === 'delivered' ? 'Entregado' : 
                      order.status === 'shipped' ? 'Enviado' : 'Procesando'}
                </span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <span>${item.emoji}</span>
                        <span>${item.name} (${item.quantity})</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total">Total: $${order.total}</div>
            <div style="margin-top: 1rem;">
                <button class="points-btn" onclick="trackOrder('${order.id}')">
                    <i class="fas fa-truck"></i> Rastrear Pedido
                </button>
            </div>
        </div>
    `).join('');
}

function generateFavoritesContent() {
    if (currentUser.favorites.length === 0) {
        return `
            <div style="text-align: center; padding: 3rem;">
                <i class="fas fa-heart" style="font-size: 4rem; color: var(--primary-pink); margin-bottom: 1rem;"></i>
                <h3>No tienes favoritos aún</h3>
                <p>Agrega productos a tus favoritos para encontrarlos fácilmente ૮₍ ´• ˕ •` ₎ა</p>
            </div>
        `;
    }
    
    return `
        <div class="favorites-grid">
            ${currentUser.favorites.map(item => `
                <div class="favorite-item">
                    <button class="remove-favorite" onclick="removeFavorite(${item.id})">
                        <i class="fas fa-times"></i>
                    </button>
                    <div class="favorite-emoji">${item.emoji}</div>
                    <div class="favorite-name">${item.name}</div>
                    <div class="favorite-price">$${item.price}</div>
                    <button class="points-btn" style="margin-top: 0.5rem; width: 100%;" onclick="addToCartFromFavorites(${item.id})">
                        Agregar al Carrito
                    </button>
                </div>
            `).join('')}
        </div>
    `;
}

function generateLoyaltyPointsContent() {
    return `
        <div class="points-card">
            <div class="points-balance">${currentUser.loyaltyPoints}</div>
            <div class="points-label">Puntos de Lealtad</div>
            <p>¡Usa tus puntos para obtener descuentos especiales!</p>
            <div class="points-actions">
                <button class="points-btn" onclick="redeemPoints()">Canjear Puntos</button>
                <button class="points-btn" onclick="earnMorePoints()">Ganar Más</button>
            </div>
        </div>
        
        <div style="margin-top: 2rem;">
            <h3 style="color: var(--primary-pink); margin-bottom: 1rem;">¿Cómo ganar puntos?</h3>
            <div class="menu-items">
                <div class="menu-item">
                    <i class="fas fa-shopping-cart"></i>
                    <span>Compra productos (1 punto = $1)</span>
                    <span class="menu-badge">+10</span>
                </div>
                <div class="menu-item">
                    <i class="fas fa-star"></i>
                    <span>Deja reseñas</span>
                    <span class="menu-badge">+25</span>
                </div>
                <div class="menu-item">
                    <i class="fas fa-share"></i>
                    <span>Comparte en redes sociales</span>
                    <span class="menu-badge">+15</span>
                </div>
                <div class="menu-item">
                    <i class="fas fa-birthday-cake"></i>
                    <span>En tu cumpleaños</span>
                    <span class="menu-badge special">+100</span>
                </div>
            </div>
        </div>
    `;
}

function generateCouponsContent() {
    return `
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--primary-pink); margin-bottom: 1rem;">Cupones Disponibles</h3>
            ${currentUser.coupons.map(coupon => `
                <div class="order-card" style="background: linear-gradient(135deg, #fff, var(--light-pink));">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <div style="font-weight: 700; font-size: 1.2rem; color: var(--primary-pink);">${coupon.code}</div>
                            <div style="color: var(--text-dark); margin: 0.5rem 0;">Descuento: ${coupon.discount}</div>
                            <div style="font-size: 0.9rem; color: var(--text-light);">Expira: ${coupon.expires}</div>
                        </div>
                        <button class="points-btn" onclick="copyCoupon('${coupon.code}')">
                            <i class="fas fa-copy"></i> Copiar
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function generateReviewsContent() {
    return `
        <div style="text-align: center; padding: 3rem;">
            <i class="fas fa-star" style="font-size: 4rem; color: var(--primary-pink); margin-bottom: 1rem;"></i>
            <h3>¡Comparte tu experiencia!</h3>
            <p>Ayuda a otros usuarios con tus reseñas ✨</p>
            <button class="cta-button" onclick="showMessage('¡Función en desarrollo! ૮₍ ´• ˕ •` ₎ა', 'success')">
                Escribir Reseña
            </button>
        </div>
    `;
}

function generateSettingsContent() {
    return `
        <div class="settings-section">
            <div class="settings-group">
                <h4>Cuenta</h4>
                <div class="menu-items">
                    <div class="menu-item" onclick="showEditProfile()">
                        <i class="fas fa-user-edit"></i>
                        <span>Editar Perfil</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                    <div class="menu-item" onclick="showChangePassword()">
                        <i class="fas fa-key"></i>
                        <span>Cambiar Contraseña</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </div>
            </div>
            
            <div class="settings-group">
                <h4>Notificaciones</h4>
                <div class="menu-items">
                    <div class="menu-item" onclick="toggleSetting('notifications')">
                        <i class="fas fa-bell"></i>
                        <span>Notificaciones Push</span>
                        <div class="toggle-switch active" id="toggle-notifications"></div>
                    </div>
                    <div class="menu-item" onclick="toggleSetting('email')">
                        <i class="fas fa-envelope"></i>
                        <span>Notificaciones por Email</span>
                        <div class="toggle-switch active" id="toggle-email"></div>
                    </div>
                    <div class="menu-item" onclick="toggleSetting('marketing')">
                        <i class="fas fa-bullhorn"></i>
                        <span>Ofertas y Promociones</span>
                        <div class="toggle-switch" id="toggle-marketing"></div>
                    </div>
                </div>
            </div>
            
            <div class="settings-group">
                <h4>Preferencias</h4>
                <div class="menu-items">
                    <div class="menu-item" onclick="toggleSetting('theme')">
                        <i class="fas fa-palette"></i>
                        <span>Tema Oscuro</span>
                        <div class="toggle-switch" id="toggle-theme"></div>
                    </div>
                    <div class="menu-item" onclick="changeLanguage()">
                        <i class="fas fa-language"></i>
                        <span>Idioma</span>
                        <span class="setting-value">Español</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                    <div class="menu-item" onclick="changeCurrency()">
                        <i class="fas fa-dollar-sign"></i>
                        <span>Moneda</span>
                        <span class="setting-value">USD</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </div>
            </div>
            
            <div class="settings-group">
                <h4>Privacidad</h4>
                <div class="menu-items">
                    <div class="menu-item" onclick="showPrivacySettings()">
                        <i class="fas fa-shield-alt"></i>
                        <span>Configuración de Privacidad</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                    <div class="menu-item" onclick="downloadData()">
                        <i class="fas fa-download"></i>
                        <span>Descargar mis Datos</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                    <div class="menu-item danger" onclick="deleteAccount()">
                        <i class="fas fa-trash"></i>
                        <span>Eliminar Cuenta</span>
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Utility functions
function backToProfile() {
    const sectionModal = document.getElementById('profile-section-modal');
    if (sectionModal) {
        sectionModal.style.display = 'none';
    }
    showProfile();
}

function removeFavorite(id) {
    currentUser.favorites = currentUser.favorites.filter(item => item.id !== id);
    showProfileSection('favorites');
    showMessage('Producto eliminado de favoritos ૮₍ ´• ˕ •` ₎ა', 'success');
}

function copyCoupon(code) {
    navigator.clipboard.writeText(code).then(() => {
        showMessage(`Cupón ${code} copiado ૮₍ ´• ˕ •` ₎ა`, 'success');
    });
}

function trackOrder(orderId) {
    showMessage(`Rastreando pedido ${orderId}... ૮₍ ´• ˕ •` ₎ა`, 'success');
    // Here you would integrate with tracking API
}

function redeemPoints() {
    showMessage('¡Función de canje en desarrollo! ૮₍ ´• ˕ •` ₎ა', 'success');
}

function earnMorePoints() {
    backToProfile();
    scrollToProducts();
    showMessage('¡Explora productos para ganar más puntos! ૮₍ ´• ˕ •` ₎ა', 'success');
}

function logout() {
    if (confirm('¿Confirmas que quieres cerrar sesión?')) {
        // Clear user data
        currentUser = null;
        window.currentUser = null;
        
        // Hide profile modal
        hideProfile();
        
        // Reset login button state
        resetLoginButtonState();
        
        // Show success message
        showMessage('Sesión cerrada. ¡Vuelve pronto! ૮₍ ´• ˕ •` ₎ა', 'success');
    }
}

// Function to reset login button state
function resetLoginButtonState() {
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        const span = loginBtn.querySelector('span');
        const icon = loginBtn.querySelector('i');
        
        // Reset text and icon
        if (span) span.textContent = 'Iniciar Sesión';
        if (icon) icon.className = 'fas fa-user';
        
        // Remove logged-in styling
        loginBtn.classList.remove('logged-in');
        loginBtn.title = 'Iniciar sesión';
    }
}

// Enhanced content generators with full functionality
function generateAddressesContent() {
    return `
        <div class="addresses-section">
            <div class="addresses-header">
                <h3>Mis Direcciones</h3>
                <button class="add-address-btn" onclick="showAddAddressForm()">
                    <i class="fas fa-plus"></i> Agregar Dirección
                </button>
            </div>
            
            <div class="addresses-list">
                ${currentUser.addresses.map(address => `
                    <div class="address-card ${address.isDefault ? 'default' : ''}">
                        <div class="address-header">
                            <h4>${address.name}</h4>
                            ${address.isDefault ? '<span class="default-badge">Principal</span>' : ''}
                        </div>
                        <div class="address-details">
                            <p><i class="fas fa-map-marker-alt"></i> ${address.street}</p>
                            <p><i class="fas fa-city"></i> ${address.city}, ${address.zipCode}</p>
                        </div>
                        <div class="address-actions">
                            <button class="edit-btn" onclick="editAddress(${address.id})">
                                <i class="fas fa-edit"></i> Editar
                            </button>
                            ${!address.isDefault ? `
                                <button class="delete-btn" onclick="deleteAddress(${address.id})">
                                    <i class="fas fa-trash"></i> Eliminar
                                </button>
                            ` : ''}
                            ${!address.isDefault ? `
                                <button class="default-btn" onclick="setDefaultAddress(${address.id})">
                                    <i class="fas fa-star"></i> Hacer Principal
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div id="add-address-form" class="add-form" style="display: none;">
                <h4>Nueva Dirección</h4>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Nombre de la dirección</label>
                        <input type="text" id="address-name" placeholder="Casa, Trabajo, etc.">
                    </div>
                    <div class="form-group">
                        <label>Calle y número</label>
                        <input type="text" id="address-street" placeholder="Calle Principal 123">
                    </div>
                    <div class="form-group">
                        <label>Ciudad</label>
                        <input type="text" id="address-city" placeholder="Ciudad de México">
                    </div>
                    <div class="form-group">
                        <label>Código Postal</label>
                        <input type="text" id="address-zip" placeholder="12345">
                    </div>
                </div>
                <div class="form-actions">
                    <button class="cancel-btn" onclick="hideAddAddressForm()">Cancelar</button>
                    <button class="save-btn" onclick="saveNewAddress()">Guardar Dirección</button>
                </div>
            </div>
        </div>
    `;
}

function generatePaymentContent() {
    return `
        <div class="payment-section">
            <div class="payment-header">
                <h3>Métodos de Pago</h3>
                <button class="add-payment-btn" onclick="showAddPaymentForm()">
                    <i class="fas fa-plus"></i> Agregar Tarjeta
                </button>
            </div>
            
            <div class="payment-methods">
                ${generatePaymentMethods()}
            </div>
            
            <div id="add-payment-form" class="add-form" style="display: none;">
                <h4>Nueva Tarjeta</h4>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Número de tarjeta</label>
                        <input type="text" id="card-number" placeholder="1234 5678 9012 3456" maxlength="19">
                    </div>
                    <div class="form-group">
                        <label>Nombre en la tarjeta</label>
                        <input type="text" id="card-name" placeholder="Juan Pérez">
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Fecha de vencimiento</label>
                            <input type="text" id="card-expiry" placeholder="MM/AA" maxlength="5">
                        </div>
                        <div class="form-group">
                            <label>CVV</label>
                            <input type="text" id="card-cvv" placeholder="123" maxlength="4">
                        </div>
                    </div>
                </div>
                <div class="form-actions">
                    <button class="cancel-btn" onclick="hideAddPaymentForm()">Cancelar</button>
                    <button class="save-btn" onclick="saveNewPayment()">Agregar Tarjeta</button>
                </div>
            </div>
        </div>
    `;
}

function generatePaymentMethods() {
    const paymentMethods = [
        { id: 1, type: "Visa", last4: "1234", expiry: "12/26", isDefault: true },
        { id: 2, type: "Mastercard", last4: "5678", expiry: "08/25", isDefault: false },
        { id: 3, type: "American Express", last4: "9012", expiry: "03/27", isDefault: false }
    ];
    
    return paymentMethods.map(method => `
        <div class="payment-card ${method.isDefault ? 'default' : ''}">
            <div class="card-header">
                <div class="card-brand">
                    <i class="fab fa-cc-${method.type.toLowerCase().replace(' ', '-')}"></i>
                    <span>${method.type}</span>
                </div>
                ${method.isDefault ? '<span class="default-badge">Principal</span>' : ''}
            </div>
            <div class="card-details">
                <p class="card-number">•••• •••• •••• ${method.last4}</p>
                <p class="card-expiry">Vence: ${method.expiry}</p>
            </div>
            <div class="card-actions">
                <button class="edit-btn" onclick="editPaymentMethod(${method.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                ${!method.isDefault ? `
                    <button class="delete-btn" onclick="deletePaymentMethod(${method.id})">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                    <button class="default-btn" onclick="setDefaultPayment(${method.id})">
                        <i class="fas fa-star"></i> Hacer Principal
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function generateSubscriptionsContent() {
    const subscriptionPlans = [
        {
            id: 1,
            name: "NekoMori Basic",
            price: "$9.99/mes",
            features: ["Envío gratis en pedidos >$25", "Acceso anticipado a nuevos productos", "5% descuento en todos los productos"],
            color: "linear-gradient(135deg, #E8B4CB, #F0C4D8)",
            popular: false
        },
        {
            id: 2,
            name: "NekoMori Plus",
            price: "$19.99/mes",
            features: ["Envío gratis en todos los pedidos", "Acceso VIP a productos exclusivos", "15% descuento en todos los productos", "Soporte prioritario", "Regalos mensuales sorpresa"],
            color: "linear-gradient(135deg, #FFD700, #FFA500)",
            popular: true
        },
        {
            id: 3,
            name: "NekoMori Ultimate",
            price: "$39.99/mes",
            features: ["Todos los beneficios Plus", "Productos personalizados", "25% descuento en todos los productos", "Consultor personal de productos", "Eventos exclusivos VIP", "Caja sorpresa mensual especial"],
            color: "linear-gradient(135deg, #9B59B6, #8E44AD)",
            popular: false
        }
    ];
    
    return `
        <div class="subscriptions-section">
            <div class="subscription-header">
                <h3>Planes de Suscripción</h3>
                <p>Elige el plan perfecto para ti y disfruta de beneficios exclusivos</p>
            </div>
            
            <div class="subscription-plans">
                ${subscriptionPlans.map(plan => `
                    <div class="subscription-card ${plan.popular ? 'popular' : ''}">
                        ${plan.popular ? '<div class="popular-badge">Más Popular</div>' : ''}
                        <div class="plan-header" style="background: ${plan.color};">
                            <h4>${plan.name}</h4>
                            <div class="plan-price">${plan.price}</div>
                        </div>
                        <div class="plan-features">
                            ${plan.features.map(feature => `
                                <div class="feature-item">
                                    <i class="fas fa-check"></i>
                                    <span>${feature}</span>
                                </div>
                            `).join('')}
                        </div>
                        <button class="subscribe-btn" onclick="subscribeToPlan(${plan.id})">
                            Suscribirse Ahora
                        </button>
                    </div>
                `).join('')}
            </div>
            
            <div class="current-subscription">
                <h4>Tu Suscripción Actual</h4>
                <div class="current-plan">
                    <i class="fas fa-crown"></i>
                    <span>Plan Gratuito</span>
                    <button class="upgrade-btn" onclick="showUpgradeOptions()">Actualizar Plan</button>
                </div>
            </div>
        </div>
    `;
}

function generateCommunityContent() {
    return `
        <div class="community-section">
            <div class="community-hero">
                <h3>¡Únete a la Comunidad NekoMori!</h3>
                <p>Conecta con otros fans del anime, manga y cultura japonesa</p>
            </div>
            
            <div class="community-features">
                <div class="feature-card">
                    <i class="fas fa-users"></i>
                    <h4>Comunidad Activa</h4>
                    <p>Más de 10,000 miembros compartiendo su pasión</p>
                </div>
                <div class="feature-card">
                    <i class="fas fa-comments"></i>
                    <h4>Discusiones</h4>
                    <p>Participa en debates sobre tus series favoritas</p>
                </div>
                <div class="feature-card">
                    <i class="fas fa-star"></i>
                    <h4>Reseñas</h4>
                    <p>Comparte y lee reseñas de productos</p>
                </div>
                <div class="feature-card">
                    <i class="fas fa-gift"></i>
                    <h4>Eventos Exclusivos</h4>
                    <p>Acceso a sorteos y eventos especiales</p>
                </div>
            </div>
            
            <div class="community-stats">
                <div class="stat">
                    <div class="stat-number">10,247</div>
                    <div class="stat-label">Miembros</div>
                </div>
                <div class="stat">
                    <div class="stat-number">1,532</div>
                    <div class="stat-label">Discusiones</div>
                </div>
                <div class="stat">
                    <div class="stat-number">8,901</div>
                    <div class="stat-label">Reseñas</div>
                </div>
            </div>
            
            <div class="join-community">
                <button class="join-btn" onclick="joinCommunity()">
                    <i class="fas fa-heart"></i>
                    ¡Únete Ahora!
                </button>
                <p class="join-note">Es gratis y solo toma unos segundos</p>
            </div>
        </div>
    `;
}

function generateHelpContent() {
    return `
        <div class="menu-items">
            <div class="menu-item">
                <i class="fas fa-question-circle"></i>
                <span>Preguntas Frecuentes</span>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="menu-item">
                <i class="fas fa-headset"></i>
                <span>Contactar Soporte</span>
                <i class="fas fa-chevron-right"></i>
            </div>
            <div class="menu-item">
                <i class="fas fa-book"></i>
                <span>Guía de Usuario</span>
                <i class="fas fa-chevron-right"></i>
            </div>
        </div>
    `;
}

function generateAboutContent() {
    return `
        <div style="text-align: center; padding: 2rem;">
            <h1 style="color: var(--primary-pink); margin-bottom: 1rem;">NekoMori!</h1>
            <p style="margin-bottom: 2rem;">Tu tienda favorita para manga, comics y música japonesa</p>
            <div style="background: var(--light-pink); padding: 1.5rem; border-radius: 15px; margin-bottom: 1rem;">
                <strong>Versión:</strong> 1.0.0<br>
                <strong>Desarrollado con:</strong> ♡ y mucho amor<br>
                <strong>© 2024 NekoMori!</strong>
            </div>
        </div>
    `;
}

// Initialize profile functionality
document.addEventListener('DOMContentLoaded', function() {
    // Profile functionality is now handled by auth.js
    // This ensures proper integration with authentication state
    
    // Modal close functionality for profile modals
    const profileModals = document.querySelectorAll('#profile-modal, #profile-section-modal');
    profileModals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }
        
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
});

// Address management functions
function showAddAddressForm() {
    document.getElementById('add-address-form').style.display = 'block';
}

function hideAddAddressForm() {
    document.getElementById('add-address-form').style.display = 'none';
    clearAddressForm();
}

function clearAddressForm() {
    document.getElementById('address-name').value = '';
    document.getElementById('address-street').value = '';
    document.getElementById('address-city').value = '';
    document.getElementById('address-zip').value = '';
}

function saveNewAddress() {
    const name = document.getElementById('address-name').value;
    const street = document.getElementById('address-street').value;
    const city = document.getElementById('address-city').value;
    const zipCode = document.getElementById('address-zip').value;
    
    if (!name || !street || !city || !zipCode) {
        showMessage('Por favor completa todos los campos', 'error');
        return;
    }
    
    const newAddress = {
        id: currentUser.addresses.length + 1,
        name: name,
        street: street,
        city: city,
        zipCode: zipCode,
        isDefault: currentUser.addresses.length === 0
    };
    
    currentUser.addresses.push(newAddress);
    showMessage('Dirección agregada exitosamente', 'success');
    hideAddAddressForm();
    showProfileSection('addresses');
}

function editAddress(id) {
    showMessage('Función de edición en desarrollo', 'info');
}

function deleteAddress(id) {
    if (confirm('¿Confirmas que quieres eliminar esta dirección?')) {
        currentUser.addresses = currentUser.addresses.filter(addr => addr.id !== id);
        showMessage('Dirección eliminada', 'success');
        showProfileSection('addresses');
    }
}

function setDefaultAddress(id) {
    currentUser.addresses.forEach(addr => addr.isDefault = addr.id === id);
    showMessage('Dirección principal actualizada', 'success');
    showProfileSection('addresses');
}

// Payment methods functions
function showAddPaymentForm() {
    document.getElementById('add-payment-form').style.display = 'block';
}

function hideAddPaymentForm() {
    document.getElementById('add-payment-form').style.display = 'none';
    clearPaymentForm();
}

function clearPaymentForm() {
    document.getElementById('card-number').value = '';
    document.getElementById('card-name').value = '';
    document.getElementById('card-expiry').value = '';
    document.getElementById('card-cvv').value = '';
}

function saveNewPayment() {
    const cardNumber = document.getElementById('card-number').value;
    const cardName = document.getElementById('card-name').value;
    const cardExpiry = document.getElementById('card-expiry').value;
    const cardCvv = document.getElementById('card-cvv').value;
    
    if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
        showMessage('Por favor completa todos los campos', 'error');
        return;
    }
    
    // Simulate adding payment method
    showMessage('Tarjeta agregada exitosamente', 'success');
    hideAddPaymentForm();
    showProfileSection('payment');
}

function editPaymentMethod(id) {
    showMessage('Función de edición en desarrollo', 'info');
}

function deletePaymentMethod(id) {
    if (confirm('¿Confirmas que quieres eliminar esta tarjeta?')) {
        showMessage('Tarjeta eliminada', 'success');
        showProfileSection('payment');
    }
}

function setDefaultPayment(id) {
    showMessage('Tarjeta principal actualizada', 'success');
    showProfileSection('payment');
}

// Subscription functions
function subscribeToPlan(planId) {
    const plans = ['Basic', 'Plus', 'Ultimate'];
    const planName = plans[planId - 1] || 'Plan';
    showMessage(`¡Te has suscrito al plan ${planName}! (Demo)`, 'success');
}

function showUpgradeOptions() {
    showMessage('Opciones de actualización disponibles', 'info');
}

// Community functions
function joinCommunity() {
    showMessage('¡Bienvenido a la comunidad NekoMori! 🌸', 'success');
}

// Settings functions
function toggleSetting(setting) {
    const toggle = document.getElementById(`toggle-${setting}`);
    if (toggle) {
        toggle.classList.toggle('active');
        const isActive = toggle.classList.contains('active');
        showMessage(`${setting} ${isActive ? 'activado' : 'desactivado'}`, 'success');
    }
}

function showEditProfile() {
    const userData = window.currentUser || currentUser;
    const content = `
        <div class="edit-profile-form">
            <h4>Editar Perfil</h4>
            <div class="form-grid">
                <div class="form-group">
                    <label>Nombre</label>
                    <input type="text" id="edit-name" value="${userData.displayName || userData.name || ''}" placeholder="Tu nombre">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="edit-email" value="${userData.email || ''}" placeholder="tu@email.com">
                </div>
                <div class="form-group">
                    <label>Teléfono</label>
                    <input type="tel" id="edit-phone" placeholder="+52 123 456 7890">
                </div>
                <div class="form-group">
                    <label>Fecha de nacimiento</label>
                    <input type="date" id="edit-birthdate">
                </div>
            </div>
            <div class="form-actions">
                <button class="cancel-btn" onclick="backToProfile()">Cancelar</button>
                <button class="save-btn" onclick="saveProfileChanges()">Guardar Cambios</button>
            </div>
        </div>
    `;
    
    document.getElementById('section-title').textContent = 'Editar Perfil';
    document.getElementById('section-content').innerHTML = content;
}

function saveProfileChanges() {
    const name = document.getElementById('edit-name').value;
    const email = document.getElementById('edit-email').value;
    
    if (name) currentUser.name = name;
    if (email) currentUser.email = email;
    
    showMessage('Perfil actualizado exitosamente', 'success');
    backToProfile();
}

function showChangePassword() {
    const content = `
        <div class="change-password-form">
            <h4>Cambiar Contraseña</h4>
            <div class="form-grid">
                <div class="form-group">
                    <label>Contraseña actual</label>
                    <input type="password" id="current-password" placeholder="Contraseña actual">
                </div>
                <div class="form-group">
                    <label>Nueva contraseña</label>
                    <input type="password" id="new-password" placeholder="Nueva contraseña">
                </div>
                <div class="form-group">
                    <label>Confirmar nueva contraseña</label>
                    <input type="password" id="confirm-password" placeholder="Confirmar contraseña">
                </div>
            </div>
            <div class="password-requirements">
                <h5>Requisitos de contraseña:</h5>
                <ul>
                    <li>Mínimo 8 caracteres</li>
                    <li>Al menos una letra mayúscula</li>
                    <li>Al menos un número</li>
                    <li>Al menos un carácter especial</li>
                </ul>
            </div>
            <div class="form-actions">
                <button class="cancel-btn" onclick="backToProfile()">Cancelar</button>
                <button class="save-btn" onclick="changePassword()">Cambiar Contraseña</button>
            </div>
        </div>
    `;
    
    document.getElementById('section-title').textContent = 'Cambiar Contraseña';
    document.getElementById('section-content').innerHTML = content;
}

function changePassword() {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
        showMessage('Por favor completa todos los campos', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showMessage('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (newPassword.length < 8) {
        showMessage('La contraseña debe tener al menos 8 caracteres', 'error');
        return;
    }
    
    showMessage('Contraseña cambiada exitosamente', 'success');
    backToProfile();
}

function showPrivacySettings() {
    const content = `
        <div class="privacy-settings">
            <h4>Configuración de Privacidad</h4>
            <div class="privacy-options">
                <div class="privacy-item">
                    <div class="privacy-info">
                        <h5>Perfil público</h5>
                        <p>Permite que otros usuarios vean tu perfil</p>
                    </div>
                    <div class="toggle-switch active" onclick="togglePrivacySetting(this)"></div>
                </div>
                <div class="privacy-item">
                    <div class="privacy-info">
                        <h5>Mostrar actividad</h5>
                        <p>Permite que otros vean tu actividad reciente</p>
                    </div>
                    <div class="toggle-switch" onclick="togglePrivacySetting(this)"></div>
                </div>
                <div class="privacy-item">
                    <div class="privacy-info">
                        <h5>Recomendaciones personalizadas</h5>
                        <p>Usa tu historial para mejorar las recomendaciones</p>
                    </div>
                    <div class="toggle-switch active" onclick="togglePrivacySetting(this)"></div>
                </div>
                <div class="privacy-item">
                    <div class="privacy-info">
                        <h5>Compartir datos con terceros</h5>
                        <p>Permite compartir datos anónimos para mejorar el servicio</p>
                    </div>
                    <div class="toggle-switch" onclick="togglePrivacySetting(this)"></div>
                </div>
            </div>
            <div class="form-actions">
                <button class="save-btn" onclick="savePrivacySettings()">Guardar Configuración</button>
            </div>
        </div>
    `;
    
    document.getElementById('section-title').textContent = 'Configuración de Privacidad';
    document.getElementById('section-content').innerHTML = content;
}

function togglePrivacySetting(toggle) {
    toggle.classList.toggle('active');
}

function savePrivacySettings() {
    showMessage('Configuración de privacidad guardada', 'success');
}

function changeLanguage() {
    const languages = ['Español', 'English', '日本語', 'Français'];
    const currentLang = 'Español';
    showMessage(`Idioma actual: ${currentLang}. Función en desarrollo`, 'info');
}

function changeCurrency() {
    const currencies = ['USD', 'EUR', 'MXN', 'JPY'];
    const currentCurrency = 'USD';
    showMessage(`Moneda actual: ${currentCurrency}. Función en desarrollo`, 'info');
}

function downloadData() {
    showMessage('Preparando descarga de datos... (Demo)', 'info');
    setTimeout(() => {
        showMessage('Datos descargados exitosamente', 'success');
    }, 2000);
}

function deleteAccount() {
    if (confirm('¿Confirmas que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
        if (confirm('Esta acción eliminará permanentemente todos tus datos. ¿Continuar?')) {
            showMessage('Cuenta eliminada (Demo). ¡Esperamos verte pronto!', 'success');
            setTimeout(() => {
                logout();
            }, 2000);
        }
    }
}

// Export functions for global use
window.showProfile = showProfile;
window.hideProfile = hideProfile;
window.showProfileSection = showProfileSection;
window.backToProfile = backToProfile;
window.logout = logout;
window.resetLoginButtonState = resetLoginButtonState;

// Export new functions
window.showAddAddressForm = showAddAddressForm;
window.hideAddAddressForm = hideAddAddressForm;
window.saveNewAddress = saveNewAddress;
window.editAddress = editAddress;
window.deleteAddress = deleteAddress;
window.setDefaultAddress = setDefaultAddress;
window.showAddPaymentForm = showAddPaymentForm;
window.hideAddPaymentForm = hideAddPaymentForm;
window.saveNewPayment = saveNewPayment;
window.editPaymentMethod = editPaymentMethod;
window.deletePaymentMethod = deletePaymentMethod;
window.setDefaultPayment = setDefaultPayment;
window.subscribeToPlan = subscribeToPlan;
window.showUpgradeOptions = showUpgradeOptions;
window.joinCommunity = joinCommunity;
window.toggleSetting = toggleSetting;
window.showEditProfile = showEditProfile;
window.saveProfileChanges = saveProfileChanges;
window.showChangePassword = showChangePassword;
window.changePassword = changePassword;
window.togglePasswordVisibility = togglePasswordVisibility;
window.checkPasswordStrength = checkPasswordStrength;
window.showPrivacySettings = showPrivacySettings;
window.togglePrivacySetting = togglePrivacySetting;
window.downloadUserData = downloadUserData;
window.requestDataDeletion = requestDataDeletion;
window.showPaymentModal = showPaymentModal;
window.hidePaymentModal = hidePaymentModal;
window.processPayment = processPayment;
window.formatCardNumber = formatCardNumber;
window.formatExpiry = formatExpiry;
window.callSupport = callSupport;
window.contactInstagram = contactInstagram;
window.contactFacebook = contactFacebook;
window.contactTwitter = contactTwitter;
window.toggleFaq = toggleFaq;.changePassword = changePassword;
window.showPrivacySettings = showPrivacySettings;
window.togglePrivacySetting = togglePrivacySetting;
window.savePrivacySettings = savePrivacySettings;
window.changeLanguage = changeLanguage;
window.changeCurrency = changeCurrency;
window.downloadData = downloadData;
window.deleteAccount = deleteAccount;