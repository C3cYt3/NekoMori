// Search Fix for NekoMori! - Solución definitiva del buscador
console.log('🔍 Cargando solución del buscador...');

class SearchFix {
    constructor() {
        this.searchInput = null;
        this.searchButton = null;
        this.initialized = false;
        this.lastQuery = '';
        this.init();
    }

    init() {
        // Esperar a que el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        console.log('🔍 Configurando sistema de búsqueda...');
        
        // Buscar elementos del buscador
        this.searchInput = document.getElementById('header-search-input');
        this.searchButton = document.querySelector('.search-btn-header');
        
        if (!this.searchInput || !this.searchButton) {
            console.error('❌ No se encontraron elementos del buscador');
            setTimeout(() => this.setup(), 500); // Reintentar
            return;
        }

        // Limpiar event listeners existentes
        this.clearExistingListeners();
        
        // Configurar nuevos event listeners
        this.setupEventListeners();
        
        this.initialized = true;
        console.log('✅ Sistema de búsqueda configurado correctamente');
        
        // Mostrar mensaje de confirmación
        setTimeout(() => {
            if (window.showMessage) {
                window.showMessage('🔍 Buscador listo para usar', 'success');
            }
        }, 1000);
    }

    clearExistingListeners() {
        // Clonar elementos para eliminar todos los event listeners
        const newSearchInput = this.searchInput.cloneNode(true);
        const newSearchButton = this.searchButton.cloneNode(true);
        
        this.searchInput.parentNode.replaceChild(newSearchInput, this.searchInput);
        this.searchButton.parentNode.replaceChild(newSearchButton, this.searchButton);
        
        this.searchInput = newSearchInput;
        this.searchButton = newSearchButton;
        
        console.log('🧹 Event listeners anteriores eliminados');
    }

