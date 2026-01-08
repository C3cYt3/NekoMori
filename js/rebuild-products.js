// Reconstruir Productos Completamente - NekoMori! ૮₍ ´• ˕ •` ₎ა
console.log('🔧 Reconstruyendo productos...');

// Datos completos de todos los productos
const allProducts = [
    // MANGA PRODUCTS
    {
        id: 1,
        category: 'manga',
        emoji: '📚',
        name: 'Attack on Titan Vol. 34 (Final)',
        description: 'El volumen final de la épica serie de Hajime Isayama. ¡La conclusión que todos esperaban!',
        price: 12.99
    },
    {
        id: 2,
        category: 'manga',
        emoji: '⚔️',
        name: 'Demon Slayer Vol. 23',
        description: 'Continúa la aventura de Tanjiro en su lucha contra los demonios.',
        price: 11.99
    },
    {
        id: 3,
        category: 'manga',
        emoji: '🦸',
        name: 'My Hero Academia Vol. 37',
        description: 'Las aventuras de Deku y los héroes de la U.A. continúan.',
        price: 8.99
    },
    {
        id: 4,
        category: 'manga',
        emoji: '👻',
        name: 'Jujutsu Kaisen Vol. 24',
        description: 'Yuji Itadori enfrenta nuevos desafíos sobrenaturales.',
        price: 11.99
    },
    {
        id: 5,
        category: 'manga',
        emoji: '🏴‍☠️',
        name: 'One Piece Vol. 107',
        description: 'La búsqueda del One Piece continúa con Luffy y su tripulación.',
        price: 12.99
    },
    {
        id: 6,
        category: 'manga',
        emoji: '🔥',
        name: 'Chainsaw Man Vol. 13',
        description: 'La historia de Denji y Pochita en su forma más intensa.',
        price: 15.99
    },
    
    // COMICS PRODUCTS
    {
        id: 7,
        category: 'comics',
        emoji: '🕷️',
        name: 'Amazing Spider-Man #1 (2024)',
        description: 'Nueva serie de Spider-Man con arte espectacular y historia renovada.',
        price: 6.99
    },
    {
        id: 8,
        category: 'comics',
        emoji: '🦇',
        name: 'Batman #142',
        description: 'El Caballero Oscuro enfrenta nuevos desafíos en Gotham City.',
        price: 4.99
    },
    {
        id: 9,
        category: 'comics',
        emoji: '❌',
        name: 'X-Men #30',
        description: 'Los mutantes luchan por la coexistencia pacífica.',
        price: 4.99
    },
    {
        id: 10,
        category: 'comics',
        emoji: '⚡',
        name: 'Wonder Woman #5',
        description: 'Diana Prince defiende la justicia en el mundo moderno.',
        price: 4.99
    },
    
    // MUSIC PRODUCTS
    {
        id: 11,
        category: 'music',
        emoji: '💜',
        name: 'BTS - Map of the Soul: 7 (Japanese Edition)',
        description: 'Edición japonesa completa con DVD, photobook de 100 páginas y photocards exclusivas.',
        price: 32.99
    },
    {
        id: 12,
        category: 'music',
        emoji: '💗',
        name: 'BLACKPINK - The Album (Japanese Ver.)',
        description: 'Álbum debut completo con tracks japoneses exclusivos y packaging especial.',
        price: 28.99
    },
    {
        id: 13,
        category: 'music',
        emoji: '💖',
        name: 'TWICE - Formula of Love: O+T=<3 (JP Ver.)',
        description: 'Versión japonesa con tracks bonus y photocard especiales de cada miembro.',
        price: 19.99
    },
    {
        id: 14,
        category: 'music',
        emoji: '🌟',
        name: 'NewJeans - Get Up (Japanese Release)',
        description: 'Álbum debut japonés con packaging exclusivo, stickers y photocards.',
        price: 22.99
    }
];

