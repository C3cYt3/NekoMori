// Filtro Simple para Manga - NekoMori! ૮₍ ´• ˕ •` ₎ა
console.log('📚 Cargando filtro simple para manga...');

// Función SIMPLE para filtrar por categoría
window.filterByCategory = function(category) {
    console.log(`🔍 Filtrando por: ${category}`);
    
    // Obtener TODOS los productos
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
    
    // FILTRAR PRODUCTOS
    allProducts.forEach(product => {
        const productName = product.querySelector('h3')?.textContent || '';
        let shouldShow = false;
        
        if (category === 'all') {
            shouldShow = true;
        } else if (category === 'manga') {
            // TODOS ESTOS SON MANGA - Lista exacta de la imagen
            shouldShow = productName.includes('Attack on Titan') ||
                        productName.includes('Demon Slayer') ||
                        productName.includes('My Hero Academia') ||
                        productName.includes('Jujutsu Kaisen') ||
                        productName.includes('One Piece') ||
                        productName.includes('Chainsaw Man');
        } else if (category === 'comics') {
            // COMICS - Los que NO son manga
            shouldShow = productName.includes('Spider-Man') ||
                        productName.includes('Batman') ||
                        productName.includes('X-Men') ||
                        productName.includes('Wonder Woman') ||
                        productName.includes('Amazing');
        } else if (category === 'music') {
            // MÚSICA - Los álbumes
            shouldShow = productName.includes('BTS') ||
                        productName.includes('BLACKPINK') ||
                        productName.includes('TWICE') ||
                        productName.includes('NewJeans');
        }
        
        // MOSTRAR U OCULTAR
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
    if (showingElement) {
        showingElement.textContent = visibleCount;
    }
    
    // Mostrar mensaje
    const messages = {
        'all': `♡ Mostrando ${visibleCount} productos`,
        'manga': `📚 Mostrando ${visibleCount} mangas`,
        'comics': `🦸 Mostrando ${visibleCount} comics`,
        'music': `🎵 Mostrando ${visibleCount} álbumes`
    };
    
    // Crear mensaje visual
    showSimpleMessage(messages[category] || `Mostrando ${visibleCount} productos`);
    
    console.log(`✅ Filtro aplicado: ${category} - ${visibleCount} productos visibles`);
};

// Función simple para mostrar mensajes
function showSimpleMessage(message) {
    // Remover mensajes existentes
    const existingMessages = document.querySelectorAll('.simple-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Crear nuevo mensaje
    const messageDiv = document.createElement('div');
    messageDiv.className = 'simple-message';
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #d4edda;
        color: #155724;
        padding: 10px 15px;
        border-radius: 5px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        z-index: 10000;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(messageDiv);
    
    // Auto remover después de 3 segundos
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 3000);
}

// Agregar animación simple
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Inicialización simple
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Filtro simple inicializado');
    
    // Asegurar que todos los productos sean visibles inicialmente
    setTimeout(() => {
        const allProducts = document.querySelectorAll('.product-card');
        allProducts.forEach(product => {
            product.style.display = 'block';
            product.style.visibility = 'visible';
            product.style.opacity = '1';
        });
        
        // Activar tab "Todos" por defecto
        const allTab = document.querySelector('[data-category="all"]');
        if (allTab) allTab.classList.add('active');
        
        console.log(`✅ ${allProducts.length} productos listos`);
    }, 500);
});

console.log('📚 Filtro simple para manga cargado!');