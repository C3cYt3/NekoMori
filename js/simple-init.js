// Simple System Initialization for NekoMori! - Basic functionality
console.log('🚀 Initializing NekoMori Simple System...');

// Simple system class
class SimpleNekoSystem {
    constructor() {
        this.initialized = false;
        this.cart = JSON.parse(localStorage.getItem('nekomori-cart')) || [];
        this.favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
    }

    // Initialize the basic system
    initialize() {
        try {
            console.log('🔧 Starting simple system initialization...');
            
            // Initialize UI components
            this.initializeUI();
            
            // Load saved data
            this.loadSavedData();
            
            // Update UI
            this.updateCartUI();
            this.updateFavoritesUI();
            
            this.initialized = true;
            console.log('✅ Simple NekoMori System initialized successfully');
            
            // Show welcome message
            if (window.showMessage) {
                window.showMessage('Sistema NekoMori cargado correctamente', 'success');
            }
            
        } catch (error) {
            console.error('❌ Error initializing simple system:', error);
            // Don't show error message to user for simple system
            console.log('ℹ️ Continuing with basic functionality...');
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

        console.log('✅ Button handlers setup complete');
    }

    // Setup form handlers
    setupFormHandlers() {
        // Search form
        const searchInput = document.getElementById('header-search-input');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    // Let the unified search system handle this
                    if (window.unifiedSearch && window.unifiedSearch.performSearch) {
                        window.unifiedSearch.performSearch();
                    }
                }
            });
        }

        console.log('✅ Form handlers setup complete');
    }

    // Load saved data from localStorage
    loadSavedData() {
        try {
            this.cart = JSON.parse(localStorage.getItem('nekomori-cart')) || [];
            this.favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
            console.log('✅ Saved data loaded from localStorage');
        } catch (error) {
            console.warn('⚠️ Error loading saved data:', error);
            this.cart = [];
            this.favorites = [];
        }
    }

    // Save data to localStorage
    saveData() {
        try {
            localStorage.setItem('nekomori-cart', JSON.stringify(this.cart));
            localStorage.setItem('nekomori-favorites', JSON.stringify(this.favorites));
        } catch (error) {
            console.warn('⚠️ Error saving data:', error);
        }
    }

    // Update cart UI
    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        if (cartCount) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    // Update favorites UI
    updateFavoritesUI() {
        const favCount = document.querySelector('.favorites-count');
        if (favCount) {
            favCount.textContent = this.favorites.length;
            favCount.style.display = this.favorites.length > 0 ? 'flex' : 'none';
        }
    }

    // Add to cart
    addToCart(productId, productName = null, productPrice = null) {
        try {
            // Get product info from the DOM if not provided
            if (!productName || !productPrice) {
                const productCard = document.querySelector(`[onclick*="addToCart(${productId})"]`)?.closest('.product-card');
                if (productCard) {
                    productName = productCard.querySelector('h3')?.textContent || `Producto ${productId}`;
                    const priceText = productCard.querySelector('.product-price')?.textContent || '$0.00';
                    productPrice = parseFloat(priceText.replace('$', '')) || 0;
                }
            }

            // Find existing item
            const existingItem = this.cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                this.cart.push({
                    id: productId,
                    name: productName || `Producto ${productId}`,
                    price: productPrice || 10.99,
                    quantity: 1
                });
            }

            this.saveData();
            this.updateCartUI();
            
            if (window.showMessage) {
                window.showMessage(`${productName || 'Producto'} agregado al carrito`, 'success');
            }
        } catch (error) {
            console.error('❌ Error adding to cart:', error);
        }
    }

    // Remove from cart
    removeFromCart(productId) {
        try {
            this.cart = this.cart.filter(item => item.id !== productId);
            this.saveData();
            this.updateCartUI();
            
            if (window.showMessage) {
                window.showMessage('Producto eliminado del carrito', 'info');
            }
        } catch (error) {
            console.error('❌ Error removing from cart:', error);
        }
    }

    // Toggle favorite
    toggleFavorite(productId) {
        try {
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

            this.saveData();
            this.updateFavoritesUI();
            
            // Update favorite button if it exists
            const favoriteBtn = document.querySelector(`button[onclick="toggleFavorite(${productId})"]`);
            if (favoriteBtn) {
                const isFavorite = this.favorites.includes(productId);
                favoriteBtn.innerHTML = isFavorite ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
                favoriteBtn.classList.toggle('active', isFavorite);
            }
        } catch (error) {
            console.error('❌ Error toggling favorite:', error);
        }
    }

    // Show cart (basic implementation)
    showCart() {
        if (this.cart.length === 0) {
            if (window.showMessage) {
                window.showMessage('Tu carrito está vacío', 'info');
            }
            return;
        }

        let cartContent = 'Carrito de compras:\n\n';
        let total = 0;

        this.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            cartContent += `${item.name}\n$${item.price} x ${item.quantity} = $${itemTotal.toFixed(2)}\n\n`;
        });

        cartContent += `Total: $${total.toFixed(2)}`;
        alert(cartContent);
    }

    // Show favorites (basic implementation)
    showFavorites() {
        if (this.favorites.length === 0) {
            if (window.showMessage) {
                window.showMessage('No tienes favoritos aún', 'info');
            }
            return;
        }

        let favContent = 'Tus favoritos:\n\n';
        this.favorites.forEach(productId => {
            favContent += `Producto ID: ${productId}\n`;
        });

        alert(favContent);
    }
}

// Create global system instance
const simpleNekoSystem = new SimpleNekoSystem();
window.simpleNekoSystem = simpleNekoSystem;

// Global functions for compatibility
window.addToCart = (productId) => simpleNekoSystem.addToCart(productId);
window.toggleFavorite = (productId) => simpleNekoSystem.toggleFavorite(productId);
window.showCart = () => simpleNekoSystem.showCart();
window.showFavorites = () => simpleNekoSystem.showFavorites();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize immediately for simple system
    simpleNekoSystem.initialize();
});

console.log('✅ Simple NekoMori System module loaded');