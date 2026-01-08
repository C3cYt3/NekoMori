// Favorites System - NekoMori! Complete Favorites Management
console.log('❤️ Loading Favorites System...');

class FavoritesManager {
    constructor() {
        this.favorites = [];
        this.user = null;
        this.initialized = false;
        this.products = new Map(); // Cache for product data
    }

    // Initialize the favorites system
    async initialize() {
        try {
            // Wait for other systems to load
            await this.waitForSystems();
            
            // Load product data
            await this.loadProductData();
            
            // Setup UI event listeners
            this.setupEventListeners();
            
            // Load user favorites if logged in
            if (window.currentUser) {
                this.user = window.currentUser;
                await this.loadUserFavorites();
            }
            
            this.initialized = true;
            console.log('✅ Favorites system initialized');
            
        } catch (error) {
            console.error('❌ Error initializing favorites system:', error);
        }
    }

    // Wait for required systems
    async waitForSystems() {
        let attempts = 0;
        const maxAttempts = 50;
        
        while ((!window.dbManager || !window.nekoSystem) && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        if (!window.dbManager) {
            console.warn('⚠️ Database manager not available, using localStorage');
        }
    }

    // Load product data for favorites display
    async loadProductData() {
        // Get all product cards and extract data
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const productId = this.getProductIdFromCard(card);
            const productData = {
                id: productId,
                name: card.dataset.name || card.querySelector('h3')?.textContent || 'Producto',
                price: card.dataset.price || card.querySelector('.product-price')?.textContent?.replace('$', '') || '0',
                category: card.dataset.category || 'general',
                rating: card.dataset.rating || '5.0',
                image: card.querySelector('.product-image img')?.src || '',
                description: card.querySelector('.product-info p')?.textContent || ''
            };
            
            this.products.set(productId, productData);
        });
        
