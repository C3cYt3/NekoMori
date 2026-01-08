// Sistema de Filtros Simple y Funcional - NekoMori! ૮₍ ´• ˕ •` ₎ა
console.log('🔧 Cargando sistema de filtros simple...');

// Función principal de filtrado - SIMPLE Y DIRECTA
window.filterByCategory = function(category) {
    console.log(`🔍 Filtrando por: ${category}`);
    
    // Obtener todos los productos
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
    
    // Filtrar productos por nombre/contenido
    allProducts.forEach((product, index) => {
        const productName = product.querySelector('h3')?.textContent.toLowerCase() || '';
        const productDesc = product.querySelector('p')?.textContent.toLowerCase() || '';
        
        let shouldShow = false;
        
        if (category === 'all') {
            shouldShow = true;
        } else if (category === 'manga') {
            // Identificar manga por patrones específicos
            shouldShow = productName.includes('vol') || 
                        productName.includes('attack on titan') ||
                        productName.includes('demon slayer') ||
                        productName.includes('my hero academia') ||
                        productName.includes('jujutsu kaisen') ||
                        productName.includes('one piece') ||
                        productName.includes('chainsaw man') ||
                        productDesc.includes('volumen') ||
                        productDesc.includes('serie') ||
                        productDesc.includes('manga');
        } else if (category === 'comics') {
            // Identificar comics por patrones específicos
            shouldShow = productName.includes('#') ||
                        productName.includes('spider-man') ||
                        productName.includes('batman') ||
                        productName.includes('x-men') ||
                        productName.includes('wonder woman') ||
                        productName.includes('amazing') ||
                        productDesc.includes('comic') ||
                        productDesc.includes('superhero') ||
                        productDesc.includes('caballero oscuro') ||
                        productDesc.includes('mutantes');
        } else if (category === 'music') {
            // Identificar música por patrones específicos
            shouldShow = productName.includes('bts') ||
                        productName.includes('blackpink') ||
                        productName.includes('twice') ||
                        productName.includes('newjeans') ||
                        productDesc.includes('album') ||
                        productDesc.includes('edición japonesa') ||
                        productDesc.includes('japanese') ||
                        productDesc.includes('tracks') ||
                        productDesc.includes('photocard') ||
                        productDesc.includes('dvd');
        }
        
        // Mostrar u ocultar producto
        if (shouldShow) {
            product.style.display = 'block';
            product.style.opacity = '1';
            product.style.visibility = 'visible';
            product.style.animation = `fadeIn 0.5s ease ${index * 0.1}s forwards`;
            visibleCount++;
        } else {
            product.style.display = 'none';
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
    
    // Crear mensaje personalizado
    const message = `${categoryEmojis[category]} Mostrando ${visibleCount} productos de ${categoryNames[category]} ૮₍ ´• ˕ •` ₎ა`;
    
    // Mostrar mensaje en pantalla
    showMessage(message, 'success');
    
    console.log(`✅ Filtro aplicado: ${category} - ${visibleCount} productos visibles`);
};

// Función de mensaje simple
function showMessage(message, type = 'success') {
    // Remover mensajes existentes
    const existingMessages = document.querySelectorAll('.filter-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Crear nuevo mensaje
    const messageDiv = document.createElement('div');
    messageDiv.className = `filter-message ${type}`;
    messageDiv.textContent = message;
    
    // Estilos del mensaje
    messageDiv.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : '#f8d7da'};
        color: ${type === 'success' ? '#155724' : '#721c24'};
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-weight: 500;
        max-width: 300px;
        animation: slideInRight 0.3s ease;
        border: 2px solid ${type === 'success' ? '#c3e6cb' : '#f5c6cb'};
    `;
    
    document.body.appendChild(messageDiv);
    
    // Auto remover después de 3 segundos
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        }
    }, 3000);
}

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .product-card {
        transition: all 0.3s ease !important;
    }
`;
document.head.appendChild(style);

// Función de debug para verificar productos
window.debugProducts = function() {
    const allProducts = document.querySelectorAll('.product-card');
    console.log('🔍 DEBUG: Productos encontrados:', allProducts.length);
    
    allProducts.forEach((product, index) => {
        const name = product.querySelector('h3')?.textContent || 'Sin nombre';
        const desc = product.querySelector('p')?.textContent || 'Sin descripción';
        console.log(`${index + 1}. ${name}`);
        console.log(`   Descripción: ${desc.substring(0, 50)}...`);
    });
    
    alert(`Debug: Se encontraron ${allProducts.length} productos. Ver consola para detalles.`);
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando sistema de filtros simple...');
    
    // Asegurar que todos los productos sean visibles inicialmente
    setTimeout(() => {
        const allProducts = document.querySelectorAll('.product-card');
        allProducts.forEach(product => {
            product.style.display = 'block';
            product.style.opacity = '1';
            product.style.visibility = 'visible';
        });
        
        // Activar tab "Todos" por defecto
        const allTab = document.querySelector('[data-category="all"]');
        if (allTab) allTab.classList.add('active');
        
        console.log(`✅ Sistema listo - ${allProducts.length} productos disponibles`);
        
        // Mostrar mensaje de inicialización
        setTimeout(() => {
            showMessage(`Sistema listo: ${allProducts.length} productos disponibles ૮₍ ´• ˕ •` ₎ა`, 'success');
        }, 1000);
    }, 500);
});

// Hacer funciones globales
window.showMessage = showMessage;

console.log('🎯 Sistema de filtros simple cargado!');