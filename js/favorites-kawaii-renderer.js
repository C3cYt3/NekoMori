/**
 * NekoMori Kawaii Favorites Renderer
 * Renderiza los favoritos con estilo kawaii súper bonito
 */

class KawaiiFavoritesRenderer {
    constructor() {
        this.products = window.products || [];
        this.init();
    }

    init() {
        console.log('🎀 Inicializando renderizador kawaii de favoritos...');
        
        // Interceptar la función de renderizado de favoritos existente
        this.overrideRenderFavorites();
    }

    overrideRenderFavorites() {
        // Guardar la función original si existe
        const originalRenderFavorites = window.renderFavorites;
        
        // Crear nueva función kawaii
        window.renderFavorites = () => {
            console.log('🎀 Renderizando favoritos con estilo kawaii...');
            this.renderKawaiiFavorites();
        };
        
        // También crear función global para compatibilidad
        window.renderKawaiiFavorites = () => this.renderKawaiiFavorites();
    }

    renderKawaiiFavorites() {
        const favoritesContainer = document.getElementById('favorites-items');
        if (!favoritesContainer) {
            console.error('❌ Container de favoritos no encontrado');
            return;
        }

        // Obtener favoritos del localStorage o sistema existente
        let favorites = [];
        
        try {
            // Intentar obtener de diferentes fuentes
            if (window.favoritesManager && window.favoritesManager.favorites) {
                favorites = window.favoritesManager.favorites;
            } else if (localStorage.getItem('favorites')) {
                favorites = JSON.parse(localStorage.getItem('favorites')) || [];
            } else if (window.favorites) {
                favorites = window.favorites;
            }
        } catch (error) {
            console.error('Error obteniendo favoritos:', error);
            favorites = [];
        }

        console.log('💖 Favoritos encontrados:', favorites);

        if (!favorites || favorites.length === 0) {
            this.renderEmptyState(favoritesContainer);
            return;
        }

        this.renderFavoriteItems(favoritesContainer, favorites);
    }

    renderEmptyState(container) {
        const emptyMessages = [
            {
                icon: '💖',
                title: 'No tienes favoritos aún ૮₍ ´• ˕ •` ₎ა',
                message: '¡Explora nuestros productos kawaii y marca los que más te gusten!'
            },
            {
                icon: '🌸',
                title: '¡Tu lista está vacía! (´｡• ᵕ •｡`)',
                message: 'Descubre manga, comics y música japonesa increíbles'
            },
            {
                icon: '✨',
                title: 'Aún no has elegido favoritos ♡',
                message: 'Haz click en el corazón de los productos que te enamoren'
            }
        ];

        const randomMessage = emptyMessages[Math.floor(Math.random() * emptyMessages.length)];

        container.innerHTML = `
            <div class="empty-favorites">
                <div class="empty-icon">${randomMessage.icon}</div>
                <h3>${randomMessage.title}</h3>
                <p>${randomMessage.message}</p>
                <button class="browse-products-btn" onclick="favoritesManager.hideFavoritesModal(); document.getElementById('products').scrollIntoView();">
                    <i class="fas fa-sparkles"></i> Explorar Productos
                </button>
            </div>
        `;
    }

    renderFavoriteItems(container, favorites) {
        let html = '';

        favorites.forEach(productId => {
            const product = this.findProduct(productId);
            if (product) {
                html += this.createFavoriteItemHTML(product);
            }
        });

        if (html === '') {
            this.renderEmptyState(container);
            return;
        }

        container.innerHTML = `
            <div class="favorites-stats">
                <div class="stats-item">
                    <i class="fas fa-heart"></i>
                    <span>${favorites.length} producto${favorites.length !== 1 ? 's' : ''} favorito${favorites.length !== 1 ? 's' : ''}</span>
                </div>
                <div class="stats-item">
                    <i class="fas fa-yen-sign"></i>
                    <span>Total: $${this.calculateTotalPrice(favorites)}</span>
                </div>
            </div>
            <div class="favorites-list">
                ${html}
            </div>
        `;
    }

    createFavoriteItemHTML(product) {
        const kawaiiBadges = this.getKawaiiBadges(product);
        
        return `
            <div class="favorite-item" data-product-id="${product.id}">
                <div class="favorite-item-image">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="favorite-heart">
                        <i class="fas fa-heart"></i>
                    </div>
                </div>
                <div class="favorite-item-info">
                    <div class="favorite-item-name">${product.name}</div>
                    <div class="favorite-item-category">${this.getCategoryIcon(product.category)} ${this.getCategoryName(product.category)}</div>
                    <div class="favorite-item-rating">
                        ${this.generateStars(product.rating)}
                        <span class="rating-number">${product.rating}</span>
                    </div>
                    <div class="favorite-item-price">$${product.price}</div>
                    ${kawaiiBadges}
                </div>
                <div class="favorite-item-actions">
                    <button class="remove-favorite-btn" onclick="kawaiiFavoritesRenderer.removeFavorite(${product.id})" title="Quitar de favoritos">
                        <i class="fas fa-heart-broken"></i>
                    </button>
                    <button class="add-to-cart-from-favorites-btn" onclick="kawaiiFavoritesRenderer.addToCart(${product.id})" title="Agregar al carrito">
                        <i class="fas fa-shopping-cart"></i>
                    </button>
                    <button class="view-product-btn" onclick="kawaiiFavoritesRenderer.viewProduct(${product.id})" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        `;
    }

