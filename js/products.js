// Products System for NekoMori!
console.log('PRODUCTS.JS CARGADO - INICIANDO SISTEMA');

// Array de productos
const products = [
    // === MANGA SECTION ===
    {
        id: 1,
        name: "Attack on Titan Vol. 34 (Final)",
        category: "manga",
        price: 12.99,
        image: "📚",
        description: "El volumen final de la épica serie de Hajime Isayama. ¡La conclusión que todos esperaban!"
    },
    {
        id: 2,
        name: "Demon Slayer Vol. 23",
        category: "manga",
        price: 11.99,
        image: "⚔️",
        description: "Continúa la aventura de Tanjiro en su lucha contra los demonios."
    },
    {
        id: 3,
        name: "My Hero Academia Vol. 37",
        category: "manga",
        price: 8.99,
        image: "🦸",
        description: "Las aventuras de Deku y los héroes de la U.A. continúan."
    },
    {
        id: 4,
        name: "Jujutsu Kaisen Vol. 24",
        category: "manga",
        price: 11.99,
        image: "👻",
        description: "Yuji Itadori enfrenta nuevos desafíos sobrenaturales."
    },
    {
        id: 5,
        name: "One Piece Vol. 107",
        category: "manga",
        price: 12.99,
        image: "🏴‍☠️",
        description: "La búsqueda del One Piece continúa con Luffy y su tripulación."
    },
    {
        id: 6,
        name: "Chainsaw Man Vol. 13",
        category: "manga",
        price: 15.99,
        image: "🔥",
        description: "La historia de Denji y Pochita en su forma más intensa."
    },

    // === COMICS SECTION ===
    {
        id: 7,
        name: "Amazing Spider-Man #1 (2024)",
        category: "comics",
        price: 6.99,
        image: "🕷️",
        description: "Nueva serie de Spider-Man con arte espectacular y historia renovada."
    },
    {
        id: 8,
        name: "Batman #142",
        category: "comics",
        price: 4.99,
        image: "🦇",
        description: "El Caballero Oscuro enfrenta nuevos desafíos en Gotham City."
    },
    {
        id: 9,
        name: "X-Men #30",
        category: "comics",
        price: 4.99,
        image: "❌",
        description: "Los mutantes luchan por la coexistencia pacífica."
    },
    {
        id: 10,
        name: "Wonder Woman #5",
        category: "comics",
        price: 4.99,
        image: "⚡",
        description: "Diana Prince defiende la justicia en el mundo moderno."
    },

    // === MUSIC SECTION ===
    {
        id: 11,
        name: "BTS - Map of the Soul: 7 (Japanese Edition)",
        category: "music",
        price: 32.99,
        image: "💜",
        description: "Edición japonesa completa con DVD, photobook de 100 páginas y photocards exclusivas."
    },
    {
        id: 12,
        name: "BLACKPINK - The Album (Japanese Ver.)",
        category: "music",
        price: 28.99,
        image: "💗",
        description: "Álbum debut completo con tracks japoneses exclusivos y packaging especial."
    },
    {
        id: 13,
        name: "TWICE - Formula of Love: O+T=<3 (JP Ver.)",
        category: "music",
        price: 19.99,
        image: "💖",
        description: "Versión japonesa con tracks bonus y photocard especiales de cada miembro."
    },
    {
        id: 14,
        name: "NewJeans - Get Up (Japanese Release)",
        category: "music",
        price: 22.99,
        image: "🌟",
        description: "Álbum debut japonés con packaging exclusivo, stickers y photocards."
    }
];

// Función para obtener producto por ID
function getProductById(id) {
    return products.find(product => product.id === id);
}

// Sistema de favoritos simplificado
let favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];

function toggleFavorite(productId) {
    console.log('Toggle favorito para producto ' + productId);
    
    const favoriteBtn = document.querySelector('button[onclick="toggleFavorite(' + productId + ')"]');
    const isFavorite = favorites.includes(productId);
    
    // Obtener el nombre del producto desde el HTML
    const productCard = favoriteBtn.closest('.product-card');
    const productName = productCard ? productCard.querySelector('h3').textContent : 'Producto ' + productId;
    
    if (isFavorite) {
        favorites = favorites.filter(id => id !== productId);
        if (favoriteBtn) {
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i>';
            favoriteBtn.classList.remove('active');
        }
        if (window.showMessage) {
            window.showMessage(productName + ' eliminado de favoritos', 'success');
        }
    } else {
        favorites.push(productId);
        if (favoriteBtn) {
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteBtn.classList.add('active');
        }
        if (window.showMessage) {
            window.showMessage(productName + ' agregado a favoritos', 'success');
        }
    }
    
    localStorage.setItem('nekomori-favorites', JSON.stringify(favorites));
}

