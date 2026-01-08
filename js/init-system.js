// System Initialization for NekoMori! - Real Authentication & Database
console.log('🚀 Initializing NekoMori System...');

// System initialization class
class NekoMoriSystem {
    constructor() {
        this.initialized = false;
        this.user = null;
        this.cart = [];
        this.favorites = [];
    }

    // Initialize the complete system
    async initialize() {
        try {
            console.log('🔧 Starting system initialization...');
            
            // Wait for Firebase to be ready
            await this.waitForFirebase();
            
    // Initialize database manager (optional)
            try {
                if (window.dbManager) {
                    await window.dbManager.initialize();
                    console.log('✅ Database manager initialized');
                } else {
                    console.log('ℹ️ Database manager not available, using local storage');
                }
            } catch (error) {
                console.warn('⚠️ Database manager initialization failed:', error);
            }
            
            // Setup authentication state listener
            this.setupAuthListener();
            
            // Initialize UI components
            this.initializeUI();
            
            // Load user data if authenticated
            await this.loadUserData();
            
            this.initialized = true;
            console.log('✅ NekoMori System initialized successfully');
            
            // Show welcome message
            if (window.showMessage) {
                window.showMessage('Sistema NekoMori cargado correctamente', 'success');
            }
            
        } catch (error) {
            console.error('❌ Error initializing system:', error);
            if (window.showMessage) {
                window.showMessage('Error al cargar el sistema', 'error');
            }
        }
    }

    // Wait for Firebase to be loaded (optional)
    async waitForFirebase() {
        let attempts = 0;
        const maxAttempts = 10; // Reduced attempts - 1 second max
        
        while ((!window.auth || !window.db) && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!window.auth || !window.db) {
            console.warn('⚠️ Firebase not available, using local storage mode');
            // Don't throw error, just continue without Firebase
        } else {
            console.log('✅ Firebase is ready');
        }
    }

    // Setup authentication state listener
    setupAuthListener() {
        if (window.auth) {
            const { onAuthStateChanged } = window.auth.constructor;
            
            // This will be handled by the auth.js file
            console.log('✅ Auth state listener will be handled by auth.js');
        }
    }

    // Initialize UI components
    initializeUI() {
        // Setup modal handlers
        this.setupModalHandlers();
        
        // Setup button handlers
        this.setupButtonHandlers();
        
        // Setup form handlers
        this.setupFormHandlers();
        
        console.log('✅ UI components initialized');
    }

    // Setup modal handlers
    setupModalHandlers() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.close');
            if (closeBtn) {
                closeBtn.onclick = function() {
                    modal.style.display = 'none';
                };
            }
            
