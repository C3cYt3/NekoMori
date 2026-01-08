// ARREGLO INMEDIATO - Se ejecuta tan pronto como se carga
(function() {
    'use strict';
    
    console.log('🚨 ARREGLO INMEDIATO DE FILTROS EJECUTÁNDOSE...');
    
    // Función de filtrado que funciona GARANTIZADO
    function forceFilterByCategory(category) {
        console.log(`🎯 FORZANDO FILTRO: ${category}`);
        
        const allProducts = document.querySelectorAll('.product-card');
        let visibleCount = 0;
        
        console.log(`📊 Productos encontrados: ${allProducts.length}`);
        
        allProducts.forEach((product, index) => {
            const productCategory = product.getAttribute('data-category');
            const productName = product.querySelector('h3')?.textContent || `Producto ${index}`;
            
            let shouldShow = (category === 'all') || (productCategory === category);
            
            if (shouldShow) {
                // FORZAR MOSTRAR
                product.style.setProperty('display', 'block', 'important');
                product.style.setProperty('visibility', 'visible', 'important');
                product.style.setProperty('opacity', '1', 'important');
                product.classList.remove('hidden');
                visibleCount++;
                console.log(`✅ FORZADO VISIBLE: ${productName} (${productCategory})`);
            } else {
                // FORZAR OCULTAR
                product.style.setProperty('display', 'none', 'important');
                product.style.setProperty('visibility', 'hidden', 'important');
                product.style.setProperty('opacity', '0', 'important');
                product.classList.add('hidden');
                console.log(`❌ FORZADO OCULTO: ${productName} (${productCategory})`);
            }
        });
        
        // Actualizar contador
        const showingElement = document.getElementById('showing-count');
        if (showingElement) {
            showingElement.textContent = visibleCount;
        }
        
        // Actualizar tabs
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const activeTab = document.querySelector(`[data-category="${category}"]`);
        if (activeTab && activeTab.classList.contains('tab-btn')) {
            activeTab.classList.add('active');
        }
        
        console.log(`🎉 FILTRO FORZADO COMPLETADO: ${visibleCount} productos visibles`);
        
        // Mostrar mensaje
        if (window.showMessage) {
            const categoryNames = {
                'all': 'todos los productos',
                'manga': 'manga', 
                'comics': 'comics',
                'music': 'música'
            };
            window.showMessage(`Filtro aplicado: ${visibleCount} productos de ${categoryNames[category]}`, 'success');
        }
        
        return visibleCount;
    }
    
    // Configurar tabs inmediatamente
    function setupTabsImmediate() {
        const tabs = document.querySelectorAll('.tab-btn[data-category]');
        console.log(`🏷️ Configurando ${tabs.length} tabs inmediatamente...`);
        
        tabs.forEach(tab => {
            const category = tab.getAttribute('data-category');
            
            // Remover todos los listeners existentes clonando el elemento
            const newTab = tab.cloneNode(true);
            tab.parentNode.replaceChild(newTab, tab);
            
            // Agregar nuevo listener
            newTab.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log(`🖱️ CLICK INMEDIATO en tab: ${category}`);
                forceFilterByCategory(category);
            });
            
            console.log(`✅ Tab "${category}" configurado inmediatamente`);
        });
    }
    
    // Función de inicialización inmediata
    function initImmediate() {
        console.log('🚀 INICIALIZACIÓN INMEDIATA...');
        
        // Sobrescribir función global INMEDIATAMENTE
        window.filterByCategory = forceFilterByCategory;
        
        // Configurar tabs
        setupTabsImmediate();
        
        // Mostrar todos por defecto
        forceFilterByCategory('all');
        
        console.log('✅ INICIALIZACIÓN INMEDIATA COMPLETADA');
    }
    
    // Ejecutar inmediatamente si el DOM ya está listo
    if (document.readyState !== 'loading') {
        initImmediate();
    } else {
        document.addEventListener('DOMContentLoaded', initImmediate);
    }
    
    // También ejecutar después de un delay para sobrescribir otros sistemas
    setTimeout(initImmediate, 100);
    setTimeout(initImmediate, 500);
    setTimeout(initImmediate, 1000);
    
    console.log('✅ ARREGLO INMEDIATO CARGADO');
    
})();