// Función para actualizar botones de favoritos
function updateFavoriteButtons() {
    favorites.forEach(productId => {
        const favoriteBtn = document.querySelector('button[onclick="toggleFavorite(' + productId + ')"]');
        if (favoriteBtn) {
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteBtn.classList.add('active');
        }
    });
}

// Función simple para agregar al carrito
function addToCart(productId) {
    console.log('Agregando producto ' + productId + ' al carrito');
    
    // Obtener información del producto desde el HTML
    const productCard = document.querySelector('button[onclick="addToCart(' + productId + ')"]').closest('.product-card');
    const productName = productCard.querySelector('h3').textContent;
    const productPrice = productCard.querySelector('.product-price').textContent;
    
    // Si existe la función global addToCart del sistema de carrito, usarla
    if (window.cart && Array.isArray(window.cart)) {
        // Crear un objeto producto temporal
        const tempProduct = {
            id: productId,
            name: productName,
            price: parseFloat(productPrice.replace('$', '')),
            image: productCard.querySelector('.product-image').textContent
        };
        
        // Agregar al carrito global
        const existingItem = window.cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            window.cart.push({
                ...tempProduct,
                quantity: 1
            });
        }
        
        // Guardar en localStorage
        localStorage.setItem('nekomori-cart', JSON.stringify(window.cart));
        
        // Actualizar UI del carrito si existe la función
        if (window.updateCartUI) {
            window.updateCartUI();
        }
    }
    
    // Mostrar mensaje
    if (window.showMessage) {
        window.showMessage(productName + ' agregado al carrito', 'success');
    }
    
    // Actualizar contador del carrito si existe
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const currentCount = parseInt(cartCount.textContent) || 0;
        cartCount.textContent = currentCount + 1;
        cartCount.style.display = 'flex';
    }
}

// Función para realizar búsqueda desde el header - DEPRECATED: Now handled by unified-search-system.js
function performSearch() {
    // Redirect to unified search system
    console.log('⚠️ products.js performSearch is deprecated, using unified search system');
    if (window.unifiedSearch && window.unifiedSearch.performSearch) {
        window.unifiedSearch.performSearch();
    }
}

// Función para inicializar el sistema
function initializeProductSystem() {
    console.log('Inicializando sistema de productos...');
    
    // Verificar que los productos estén en el HTML
    const productCards = document.querySelectorAll('.product-card');
    console.log('Productos encontrados en HTML: ' + productCards.length);
    
    // Actualizar botones de favoritos
    updateFavoriteButtons();
    
    console.log('Sistema inicializado correctamente');
    
    // Mostrar mensaje de confirmación
    if (window.showMessage) {
        window.showMessage(productCards.length + ' productos cargados', 'success');
    }
}

// Función de debug simplificada
function debugProductsSystem() {
    console.log('DEBUG: Estado del sistema de productos');
    
    const grid = document.getElementById('products-grid');
    const productCards = document.querySelectorAll('.product-card');
    const favoriteButtons = document.querySelectorAll('.favorite-btn');
    const cartButtons = document.querySelectorAll('.add-to-cart');
    
    console.log('Grid element:', grid);
    console.log('Product cards:', productCards.length);
    console.log('Favorite buttons:', favoriteButtons.length);
    console.log('Cart buttons:', cartButtons.length);
    console.log('Favorites saved:', favorites);
    
    alert('Debug Info - Productos en HTML:\n' +
          'Cards de productos: ' + productCards.length + '\n' +
          'Grid encontrado: ' + (grid ? 'SÍ' : 'NO') + '\n' +
          'Botones de favoritos: ' + favoriteButtons.length + '\n' +
          'Botones de carrito: ' + cartButtons.length + '\n' +
          'Favoritos guardados: ' + favorites.length + '\n\n' +
          '¡Los productos están directamente en el HTML!');
}

// Ejecutar inmediatamente si el DOM ya está listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeProductSystem);
} else {
    initializeProductSystem();
}

// También ejecutar cuando la ventana esté completamente cargada
window.addEventListener('load', function() {
    console.log('Ventana cargada completamente');
    updateFavoriteButtons();
});

// Exportar funciones globalmente
window.products = products;
window.getProductById = getProductById;
window.toggleFavorite = toggleFavorite;
window.addToCart = addToCart;
window.updateFavoriteButtons = updateFavoriteButtons;
window.debugProductsSystem = debugProductsSystem;
window.initializeProductSystem = initializeProductSystem;
// window.performSearch is now handled by unified-search-system.js

console.log('Funciones exportadas globalmente');
console.log('Sistema de productos listo!');