    findProduct(productId) {
        // Buscar en diferentes fuentes de productos
        if (window.products && Array.isArray(window.products)) {
            return window.products.find(p => p.id == productId);
        }

        // Productos hardcodeados como fallback
        const fallbackProducts = {
            1: { id: 1, name: "Attack on Titan Vol. 34 (Final)", price: "12.99", category: "manga", rating: 4.9, image: "imgproyecto/Attack on Titan Vol. 34 (Final).jpg" },
            2: { id: 2, name: "Demon Slayer Vol. 23", price: "11.99", category: "manga", rating: 4.8, image: "imgproyecto/Demon Slayer Vol. 23.jpg" },
            11: { id: 11, name: "BTS - Map of the Soul: 7 (Japanese Edition)", price: "32.99", category: "music", rating: 5.0, image: "imgproyecto/BTS  Map of the Soul 7 Japanese Edition.jpg" },
            12: { id: 12, name: "BLACKPINK - The Album (Japanese Ver.)", price: "28.99", category: "music", rating: 4.9, image: "imgproyecto/BLACKPINK - The Album (Japanese Ver.).jpg" }
        };

        return fallbackProducts[productId] || {
            id: productId,
            name: `Producto ${productId}`,
            price: "0.00",
            category: "unknown",
            rating: 4.0,
            image: "images/no-image.png"
        };
    }

    getKawaiiBadges(product) {
        let badges = '';
        
        if (product.rating >= 4.8) {
            badges += '<span class="kawaii-badge bestseller">✨ Bestseller</span>';
        }
        
        if (product.category === 'music') {
            badges += '<span class="kawaii-badge music">🎵 J-Music</span>';
        }
        
        if (product.category === 'manga') {
            badges += '<span class="kawaii-badge manga">📚 Manga</span>';
        }
        
        if (parseFloat(product.price) > 25) {
            badges += '<span class="kawaii-badge premium">👑 Premium</span>';
        }

        return badges ? `<div class="kawaii-badges">${badges}</div>` : '';
    }

    getCategoryIcon(category) {
        const icons = {
            'manga': '📚',
            'comics': '💥',
            'music': '🎵',
            'unknown': '❓'
        };
        return icons[category] || icons.unknown;
    }

    getCategoryName(category) {
        const names = {
            'manga': 'Manga',
            'comics': 'Comics',
            'music': 'Música',
            'unknown': 'Producto'
        };
        return names[category] || names.unknown;
    }

    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let stars = '';

        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }

        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }

        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }

        return `<div class="stars">${stars}</div>`;
    }

    calculateTotalPrice(favorites) {
        let total = 0;
        favorites.forEach(productId => {
            const product = this.findProduct(productId);
            if (product) {
                total += parseFloat(product.price);
            }
        });
        return total.toFixed(2);
    }

    // Funciones de acción
    removeFavorite(productId) {
        console.log('💔 Removiendo favorito:', productId);
        
        // Usar el sistema existente de favoritos
        if (window.favoritesManager && window.favoritesManager.toggleFavorite) {
            window.favoritesManager.toggleFavorite(productId);
        } else if (window.toggleFavorite) {
            window.toggleFavorite(productId);
        } else {
            // Fallback manual
            let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
            favorites = favorites.filter(id => id != productId);
            localStorage.setItem('favorites', JSON.stringify(favorites));
        }

        // Mostrar mensaje kawaii
        this.showKawaiiMessage('💔 Producto removido de favoritos', 'remove');
        
        // Re-renderizar
        setTimeout(() => this.renderKawaiiFavorites(), 300);
    }

    addToCart(productId) {
        console.log('🛒 Agregando al carrito:', productId);
        
        // Usar el sistema existente de carrito
        if (window.addToCart) {
            window.addToCart(productId);
        } else {
            // Fallback manual
            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            cart.push(productId);
            localStorage.setItem('cart', JSON.stringify(cart));
        }

        this.showKawaiiMessage('🛒 ¡Agregado al carrito!', 'success');
    }

    viewProduct(productId) {
        console.log('👁️ Viendo producto:', productId);
        
        // Cerrar modal de favoritos
        if (window.favoritesManager && window.favoritesManager.hideFavoritesModal) {
            window.favoritesManager.hideFavoritesModal();
        }

        // Buscar el producto en la página y hacer scroll
        const productCard = document.querySelector(`[data-product-id="${productId}"]`) || 
                           document.querySelector(`[onclick*="addToCart(${productId})"]`);
        
        if (productCard) {
            productCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Efecto de highlight
            productCard.style.transform = 'scale(1.05)';
            productCard.style.boxShadow = '0 10px 30px rgba(255, 105, 180, 0.5)';
            
            setTimeout(() => {
                productCard.style.transform = '';
                productCard.style.boxShadow = '';
            }, 2000);
        }

        this.showKawaiiMessage('✨ ¡Producto encontrado!', 'info');
    }

    showKawaiiMessage(message, type = 'info') {
        // Crear mensaje flotante kawaii
        const messageEl = document.createElement('div');
        messageEl.className = `kawaii-message ${type}`;
        messageEl.innerHTML = message;
        
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #FFB6C1, #FFC0CB);
            color: #8B4B8C;
            padding: 15px 20px;
            border-radius: 25px;
            font-weight: 600;
            z-index: 10001;
            box-shadow: 0 6px 20px rgba(255, 182, 193, 0.4);
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
            border: 2px solid rgba(255, 255, 255, 0.3);
        `;

        document.body.appendChild(messageEl);

        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 3000);
    }
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.kawaiiFavoritesRenderer = new KawaiiFavoritesRenderer();
});

// También inicializar después de un delay para asegurar compatibilidad
setTimeout(() => {
    if (!window.kawaiiFavoritesRenderer) {
        window.kawaiiFavoritesRenderer = new KawaiiFavoritesRenderer();
    }
}, 1000);

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KawaiiFavoritesRenderer;
}