            // Close on outside click
            modal.onclick = function(event) {
                if (event.target === modal) {
                    modal.style.display = 'none';
                }
            };
        });
    }

    // Setup button handlers
    setupButtonHandlers() {
        // Cart button
        const cartBtn = document.getElementById('cart-btn');
        if (cartBtn) {
            cartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showCart();
            });
        }

        // Favorites button
        const favBtn = document.getElementById('favorites-btn');
        if (favBtn) {
            favBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showFavorites();
            });
        }

        // Login button (handled by auth.js)
        console.log('✅ Button handlers setup complete');
    }

    // Setup form handlers
    setupFormHandlers() {
        // Search form
        const searchInput = document.getElementById('header-search-input');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }

        console.log('✅ Form handlers setup complete');
    }

    // Load user data when authenticated (optional)
    async loadUserData() {
        try {
            if (this.user && window.dbManager) {
                // Load cart
                this.cart = await window.dbManager.getCart(this.user.uid) || [];
                this.updateCartUI();

                // Load favorites
                this.favorites = await window.dbManager.getFavorites(this.user.uid) || [];
                this.updateFavoritesUI();

                console.log('✅ User data loaded');
            } else {
                // Load from localStorage as fallback
                this.cart = JSON.parse(localStorage.getItem('nekomori-cart')) || [];
                this.favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
                this.updateCartUI();
                this.updateFavoritesUI();
                console.log('✅ User data loaded from localStorage');
            }
        } catch (error) {
            console.warn('⚠️ Error loading user data, using defaults:', error);
            this.cart = [];
            this.favorites = [];
            this.updateCartUI();
            this.updateFavoritesUI();
        }
    }

    // Show cart modal
    showCart() {
        const cartModal = document.getElementById('cart-modal');
        if (cartModal) {
            cartModal.style.display = 'block';
            this.renderCart();
        }
    }

    // Show favorites modal
    showFavorites() {
        const favModal = document.getElementById('favorites-modal');
        if (favModal) {
            favModal.style.display = 'block';
            this.renderFavorites();
        }
    }

    // Render cart items
    renderCart() {
        const cartItems = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');
        
        if (!cartItems) return;

        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p>Tu carrito está vacío</p>';
            if (cartTotal) cartTotal.textContent = '0.00';
            return;
        }

        let html = '';
        let total = 0;

        this.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            html += `
                <div class="cart-item">
                    <div class="item-info">
                        <h4>${item.name}</h4>
                        <p>$${item.price} x ${item.quantity}</p>
                    </div>
                    <div class="item-total">$${itemTotal.toFixed(2)}</div>
                    <button onclick="nekoSystem.removeFromCart(${item.id})" class="remove-btn">×</button>
                </div>
            `;
        });

        cartItems.innerHTML = html;
        if (cartTotal) cartTotal.textContent = total.toFixed(2);
    }

    // Render favorites
    renderFavorites() {
        const favItems = document.getElementById('favorites-items');
        if (!favItems) return;

        if (this.favorites.length === 0) {
            favItems.innerHTML = `
                <div class="empty-favorites">
                    <h3>No tienes favoritos aún</h3>
                    <p>Explora nuestros productos y marca los que más te gusten</p>
                </div>
            `;
            return;
        }

        // This would need to fetch product details for each favorite ID
        // For now, show a simple list
        let html = '<div class="favorites-list">';
        this.favorites.forEach(productId => {
            html += `<div class="favorite-item">Producto ID: ${productId}</div>`;
        });
        html += '</div>';

        favItems.innerHTML = html;
    }

    // Update cart UI
    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
        }
        
        // Also update count in user dropdown if it exists
        const dropdownCartCount = document.querySelector('.user-dropdown .cart-count');
        if (dropdownCartCount) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            dropdownCartCount.textContent = totalItems;
        }
    }

    // Update favorites UI
    updateFavoritesUI() {
        const favCount = document.querySelector('.favorites-count');
        if (favCount) {
            favCount.textContent = this.favorites.length;
        }
    }

    // Add to cart
    async addToCart(productId, quantity = 1) {
        if (!this.user) {
            if (window.showMessage) {
                window.showMessage('Inicia sesión para agregar productos al carrito', 'info');
            }
            if (window.showLogin) {
                window.showLogin();
            }
            return;
        }

        // Find existing item
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            // This would need to fetch product details
            // For now, add a placeholder
            this.cart.push({
                id: productId,
                name: `Product ${productId}`,
                price: 10.99,
                quantity: quantity
            });
        }

        // Save to database
        if (window.dbManager) {
            await window.dbManager.saveCart(this.user.uid, this.cart);
        }

        this.updateCartUI();
        
        if (window.showMessage) {
            window.showMessage('Producto agregado al carrito', 'success');
        }
    }

    // Remove from cart
    async removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        
        // Save to database
        if (this.user && window.dbManager) {
            await window.dbManager.saveCart(this.user.uid, this.cart);
        }

        this.updateCartUI();
        this.renderCart();
        
        if (window.showMessage) {
            window.showMessage('Producto eliminado del carrito', 'info');
        }
    }

    // Toggle favorite
    async toggleFavorite(productId) {
        if (!this.user) {
            if (window.showMessage) {
                window.showMessage('Inicia sesión para agregar favoritos', 'info');
            }
            if (window.showLogin) {
                window.showLogin();
            }
            return;
        }

        const index = this.favorites.indexOf(productId);
        
        if (index > -1) {
            this.favorites.splice(index, 1);
            if (window.showMessage) {
                window.showMessage('Eliminado de favoritos', 'info');
            }
        } else {
            this.favorites.push(productId);
            if (window.showMessage) {
                window.showMessage('Agregado a favoritos', 'success');
            }
        }

        // Save to database
        if (window.dbManager) {
            await window.dbManager.saveFavorites(this.user.uid, this.favorites);
        }

        this.updateFavoritesUI();
    }

    // Perform search - DEPRECATED: Now handled by unified-search-system.js
    performSearch() {
        console.log('⚠️ init-system.js performSearch is deprecated, using unified search system');
        // The unified search system will handle this
    }

    // Set current user
    setUser(user) {
        this.user = user;
        if (user) {
            this.loadUserData();
        } else {
            this.cart = [];
            this.favorites = [];
            this.updateCartUI();
            this.updateFavoritesUI();
        }
    }
}

// Create global system instance
const nekoSystem = new NekoMoriSystem();
window.nekoSystem = nekoSystem;

// Global functions for compatibility - Updated for unified search system
window.addToCart = (productId) => nekoSystem.addToCart(productId);
window.toggleFavorite = (productId) => nekoSystem.toggleFavorite(productId);
// window.performSearch is now handled by unified-search-system.js
window.showCart = () => nekoSystem.showCart();
window.showFavorites = () => nekoSystem.showFavorites();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        nekoSystem.initialize();
    }, 1000);
});

console.log('✅ NekoMori System module loaded');