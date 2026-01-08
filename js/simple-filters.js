// NekoMori! Button System - Following Cart Pattern
console.log('🔍 Cargando sistema de botones...');

// FILTRAR POR CATEGORÍA
function filterByCategory(category) {
    console.log(`🔍 Filtrando por: ${category}`);
    
    const allProducts = document.querySelectorAll('.product-card');
    let visibleCount = 0;
    
    // Scroll a productos
    const productsSection = document.getElementById('products');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Actualizar tabs activos
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    const activeTab = document.querySelector(`[data-category="${category}"]`);
    if (activeTab) activeTab.classList.add('active');
    
    // Filtrar productos
    allProducts.forEach(product => {
        const productCategory = product.getAttribute('data-category');
        const shouldShow = (category === 'all') || (productCategory === category);
        
        if (shouldShow) {
            product.style.display = 'block';
            product.style.visibility = 'visible';
            product.style.opacity = '1';
            visibleCount++;
        } else {
            product.style.display = 'none';
        }
    });
    
    // Actualizar contador
    const showingElement = document.getElementById('showing-count');
    if (showingElement) showingElement.textContent = visibleCount;
    
    // Mostrar mensaje
    const messages = {
        'all': `♡ Todos los productos (${visibleCount})`,
        'manga': `📚 MANGA (${visibleCount})`,
        'comics': `🦸 COMICS (${visibleCount})`,
        'music': `🎵 MÚSICA (${visibleCount})`
    };
    
    showSimpleMessage(messages[category]);
    console.log(`✅ Filtro aplicado: ${category} - ${visibleCount} productos`);
}

