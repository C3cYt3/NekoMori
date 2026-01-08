// SOLUCIÓN FINAL - Filtros por Categoría NekoMori!
console.log('🚀 CARGANDO SOLUCIÓN FINAL DE FILTROS...');

// Función principal de filtrado - SOBRESCRIBE TODAS LAS DEMÁS
function filterByCategory(category) {
    console.log(`🎯 FILTRO FINAL: Filtrando por "${category}"`);
    
    // Obtener todos los productos
    const allProducts = document.querySelectorAll('.product-card');
    let visibleCount = 0;
    
    console.log(`📊 Total de productos encontrados: ${allProducts.length}`);
    
    // Filtrar productos
    allProducts.forEach((product, index) => {
        const productCategory = product.getAttribute('data-category');
        const productName = product.querySelector('h3')?.textContent || 'Sin nombre';
        
        let shouldShow = false;
        
        if (category === 'all') {
            shouldShow = true;
        } else {
            shouldShow = productCategory === category;
        }
        
        if (shouldShow) {
            // MOSTRAR producto
            product.style.display = 'block';
            product.style.visibility = 'visible';
            product.style.opacity = '1';
            product.classList.remove('hidden');
            
            // Animación
            product.style.animation = `fadeInUp 0.6s ease ${visibleCount * 0.1}s forwards`;
            
            visibleCount++;
            console.log(`✅ MOSTRANDO: ${productName} (${productCategory})`);
        } else {
            // OCULTAR producto
            product.style.display = 'none';
            product.style.visibility = 'hidden';
            product.style.opacity = '0';
            product.classList.add('hidden');
            
            console.log(`❌ OCULTANDO: ${productName} (${productCategory})`);
        }
    });
    
    // Actualizar tabs activos
    updateActiveTab(category);
    
    // Actualizar contador
    updateProductCount(visibleCount, allProducts.length);
    
    // Scroll a productos
    scrollToProducts();
    
    // Mostrar mensaje
    const categoryNames = {
        'all': 'todos los productos',
        'manga': 'manga',
        'comics': 'comics', 
        'music': 'música'
    };
    
    console.log(`🎉 FILTRO COMPLETADO: ${visibleCount} productos de ${categoryNames[category]} visibles`);
    
    if (window.showMessage) {
        window.showMessage(`Mostrando ${visibleCount} productos de ${categoryNames[category]} ૮₍ ´• ˕ •` ₎ა`, 'success');
    }
}

// Actualizar tab activo
function updateActiveTab(category) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeTab = document.querySelector(`[data-category="${category}"]`);
    if (activeTab && activeTab.classList.contains('tab-btn')) {
        activeTab.classList.add('active');
        console.log(`🏷️ Tab "${category}" activado`);
    }
}

// Actualizar contador
function updateProductCount(visible, total) {
    const showingElement = document.getElementById('showing-count');
    const totalElement = document.getElementById('total-count');
    
    if (showingElement) {
        showingElement.textContent = visible;
    }
    
    if (totalElement) {
        totalElement.textContent = total;
    }
    
    console.log(`📊 Contador actualizado: ${visible}/${total}`);
}

// Scroll a productos
function scrollToProducts() {
    const productsSection = document.getElementById('products');
    if (productsSection) {
        productsSection.scrollIntoView({
            behavior: 'smooth'
        });
    }
}

// Configurar event listeners para los tabs
function setupCategoryTabs() {
    const categoryTabs = document.querySelectorAll('.tab-btn[data-category]');
    
    console.log(`🏷️ Configurando ${categoryTabs.length} tabs de categoría...`);
    
    categoryTabs.forEach(tab => {
        const category = tab.getAttribute('data-category');
        
        // Remover todos los event listeners existentes
        const newTab = tab.cloneNode(true);
        tab.parentNode.replaceChild(newTab, tab);
        
        // Agregar nuevo event listener
        newTab.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log(`🖱️ Click en tab: ${category}`);
            filterByCategory(category);
        });
        
        console.log(`✅ Tab "${category}" configurado`);
    });
}

// Función de debug
function debugFilters() {
    const allProducts = document.querySelectorAll('.product-card');
    const visibleProducts = document.querySelectorAll('.product-card:not([style*="display: none"])');
    
    console.log('🔍 DEBUG DE FILTROS:');
    console.log(`Total productos: ${allProducts.length}`);
    console.log(`Productos visibles: ${visibleProducts.length}`);
    
    // Contar por categoría
    const categories = {};
    allProducts.forEach(product => {
        const cat = product.getAttribute('data-category');
        const visible = product.style.display !== 'none';
        
        if (!categories[cat]) {
            categories[cat] = { total: 0, visible: 0 };
        }
        categories[cat].total++;
        if (visible) categories[cat].visible++;
    });
    
    console.table(categories);
    
    return {
        totalProducts: allProducts.length,
        visibleProducts: visibleProducts.length,
        categories: categories
    };
}

// Inicialización cuando el DOM esté listo
function initializeFilters() {
    console.log('🚀 Inicializando sistema de filtros...');
    
    // Configurar tabs
    setupCategoryTabs();
    
    // Sobrescribir función global
    window.filterByCategory = filterByCategory;
    window.debugFilters = debugFilters;
    
    console.log('✅ Sistema de filtros inicializado');
    
    // Mostrar todos los productos por defecto
    setTimeout(() => {
        filterByCategory('all');
    }, 500);
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFilters);
} else {
    initializeFilters();
}

// También inicializar después de un delay para asegurar que sobrescriba otros sistemas
setTimeout(initializeFilters, 1000);

console.log('✅ SOLUCIÓN FINAL DE FILTROS CARGADA');
console.log('💡 Usa debugFilters() para ver información detallada');