    setupEventListeners() {
        // Click en botón de búsqueda
        this.searchButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.performSearch();
        });

        // Enter en input de búsqueda
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                this.performSearch();
            }
        });

        // Efectos visuales
        this.searchInput.addEventListener('focus', () => {
            this.searchInput.parentElement.style.transform = 'translateY(-1px)';
            this.searchInput.parentElement.style.boxShadow = '0 4px 12px rgba(255, 182, 193, 0.3)';
        });

        this.searchInput.addEventListener('blur', () => {
            this.searchInput.parentElement.style.transform = 'translateY(0)';
            this.searchInput.parentElement.style.boxShadow = '';
        });

        console.log('✅ Event listeners configurados');
    }

    performSearch() {
        if (!this.initialized) {
            console.error('❌ Sistema de búsqueda no inicializado');
            return;
        }

        const query = this.searchInput.value.trim();
        console.log(`🔍 Realizando búsqueda: "${query}"`);

        // Si no hay query, mostrar todos los productos
        if (!query) {
            this.showAllProducts();
            return;
        }

        // Evitar búsquedas duplicadas
        if (query === this.lastQuery) {
            console.log('🔍 Misma búsqueda, omitiendo...');
            return;
        }

        this.lastQuery = query;

        // Realizar la búsqueda
        this.executeSearch(query);
        
        // Scroll a productos
        this.scrollToProducts();
        
        // Mostrar feedback
        if (window.showMessage) {
            window.showMessage(`🔍 Buscando "${query}"...`, 'info');
        }
    }

    executeSearch(query) {
        const searchTerm = query.toLowerCase();
        const allProducts = document.querySelectorAll('.product-card');
        let visibleCount = 0;

        console.log(`🔍 Buscando en ${allProducts.length} productos...`);

        // Limpiar tabs activos
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Filtrar productos
        allProducts.forEach((product, index) => {
            const productName = product.querySelector('h3')?.textContent.toLowerCase() || '';
            const productDesc = product.querySelector('p')?.textContent.toLowerCase() || '';
            const productCategory = product.getAttribute('data-category') || '';
            
            // Verificar coincidencias
            const matchesName = productName.includes(searchTerm);
            const matchesDescription = productDesc.includes(searchTerm);
            const matchesCategory = productCategory.includes(searchTerm);
            const matchesKeywords = this.checkKeywordMatch(searchTerm, productName, productDesc);
            
            if (matchesName || matchesDescription || matchesCategory || matchesKeywords) {
                this.showProduct(product, visibleCount);
                visibleCount++;
                console.log(`✅ Encontrado: ${productName}`);
            } else {
                this.hideProduct(product);
            }
        });

        // Actualizar UI
        this.updateSearchResults(query, visibleCount);
    }

    checkKeywordMatch(searchTerm, productName, productDesc) {
        const keywords = {
            'manga': ['vol', 'volumen', 'attack', 'demon', 'hero', 'jujutsu', 'piece', 'chainsaw'],
            'comics': ['#', 'spider', 'batman', 'x-men', 'wonder', 'comic'],
            'music': ['album', 'bts', 'blackpink', 'twice', 'newjeans', 'japanese', 'edición'],
            'japanese': ['japonés', 'japan', 'jp', 'edición japonesa'],
            'action': ['attack', 'demon', 'hero', 'jujutsu', 'chainsaw'],
            'superhero': ['spider', 'batman', 'x-men', 'wonder', 'hero'],
            'kpop': ['bts', 'blackpink', 'twice', 'newjeans', 'korean']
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

    showProduct(product, index) {
        product.style.display = 'block';
        product.style.animation = `fadeInUp 0.6s ease ${index * 0.1}s forwards`;
        product.classList.remove('hidden');
        
        // Asegurar visibilidad del texto
        const elements = product.querySelectorAll('h3, p, .product-price');
        elements.forEach(el => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        });
    }

    hideProduct(product) {
        product.style.display = 'none';
        product.classList.add('hidden');
    }

    updateSearchResults(query, count) {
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
        const showingElement = document.getElementById('showing-count');
        if (showingElement) {
            showingElement.textContent = count;
        }

        // Mostrar mensaje de resultado
        setTimeout(() => {
            if (count > 0) {
                if (window.showMessage) {
                    window.showMessage(`✅ Se encontraron ${count} productos`, 'success');
                }
            } else {
                if (window.showMessage) {
                    window.showMessage(`😿 No se encontraron productos para "${query}"`, 'error');
                }
            }
        }, 500);

        console.log(`🔍 Búsqueda completada: ${count} productos encontrados`);
    }

    showAllProducts() {
        console.log('🔍 Mostrando todos los productos');
        
        const allProducts = document.querySelectorAll('.product-card');
        allProducts.forEach((product, index) => {
            this.showProduct(product, index);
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
        const showingElement = document.getElementById('showing-count');
        if (showingElement) {
            showingElement.textContent = allProducts.length;
        }

        this.lastQuery = '';
        
        if (window.showMessage) {
            window.showMessage('✅ Mostrando todos los productos', 'success');
        }
    }

    scrollToProducts() {
        const productsSection = document.getElementById('products');
        if (productsSection) {
            productsSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    clearSearch() {
        if (this.searchInput) {
            this.searchInput.value = '';
            this.showAllProducts();
        }
    }

    // Función de debug
    debug() {
        console.log('🔍 Debug del sistema de búsqueda:');
        console.log('Inicializado:', this.initialized);
        console.log('Input encontrado:', !!this.searchInput);
        console.log('Botón encontrado:', !!this.searchButton);
        console.log('Última búsqueda:', this.lastQuery);
        
        const productCards = document.querySelectorAll('.product-card');
        const visibleCards = document.querySelectorAll('.product-card:not([style*="display: none"])');
        
        console.log('Total productos:', productCards.length);
        console.log('Productos visibles:', visibleCards.length);
        
        return {
            initialized: this.initialized,
            totalProducts: productCards.length,
            visibleProducts: visibleCards.length,
            lastQuery: this.lastQuery
        };
    }
}

// Crear instancia global
const searchFix = new SearchFix();

// Funciones globales para compatibilidad
window.performSearch = function() {
    searchFix.performSearch();
};

window.clearSearch = function() {
    searchFix.clearSearch();
};

window.debugSearch = function() {
    return searchFix.debug();
};

// Función para probar el buscador
window.testSearch = function(query) {
    if (searchFix.searchInput) {
        searchFix.searchInput.value = query || 'manga';
        searchFix.performSearch();
    }
};

console.log('✅ Search Fix cargado correctamente');
console.log('💡 Usa testSearch("manga") para probar el buscador');