        console.log(`📦 Loaded ${this.products.size} products for favorites`);
    }

    // Get product ID from card element
    getProductIdFromCard(card) {
        // Try to get ID from various sources
        if (card.dataset.id) return parseInt(card.dataset.id);
        
        // Extract from onclick attribute of favorite button
        const favBtn = card.querySelector('.favorite-btn');
        if (favBtn && favBtn.onclick) {
            const match = favBtn.onclick.toString().match(/toggleFavorite\((\d+)\)/);
            if (match) return parseInt(match[1]);
        }
        
        // Extract from onclick attribute string
        if (favBtn) {
            const onclickAttr = favBtn.getAttribute('onclick');
            if (onclickAttr) {
                const match = onclickAttr.match(/toggleFavorite\((\d+)\)/);
                if (match) return parseInt(match[1]);
            }
        }
        
        // Fallback: use index
        const allCards = Array.from(document.querySelectorAll('.product-card'));
        return allCards.indexOf(card) + 1;
    }

    // Setup event listeners
    setupEventListeners() {
        // Listen for auth state changes
        document.addEventListener('authStateChanged', (event) => {
            this.user = event.detail.user;
            if (this.user) {
                this.loadUserFavorites();
            } else {
                this.clearFavorites();
            }
        });

        // Setup favorite buttons
        this.setupFavoriteButtons();
        
        // Setup favorites modal
        this.setupFavoritesModal();
    }

    // Setup favorite buttons
    setupFavoriteButtons() {
        const favoriteButtons = document.querySelectorAll('.favorite-btn');
        
        favoriteButtons.forEach(btn => {
            // Remove existing onclick to avoid conflicts
            btn.removeAttribute('onclick');
            
            // Add new event listener
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                const productCard = btn.closest('.product-card');
                const productId = this.getProductIdFromCard(productCard);
                
                this.toggleFavorite(productId);
            });
        });
        
        console.log(`❤️ Setup ${favoriteButtons.length} favorite buttons`);
    }

    // Setup favorites modal
    setupFavoritesModal() {
        const favoritesBtn = document.getElementById('favorites-btn');
        if (favoritesBtn) {
            favoritesBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showFavoritesModal();
            });
        }
    }

    // Toggle favorite status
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
        const product = this.products.get(productId);
        const productName = product ? product.name : `Producto ${productId}`;
        
        if (index > -1) {
            // Remove from favorites
            this.favorites.splice(index, 1);
            this.updateFavoriteButton(productId, false);
            
            if (window.showMessage) {
                window.showMessage(`${productName} eliminado de favoritos`, 'info');
            }
        } else {
            // Add to favorites
            this.favorites.push(productId);
            this.updateFavoriteButton(productId, true);
            
            if (window.showMessage) {
                window.showMessage(`${productName} agregado a favoritos`, 'success');
            }
        }

        // Save to database
        await this.saveFavorites();
        
        // Update UI
        this.updateFavoritesCount();
        
        console.log(`❤️ Toggled favorite for product ${productId}. Total favorites: ${this.favorites.length}`);
    }

    // Update favorite button appearance
    updateFavoriteButton(productId, isFavorite) {
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const cardProductId = this.getProductIdFromCard(card);
            if (cardProductId === productId) {
                const btn = card.querySelector('.favorite-btn');
                const icon = btn?.querySelector('i');
                
                if (icon) {
                    if (isFavorite) {
                        icon.className = 'fas fa-heart'; // Filled heart
                        btn.style.color = '#E8B4CB';
                        btn.title = 'Quitar de favoritos';
                    } else {
                        icon.className = 'far fa-heart'; // Empty heart
                        btn.style.color = '';
                        btn.title = 'Agregar a favoritos';
                    }
                }
            }
        });
    }

    // Update favorites count in UI
    updateFavoritesCount() {
        const favCount = document.querySelector('.favorites-count');
        if (favCount) {
            favCount.textContent = this.favorites.length;
        }
        
        // Also update count in user dropdown if it exists
        const dropdownFavCount = document.querySelector('.user-dropdown .favorites-count');
        if (dropdownFavCount) {
            dropdownFavCount.textContent = this.favorites.length;
        }
    }

    // Load user favorites from database
    async loadUserFavorites() {
        if (!this.user) return;
        
        try {
            let userFavorites = [];
            
            if (window.dbManager) {
                // Load from Firestore
                userFavorites = await window.dbManager.getFavorites(this.user.uid);
            } else {
                // Fallback to localStorage
                const stored = localStorage.getItem(`favorites_${this.user.uid}`);
                userFavorites = stored ? JSON.parse(stored) : [];
            }
            
            this.favorites = userFavorites || [];
            
            // Update all favorite buttons
            this.updateAllFavoriteButtons();
            this.updateFavoritesCount();
            
            console.log(`❤️ Loaded ${this.favorites.length} favorites for user ${this.user.uid}`);
            
        } catch (error) {
            console.error('❌ Error loading favorites:', error);
            this.favorites = [];
        }
    }

    // Save favorites to database
    async saveFavorites() {
        if (!this.user) return;
        
        try {
            if (window.dbManager) {
                // Save to Firestore
                await window.dbManager.saveFavorites(this.user.uid, this.favorites);
            } else {
                // Fallback to localStorage
                localStorage.setItem(`favorites_${this.user.uid}`, JSON.stringify(this.favorites));
            }
            
            console.log(`💾 Saved ${this.favorites.length} favorites for user ${this.user.uid}`);
            
        } catch (error) {
            console.error('❌ Error saving favorites:', error);
        }
    }

    // Update all favorite buttons based on current favorites
    updateAllFavoriteButtons() {
        this.favorites.forEach(productId => {
            this.updateFavoriteButton(productId, true);
        });
    }

    // Show favorites modal
    showFavoritesModal() {
        const modal = document.getElementById('favorites-modal');
        if (modal) {
            modal.style.display = 'block';
            this.renderFavoritesModal();
        }
    }

    // Render favorites modal content
    renderFavoritesModal() {
        const favoritesItems = document.getElementById('favorites-items');
        if (!favoritesItems) return;

        if (this.favorites.length === 0) {
            favoritesItems.innerHTML = `
                <div class="empty-favorites">
                    <div class="empty-icon">💔</div>
                    <h3>No tienes favoritos aún</h3>
                    <p>¡Explora nuestros productos y marca los que más te gusten con el corazón!</p>
                    <button class="browse-products-btn" onclick="favoritesManager.hideFavoritesModal(); document.getElementById('products').scrollIntoView();">
                        <i class="fas fa-search"></i> Explorar Productos
                    </button>
                </div>
            `;
            return;
        }

        let html = '<div class="favorites-grid">';
        
        this.favorites.forEach(productId => {
            const product = this.products.get(productId);
            if (product) {
                html += `
                    <div class="favorite-item" data-product-id="${productId}">
                        <div class="favorite-image">
                            <img src="${product.image}" alt="${product.name}" loading="lazy">
                        </div>
                        <div class="favorite-info">
                            <h4>${product.name}</h4>
                            <p class="favorite-price">$${product.price}</p>
                            <div class="favorite-rating">
                                <span class="stars">⭐⭐⭐⭐⭐</span>
                                <span class="rating-number">${product.rating}</span>
                            </div>
                        </div>
                        <div class="favorite-actions">
                            <button class="remove-favorite-btn" onclick="favoritesManager.removeFavorite(${productId})" title="Quitar de favoritos">
                                <i class="fas fa-heart-broken"></i>
                            </button>
                            <button class="add-to-cart-btn" onclick="nekoSystem.addToCart(${productId})" title="Agregar al carrito">
                                <i class="fas fa-shopping-cart"></i>
                            </button>
                        </div>
                    </div>
                `;
            }
        });
        
        html += '</div>';
        favoritesItems.innerHTML = html;
    }

    // Remove favorite
    async removeFavorite(productId) {
        await this.toggleFavorite(productId);
        this.renderFavoritesModal(); // Re-render modal
    }

    // Hide favorites modal
    hideFavoritesModal() {
        const modal = document.getElementById('favorites-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // Clear all favorites
    clearFavorites() {
        this.favorites = [];
        this.updateAllFavoriteButtons();
        this.updateFavoritesCount();
    }

    // Add all favorites to cart
    async addAllFavoritesToCart() {
        if (!this.user) {
            if (window.showMessage) {
                window.showMessage('Inicia sesión para agregar productos al carrito', 'info');
            }
            return;
        }

        if (this.favorites.length === 0) {
            if (window.showMessage) {
                window.showMessage('No tienes favoritos para agregar', 'info');
            }
            return;
        }

        let addedCount = 0;
        for (const productId of this.favorites) {
            if (window.nekoSystem) {
                await window.nekoSystem.addToCart(productId);
                addedCount++;
            }
        }

        if (window.showMessage) {
            window.showMessage(`${addedCount} productos agregados al carrito`, 'success');
        }
    }

    // Clear all favorites
    async clearAllFavorites() {
        if (this.favorites.length === 0) {
            if (window.showMessage) {
                window.showMessage('No tienes favoritos para limpiar', 'info');
            }
            return;
        }

        const confirmed = confirm('¿Estás seguro de que quieres eliminar todos tus favoritos?');
        if (confirmed) {
            this.favorites = [];
            await this.saveFavorites();
            this.updateAllFavoriteButtons();
            this.updateFavoritesCount();
            this.renderFavoritesModal();
            
            if (window.showMessage) {
                window.showMessage('Todos los favoritos han sido eliminados', 'info');
            }
        }
    }

    // Set user (called when user logs in/out)
    setUser(user) {
        this.user = user;
        if (user) {
            this.loadUserFavorites();
        } else {
            this.clearFavorites();
        }
    }
}

// Create global instance
const favoritesManager = new FavoritesManager();
window.favoritesManager = favoritesManager;

// Override global functions
window.toggleFavorite = (productId) => favoritesManager.toggleFavorite(productId);
window.showFavorites = () => favoritesManager.showFavoritesModal();
window.hideFavorites = () => favoritesManager.hideFavoritesModal();
window.addAllFavoritesToCart = () => favoritesManager.addAllFavoritesToCart();
window.clearAllFavorites = () => favoritesManager.clearAllFavorites();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        favoritesManager.initialize();
    }, 2000);
});

