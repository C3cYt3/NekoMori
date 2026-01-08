// SOLUCIÓN FINAL DEL BUSCADOR - NekoMori!
(function() {
    'use strict';
    
    console.log('🔍 ARREGLO FINAL DEL BUSCADOR EJECUTÁNDOSE...');
    
    // Función de búsqueda que funciona GARANTIZADO
    function forcePerformSearch() {
        const searchInput = document.getElementById('header-search-input');
        if (!searchInput) {
            console.error('❌ Input de búsqueda no encontrado');
            return;
        }
        
        const query = searchInput.value.trim().toLowerCase();
        console.log(`🔍 BÚSQUEDA FORZADA: "${query}"`);
        
        if (!query) {
            forceShowAllProducts();
            return;
        }
        
        const allProducts = document.querySelectorAll('.product-card');
        let visibleCount = 0;
        
        console.log(`📊 Buscando en ${allProducts.length} productos...`);
        
        allProducts.forEach((product, index) => {
            const productName = product.querySelector('h3')?.textContent.toLowerCase() || '';
            const productDesc = product.querySelector('p')?.textContent.toLowerCase() || '';
            const productCategory = product.getAttribute('data-category') || '';
            
            // Verificar coincidencias
            const matchesName = productName.includes(query);
            const matchesDescription = productDesc.includes(query);
            const matchesCategory = productCategory.includes(query);
            const matchesKeywords = checkKeywordMatch(query, productName, productDesc);
            
            const shouldShow = matchesName || matchesDescription || matchesCategory || matchesKeywords;
            
            if (shouldShow) {
                // FORZAR MOSTRAR
                product.style.setProperty('display', 'block', 'important');
                product.style.setProperty('visibility', 'visible', 'important');
                product.style.setProperty('opacity', '1', 'important');
                product.classList.remove('hidden');
                
                // Animación
                product.style.animation = `fadeInUp 0.6s ease ${visibleCount * 0.1}s forwards`;
                
                visibleCount++;
                console.log(`✅ ENCONTRADO: ${productName}`);
            } else {
                // FORZAR OCULTAR
                product.style.setProperty('display', 'none', 'important');
                product.style.setProperty('visibility', 'hidden', 'important');
                product.style.setProperty('opacity', '0', 'important');
                product.classList.add('hidden');
                
                console.log(`❌ OCULTADO: ${productName}`);
            }
        });
        
        // Actualizar UI
        updateSearchResults(query, visibleCount, allProducts.length);
        
        // Scroll a productos
        scrollToProducts();
        
        console.log(`🎉 BÚSQUEDA COMPLETADA: ${visibleCount} productos encontrados`);
        
        return visibleCount;
    }
    
    // Verificar coincidencias de palabras clave
    function checkKeywordMatch(searchTerm, productName, productDesc) {
        const keywords = {
            'manga': ['vol', 'volumen', 'attack', 'demon', 'hero', 'jujutsu', 'piece', 'chainsaw', 'tokyo', 'death', 'spirited', 'mob', 'fullmetal', 'hunter'],
            'comics': ['#', 'spider', 'batman', 'x-men', 'wonder', 'comic', 'deadpool', 'flash', 'avengers', 'superman', 'green'],
            'music': ['album', 'bts', 'blackpink', 'twice', 'newjeans', 'japanese', 'edición', 'itzy', 'stray', 'g-idle', 'sserafim', 'ive', 'aespa'],
            'japanese': ['japonés', 'japan', 'jp', 'edición japonesa', 'ver'],
            'action': ['attack', 'demon', 'hero', 'jujutsu', 'chainsaw'],
            'superhero': ['spider', 'batman', 'x-men', 'wonder', 'hero', 'deadpool', 'flash', 'avengers', 'superman'],
            'kpop': ['bts', 'blackpink', 'twice', 'newjeans', 'korean', 'itzy', 'stray', 'g-idle', 'sserafim', 'ive', 'aespa']
        };

        for (const [category, terms] of Object.entries(keywords)) {
            if (searchTerm.includes(category)) {
                return terms.some(term => 
                    productName.includes(term) || productDesc.includes(term)
                );
            }
        }

        return false;
    }
    
    // Mostrar todos los productos
    function forceShowAllProducts() {
        console.log('🔍 MOSTRANDO TODOS LOS PRODUCTOS...');
        
        const allProducts = document.querySelectorAll('.product-card');
        
        allProducts.forEach((product, index) => {
            // FORZAR MOSTRAR
            product.style.setProperty('display', 'block', 'important');
            product.style.setProperty('visibility', 'visible', 'important');
            product.style.setProperty('opacity', '1', 'important');
            product.classList.remove('hidden');
            
            // Animación
            product.style.animation = `fadeInUp 0.6s ease ${index * 0.05}s forwards`;
        });
        
        // Resetear título
        const productsTitle = document.querySelector('.products-section h2');
        if (productsTitle) {
            productsTitle.textContent = 'Nuestros Productos :¨ ·.· ¨: `· . ꔫ';
        }
        
        // Activar tab "Todos"
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const allTab = document.querySelector('[data-category="all"]');
        if (allTab) {
            allTab.classList.add('active');
        }
        
        // Actualizar contador
        updateProductCount(allProducts.length, allProducts.length);
        
        console.log(`✅ TODOS LOS PRODUCTOS MOSTRADOS: ${allProducts.length}`);
        
        if (window.showMessage) {
            window.showMessage('✅ Mostrando todos los productos', 'success');
        }
    }
    
    // Actualizar resultados de búsqueda
    function updateSearchResults(query, count, total) {
        // Actualizar título de la sección
        const productsTitle = document.querySelector('.products-section h2');
        if (productsTitle) {
            if (count > 0) {
                productsTitle.textContent = `🔍 Resultados para "${query}" (◕‿◕)`;
            } else {
                productsTitle.textContent = `😿 Sin resultados para "${query}"`;
            }
        }
        
        // Actualizar contador
        updateProductCount(count, total);
        
        // Limpiar tabs activos durante búsqueda
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Mostrar mensaje de resultado
        setTimeout(() => {
            if (count > 0) {
                if (window.showMessage) {
                    window.showMessage(`✅ Se encontraron ${count} productos para "${query}"`, 'success');
                }
            } else {
                if (window.showMessage) {
                    window.showMessage(`😿 No se encontraron productos para "${query}"`, 'error');
                }
            }
        }, 500);
    }
    
    // Actualizar contador de productos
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
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
    
    // Configurar event listeners del buscador
    function setupSearchListeners() {
        const searchInput = document.getElementById('header-search-input');
        const searchButton = document.querySelector('.search-btn-header');
        
        if (!searchInput || !searchButton) {
            console.error('❌ Elementos del buscador no encontrados');
            return;
        }
        
        console.log('🔍 Configurando listeners del buscador...');
        
        // Limpiar listeners existentes clonando elementos
        const newSearchInput = searchInput.cloneNode(true);
        const newSearchButton = searchButton.cloneNode(true);
        
        searchInput.parentNode.replaceChild(newSearchInput, searchInput);
        searchButton.parentNode.replaceChild(newSearchButton, searchButton);
        
        // Agregar nuevos listeners
        newSearchButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('🖱️ CLICK en botón de búsqueda');
            forcePerformSearch();
        });
        
        newSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                console.log('⌨️ ENTER en input de búsqueda');
                forcePerformSearch();
            }
        });
        
        // Efectos visuales
        newSearchInput.addEventListener('focus', function() {
            this.parentElement.style.transform = 'translateY(-1px)';
            this.parentElement.style.boxShadow = '0 4px 12px rgba(255, 182, 193, 0.3)';
        });
        
        newSearchInput.addEventListener('blur', function() {
            this.parentElement.style.transform = 'translateY(0)';
            this.parentElement.style.boxShadow = '';
        });
        
        console.log('✅ Listeners del buscador configurados');
    }
    
    // Función de limpiar búsqueda
    function forceClearSearch() {
        const searchInput = document.getElementById('header-search-input');
        if (searchInput) {
            searchInput.value = '';
            forceShowAllProducts();
        }
    }
    
    // Función de debug
    function debugSearch() {
        const allProducts = document.querySelectorAll('.product-card');
        const visibleProducts = document.querySelectorAll('.product-card:not([style*="display: none"])');
        const searchInput = document.getElementById('header-search-input');
        
        console.log('🔍 DEBUG DEL BUSCADOR:');
        console.log(`Total productos: ${allProducts.length}`);
        console.log(`Productos visibles: ${visibleProducts.length}`);
        console.log(`Valor de búsqueda: "${searchInput?.value || 'N/A'}"`);
        
        // Mostrar productos visibles
        visibleProducts.forEach((product, index) => {
            const name = product.querySelector('h3')?.textContent;
            const category = product.getAttribute('data-category');
            console.log(`${index + 1}. ${name} (${category})`);
        });
        
        return {
            totalProducts: allProducts.length,
            visibleProducts: visibleProducts.length,
            searchValue: searchInput?.value || ''
        };
    }
    
    // Función de inicialización
    function initSearchSystem() {
        console.log('🚀 INICIALIZANDO SISTEMA DE BÚSQUEDA...');
        
        // Configurar listeners
        setupSearchListeners();
        
        // Sobrescribir funciones globales
        window.performSearch = forcePerformSearch;
        window.clearSearch = forceClearSearch;
        window.debugSearch = debugSearch;
        
        // Funciones adicionales para compatibilidad
        window.testSearch = function(query) {
            const searchInput = document.getElementById('header-search-input');
            if (searchInput) {
                searchInput.value = query;
                forcePerformSearch();
            }
        };
        
        console.log('✅ SISTEMA DE BÚSQUEDA INICIALIZADO');
    }
    
    // Ejecutar inmediatamente si el DOM ya está listo
    if (document.readyState !== 'loading') {
        initSearchSystem();
    } else {
        document.addEventListener('DOMContentLoaded', initSearchSystem);
    }
    
    // También ejecutar después de delays para sobrescribir otros sistemas
    setTimeout(initSearchSystem, 100);
    setTimeout(initSearchSystem, 500);
    setTimeout(initSearchSystem, 1000);
    
    console.log('✅ ARREGLO FINAL DEL BUSCADOR CARGADO');
    
})();