// Función para crear HTML de un producto
function createProductHTML(product) {
    return `
        <div class="product-card" data-category="${product.category}">
            <div class="product-image emoji-placeholder">${product.emoji}</div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="product-actions">
                    <button class="favorite-btn" onclick="toggleFavorite(${product.id})" title="Agregar a favoritos">
                        <i class="far fa-heart"></i>
                    </button>
                    <button class="add-to-cart" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i> Agregar al Carrito
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Función para reconstruir todos los productos
function rebuildAllProducts() {
    const productsGrid = document.getElementById('products-grid');
    if (!productsGrid) {
        console.error('❌ No se encontró products-grid');
        return;
    }
    
    console.log('🔄 Limpiando grid existente...');
    productsGrid.innerHTML = '';
    
    console.log('🏗️ Construyendo productos...');
    let productsHTML = '';
    
    // Agregar comentarios de sección
    productsHTML += '<!-- MANGA PRODUCTS -->\n';
    allProducts.filter(p => p.category === 'manga').forEach(product => {
        productsHTML += createProductHTML(product);
    });
    
    productsHTML += '\n<!-- COMICS PRODUCTS -->\n';
    allProducts.filter(p => p.category === 'comics').forEach(product => {
        productsHTML += createProductHTML(product);
    });
    
    productsHTML += '\n<!-- MUSIC PRODUCTS -->\n';
    allProducts.filter(p => p.category === 'music').forEach(product => {
        productsHTML += createProductHTML(product);
    });
    
    productsGrid.innerHTML = productsHTML;
    
    console.log(`✅ ${allProducts.length} productos reconstruidos correctamente`);
    
    // Actualizar contador
    const showingElement = document.getElementById('showing-count');
    const totalElement = document.getElementById('total-count');
    if (showingElement) showingElement.textContent = allProducts.length;
    if (totalElement) totalElement.textContent = allProducts.length;
    
    // Mostrar mensaje de éxito
    setTimeout(() => {
        if (window.showMessage) {
            window.showMessage(`✅ ${allProducts.length} productos cargados correctamente ૮₍ ´• ˕ •` ₎ა`, 'success');
        }
    }, 500);
}

// Función de filtrado simple y directa
window.filterByCategory = function(category) {
    console.log(`🔍 Filtrando por: ${category}`);
    
    const allProductCards = document.querySelectorAll('.product-card');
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
    allProductCards.forEach((card, index) => {
        const cardCategory = card.getAttribute('data-category');
        const shouldShow = (category === 'all') || (cardCategory === category);
        
        if (shouldShow) {
            card.style.display = 'block';
            card.style.opacity = '1';
            card.style.visibility = 'visible';
            card.style.animation = `fadeIn 0.5s ease ${index * 0.1}s forwards`;
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Actualizar contador
    const showingElement = document.getElementById('showing-count');
    if (showingElement) {
        showingElement.textContent = visibleCount;
    }
    
    // Mostrar mensaje
    const categoryNames = {
        'all': 'todos los productos',
        'manga': 'manga',
        'comics': 'comics',
        'music': 'música'
    };
    
    const categoryEmojis = {
        'all': '♡',
        'manga': '📚',
        'comics': '🦸',
        'music': '🎵'
    };
    
    const message = `${categoryEmojis[category]} Mostrando ${visibleCount} productos de ${categoryNames[category]} ૮₍ ´• ˕ •` ₎ა`;
    
    if (window.showMessage) {
        window.showMessage(message, 'success');
    }
    
    console.log(`✅ Filtro aplicado: ${category} - ${visibleCount} productos visibles`);
};

// Función de debug
window.debugProducts = function() {
    const productCards = document.querySelectorAll('.product-card');
    const stats = {
        manga: 0,
        comics: 0,
        music: 0,
        total: productCards.length
    };
    
    productCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (stats.hasOwnProperty(category)) {
            stats[category]++;
        }
    });
    
    console.log('📊 Estadísticas de productos:', stats);
    alert(`Debug Productos:
📚 Manga: ${stats.manga}
🦸 Comics: ${stats.comics}  
🎵 Música: ${stats.music}
♡ Total: ${stats.total}

¡Los filtros deberían funcionar ahora!`);
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando reconstrucción de productos...');
    
    setTimeout(() => {
        rebuildAllProducts();
        
        // Activar tab "Todos" por defecto
        const allTab = document.querySelector('[data-category="all"]');
        if (allTab) allTab.classList.add('active');
        
        console.log('✅ Sistema completamente listo!');
    }, 1000);
});

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    .product-card {
        transition: all 0.3s ease !important;
    }
`;
document.head.appendChild(style);

console.log('🎯 Sistema de reconstrucción cargado!');