// ORDENAMIENTO
window.handleSortChange = function() {
    const sortSelect = document.getElementById('sort-select');
    if (!sortSelect) return;
    
    const sortValue = sortSelect.value;
    const [field, order] = sortValue.split('-');
    
    console.log(`🔄 Ordenando por: ${field} (${order})`);
    
    const productsGrid = document.getElementById('products-grid');
    const productCards = Array.from(productsGrid.querySelectorAll('.product-card:not([style*="display: none"])'));
    
    // Mostrar indicador de carga
    productsGrid.style.opacity = '0.7';
    
    setTimeout(() => {
        productCards.sort((a, b) => {
            let aValue, bValue;
            
            if (field === 'name') {
                aValue = a.querySelector('h3').textContent.toLowerCase();
                bValue = b.querySelector('h3').textContent.toLowerCase();
            } else if (field === 'price') {
                aValue = parseFloat(a.querySelector('.product-price').textContent.replace('$', ''));
                bValue = parseFloat(b.querySelector('.product-price').textContent.replace('$', ''));
            } else if (field === 'rating') {
                // Ratings por defecto
                const ratings = {
                    'bts': 5.0, 'one piece': 4.9, 'attack on titan': 4.9, 'blackpink': 4.9,
                    'demon slayer': 4.8, 'jujutsu kaisen': 4.8, 'newjeans': 4.8,
                    'chainsaw man': 4.7, 'twice': 4.7, 'batman': 4.6, 'wonder woman': 4.6,
                    'my hero academia': 4.6, 'amazing spider-man': 4.5, 'x-men': 4.4
                };
                
                const aName = a.querySelector('h3').textContent.toLowerCase();
                const bName = b.querySelector('h3').textContent.toLowerCase();
                
                aValue = 4.0;
                bValue = 4.0;
                
                for (const [key, rating] of Object.entries(ratings)) {
                    if (aName.includes(key)) aValue = rating;
                    if (bName.includes(key)) bValue = rating;
                }
            }
            
            if (typeof aValue === 'string') {
                return order === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            } else {
                return order === 'asc' ? aValue - bValue : bValue - aValue;
            }
        });
        
        // Re-insertar productos ordenados
        productCards.forEach((card, index) => {
            card.style.animation = `fadeIn 0.5s ease ${index * 0.1}s forwards`;
            productsGrid.appendChild(card);
        });
        
        // Restaurar opacidad
        productsGrid.style.opacity = '1';
        
        // Mostrar mensaje
        const sortNames = {
            'name-asc': 'nombre A-Z',
            'name-desc': 'nombre Z-A',
            'price-asc': 'precio menor a mayor',
            'price-desc': 'precio mayor a menor',
            'rating-desc': 'mejor calificación',
            'rating-asc': 'menor calificación'
        };
        
        showSimpleMessage(`Ordenado por ${sortNames[sortValue]} ૮₍ ´• ˕ •` ₎ა`);
        console.log(`✅ Productos ordenados por ${field} (${order})`);
    }, 200);
};

// CAMBIAR VISTA
function changeViewMode(mode) {
    console.log(`👁️ Cambiando vista a: ${mode}`);
    
    // Actualizar botones activos
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`[data-view="${mode}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // Cambiar clase del grid
    const productsGrid = document.getElementById('products-grid');
    if (productsGrid) {
        productsGrid.className = `products-grid ${mode}-view`;
    }
    
    showSimpleMessage(`Vista cambiada a ${mode === 'grid' ? 'cuadrícula' : 'lista'} ૮₍ ´• ˕ •` ₎ა`);
}

// FAVORITOS
function toggleFavorite(productId) {
    console.log(`💖 Toggle favorito para producto ${productId}`);
    
    // Verificar si el usuario está logueado
    if (!window.currentUser) {
        if (confirm('Debes iniciar sesión para agregar favoritos.\n\n¿Quieres iniciar sesión ahora?')) {
            if (window.showLogin) {
                window.showLogin();
            }
        }
        return;
    }
    
    let favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
    const favoriteBtn = document.querySelector(`button[data-product-id="${productId}"]`) || 
                       document.querySelector(`button[onclick*="toggleFavorite(${productId})"]`);
    const productCard = favoriteBtn?.closest('.product-card');
    const productName = productCard?.querySelector('h3')?.textContent || `Producto ${productId}`;
    
    const isFavorite = favorites.includes(productId);
    
    if (isFavorite) {
        favorites = favorites.filter(id => id !== productId);
        if (favoriteBtn) {
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
            favoriteBtn.classList.remove('active');
        }
        showSimpleMessage(`${productName} eliminado de favoritos ૮₍ ´• ˕ •` ₎ა`);
    } else {
        favorites.push(productId);
        if (favoriteBtn) {
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteBtn.classList.add('active');
        }
        showSimpleMessage(`${productName} agregado a favoritos ૮₍ ´• ˕ •` ₎ა`);
    }
    
    localStorage.setItem('nekomori-favorites', JSON.stringify(favorites));
    
    // Actualizar contador de favoritos
    updateFavoritesCounter();
}

// FAVORITOS - Sistema completo
function showFavorites() {
    console.log('💖 Intentando mostrar favoritos');
    
    // Verificar si el usuario está logueado
    if (!window.currentUser) {
        const loginPrompt = confirm(
            '🔐 Debes iniciar sesión para ver tus favoritos\n\n' +
            '¡Inicia sesión y guarda todos los productos que te encantan!\n\n' +
            '¿Quieres iniciar sesión ahora?'
        );
        
        if (loginPrompt && window.showLogin) {
            window.showLogin();
        }
        return;
    }
    
    console.log('✅ Usuario logueado, mostrando favoritos');
    const modal = document.getElementById('favorites-modal');
    if (modal) {
        modal.style.display = 'block';
        renderFavorites();
    }
}

function hideFavorites() {
    const modal = document.getElementById('favorites-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function renderFavorites() {
    const container = document.getElementById('favorites-items');
    const favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
    
    if (favorites.length === 0) {
        container.innerHTML = `
            <div class="empty-favorites">
                <div class="empty-icon">💔</div>
                <h3>No tienes favoritos aún</h3>
                <p>¡Explora nuestros productos y marca los que más te gusten con el corazón!</p>
                <button class="browse-products-btn" onclick="hideFavorites(); scrollToProducts();">
                    <i class="fas fa-search"></i> Explorar Productos
                </button>
            </div>
        `;
    } else {
        const favoritesHTML = favorites.map(productId => {
            const productCard = document.querySelector(`[data-product-id="${productId}"]`)?.closest('.product-card') ||
                               document.querySelector(`[onclick*="toggleFavorite(${productId})"]`)?.closest('.product-card');
            if (!productCard) return '';
            
            const name = productCard.querySelector('h3')?.textContent || 'Producto';
            const price = productCard.querySelector('.product-price')?.textContent || '$0.00';
            const category = productCard.getAttribute('data-category') || 'otros';
            const emoji = productCard.querySelector('.product-image')?.textContent || '📦';
            
            return `
                <div class="favorite-item" data-id="${productId}">
                    <div class="favorite-item-image">${emoji}</div>
                    <div class="favorite-item-info">
                        <div class="favorite-item-name">${name}</div>
                        <div class="favorite-item-category">${category}</div>
                        <div class="favorite-item-price">${price}</div>
                    </div>
                    <div class="favorite-item-actions">
                        <button class="remove-favorite-btn" onclick="removeFavorite(${productId})">
                            <i class="fas fa-heart-broken"></i>
                        </button>
                        <button class="add-to-cart-from-fav-btn" onclick="addToCartFromFavorites(${productId})">
                            <i class="fas fa-shopping-cart"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = favoritesHTML;
    }
}

function removeFavorite(productId) {
    console.log('💔 Removiendo favorito:', productId);
    
    let favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
    favorites = favorites.filter(id => id !== productId);
    localStorage.setItem('nekomori-favorites', JSON.stringify(favorites));
    
    // Actualizar UI del producto
    const favoriteBtn = document.querySelector(`[data-product-id="${productId}"]`) ||
                       document.querySelector(`[onclick*="toggleFavorite(${productId})"]`);
    if (favoriteBtn) {
        favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
        favoriteBtn.classList.remove('active');
    }
    
    // Actualizar contador y modal
    updateFavoritesCounter();
    renderFavorites();
}

function addToCartFromFavorites(productId) {
    console.log('🛒 Agregando al carrito desde favoritos:', productId);
    if (window.addToCart) {
        window.addToCart(productId);
    } else {
        showSimpleMessage('Producto agregado al carrito ✧');
    }
}

function updateFavoritesCounter() {
    const favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
    const countElement = document.querySelector('.favorites-count');
    if (countElement) {
        countElement.textContent = favorites.length;
        countElement.style.display = favorites.length > 0 ? 'flex' : 'none';
        console.log('📊 Contador de favoritos actualizado:', favorites.length);
    }
}

function scrollToProducts() {
    const productsSection = document.getElementById('products');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// MENSAJE SIMPLE
function showSimpleMessage(message) {
    const existing = document.querySelectorAll('.simple-message');
    existing.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'simple-message';
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #d4edda;
        color: #155724;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-weight: 500;
        border: 2px solid #c3e6cb;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        }
    }, 3000);
}

// ESTILOS
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// INICIALIZACIÓN - Siguiendo el patrón del carrito
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando sistema de botones...');
    
    // 1. CONFIGURAR FILTROS DE CATEGORÍA
    const categoryBtns = document.querySelectorAll('.tab-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            console.log('📱 Click en categoría:', category);
            filterByCategory(category);
        });
    });
    
    // 2. CONFIGURAR BOTONES DE VISTA
    const viewBtns = document.querySelectorAll('.view-btn');
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            console.log('📱 Click en vista:', view);
            changeViewMode(view);
        });
    });
    
    // 3. CONFIGURAR BOTÓN DE FAVORITOS
    const favoritesBtn = document.getElementById('favorites-btn');
    if (favoritesBtn) {
        favoritesBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('📱 Click en favoritos');
            showFavorites();
        });
    }
    
    // 4. CONFIGURAR BOTONES DE FAVORITOS EN PRODUCTOS - Manejar onclick existentes
    const favoriteButtons = document.querySelectorAll('.favorite-btn');
    favoriteButtons.forEach(btn => {
        // Remover onclick existente y agregar event listener
        const onclickAttr = btn.getAttribute('onclick');
        if (onclickAttr) {
            btn.removeAttribute('onclick');
            const match = onclickAttr.match(/toggleFavorite\((\d+)\)/);
            if (match) {
                const productId = parseInt(match[1]);
                btn.setAttribute('data-product-id', productId);
                
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    console.log('📱 Click en favorito:', productId);
                    toggleFavorite(productId);
                });
            }
        }
    });
    
    // 5. CONFIGURAR DROPDOWN DE ORDENAMIENTO
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            console.log('📱 Cambio en ordenamiento');
            handleSortChange();
        });
    }
    
    // 6. CONFIGURAR CERRAR MODALES
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }
        
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    console.log('✅ Event listeners configurados correctamente');
    console.log('📋 Categorías encontradas:', categoryBtns.length);
    console.log('👁️ Botones de vista encontrados:', viewBtns.length);
    console.log('💖 Botón de favoritos encontrado:', favoritesBtn ? 'Sí' : 'No');
    console.log('🔘 Botones de favorito en productos:', favoriteButtons.length);
    
    setTimeout(() => {
        // Activar tab "Todos" por defecto
        const allTab = document.querySelector('[data-category="all"]');
        if (allTab) allTab.classList.add('active');
        
        // Actualizar contador
        const allProducts = document.querySelectorAll('.product-card');
        const showingElement = document.getElementById('showing-count');
        const totalElement = document.getElementById('total-count');
        
        if (showingElement) showingElement.textContent = allProducts.length;
        if (totalElement) totalElement.textContent = allProducts.length;
        
        // Cargar favoritos
        const favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
        favorites.forEach(productId => {
            const favoriteBtn = document.querySelector(`button[data-product-id="${productId}"]`) || 
                               document.querySelector(`button[onclick*="toggleFavorite(${productId})"]`);
            if (favoriteBtn) {
                favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
                favoriteBtn.classList.add('active');
            }
        });
        
        // Actualizar contador de favoritos
        updateFavoritesCounter();
        
        console.log(`✅ ${allProducts.length} productos listos`);
        
        setTimeout(() => {
            showSimpleMessage(`✅ ${allProducts.length} productos cargados ૮₍ ´• ˕ •` ₎ა`);
        }, 1000);
    }, 500);
});

// Export functions for global use - Following cart pattern
window.filterByCategory = filterByCategory;
window.changeViewMode = changeViewMode;
window.toggleFavorite = toggleFavorite;
window.showFavorites = showFavorites;
window.hideFavorites = hideFavorites;
window.removeFavorite = removeFavorite;
window.addToCartFromFavorites = addToCartFromFavorites;
window.updateFavoritesCounter = updateFavoritesCounter;
window.scrollToProducts = scrollToProducts;
window.handleSortChange = handleSortChange;

console.log('🎯 Sistema de botones cargado correctamente!');