// Listen for auth changes
document.addEventListener('authStateChanged', (event) => {
    favoritesManager.setUser(event.detail.user);
});

// Add CSS for favorites
const favoritesStyles = document.createElement('style');
favoritesStyles.textContent = `
    .favorites-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.5rem;
        padding: 1rem 0;
    }
    
    .favorite-item {
        background: white;
        border-radius: 15px;
        padding: 1rem;
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        transition: transform 0.3s ease;
    }
    
    .favorite-item:hover {
        transform: translateY(-5px);
    }
    
    .favorite-image {
        width: 100%;
        height: 200px;
        border-radius: 10px;
        overflow: hidden;
        margin-bottom: 1rem;
    }
    
    .favorite-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .favorite-info h4 {
        margin: 0 0 0.5rem 0;
        color: var(--text-dark);
        font-size: 1.1rem;
    }
    
    .favorite-price {
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--primary-pink);
        margin: 0.5rem 0;
    }
    
    .favorite-rating {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .favorite-actions {
        display: flex;
        gap: 0.5rem;
    }
    
    .remove-favorite-btn, .add-to-cart-btn {
        flex: 1;
        padding: 0.8rem;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
    }
    
    .remove-favorite-btn {
        background: #ff4757;
        color: white;
    }
    
    .remove-favorite-btn:hover {
        background: #ff3742;
        transform: translateY(-2px);
    }
    
    .add-to-cart-btn {
        background: var(--primary-pink);
        color: white;
    }
    
    .add-to-cart-btn:hover {
        background: var(--secondary-pink);
        transform: translateY(-2px);
    }
    
    .favorite-btn {
        transition: all 0.3s ease;
    }
    
    .favorite-btn:hover {
        transform: scale(1.1);
    }
    
    .browse-products-btn {
        background: var(--primary-pink);
        color: white;
        border: none;
        padding: 1rem 2rem;
        border-radius: 15px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
    }
    
    .browse-products-btn:hover {
        background: var(--secondary-pink);
        transform: translateY(-2px);
    }
`;
document.head.appendChild(favoritesStyles);

console.log('✅ Favorites System loaded successfully');