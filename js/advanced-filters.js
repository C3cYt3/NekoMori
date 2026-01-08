// Advanced Filters System for NekoMori! ૮₍ ´• ˕ •` ₎ა
console.log('🔍 Advanced Filters System Loading...');

class AdvancedFilters {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.activeFilters = {
            categories: [],
            priceRange: { min: 0, max: 1000 },
            rating: 0,
            authors: [],
            inStock: null,
            featured: null
        };
        this.sortBy = 'name';
        this.sortOrder = 'asc';
        this.viewMode = 'grid'; // grid or list
        
        this.init();
    }

    async init() {
        console.log('🚀 Inicializando sistema de filtros avanzados...');
        
        // Esperar a que Firebase esté listo
        if (window.firebaseProducts && window.firebaseProducts.isReady) {
            await this.loadProducts();
        } else {
            // Usar productos del HTML como fallback
            this.extractProductsFromHTML();
        }
        
        this.createFilterSidebar();
        this.createSortingControls();
        this.createViewModeToggle();
        this.bindEvents();
        
        console.log('✅ Sistema de filtros avanzados listo');
    }

    async loadProducts() {
        try {
            this.products = await window.firebaseProducts.getAllProducts();
            this.filteredProducts = [...this.products];
            console.log(`📦 ${this.products.length} productos cargados desde Firebase`);
        } catch (error) {
            console.error('❌ Error cargando productos:', error);
            this.extractProductsFromHTML();
        }
    }

    extractProductsFromHTML() {
        const productCards = document.querySelectorAll('.product-card');
        this.products = [];
        
        productCards.forEach((card, index) => {
            const name = card.querySelector('h3')?.textContent || '';
            const price = parseFloat(card.querySelector('.product-price')?.textContent.replace('$', '') || '0');
            const description = card.querySelector('p')?.textContent || '';
            const image = card.querySelector('.product-image')?.textContent || '';
            
            // Determinar categoría basada en el contenido (mejorado)
            let category = 'otros';
            const nameLC = name.toLowerCase();
            const descLC = description.toLowerCase();
            
            // Detectar manga
            if (nameLC.includes('vol') || descLC.includes('manga') ||
                nameLC.includes('attack on titan') || nameLC.includes('demon slayer') ||
                nameLC.includes('my hero academia') || nameLC.includes('jujutsu kaisen') ||
                nameLC.includes('one piece') || nameLC.includes('chainsaw man')) {
                category = 'manga';
            }
            // Detectar comics
            else if (nameLC.includes('#') || descLC.includes('comic') ||
                     nameLC.includes('spider-man') || nameLC.includes('batman') ||
                     nameLC.includes('x-men') || nameLC.includes('wonder woman')) {
                category = 'comics';
            }
            // Detectar música
            else if (descLC.includes('album') || descLC.includes('música') ||
                     descLC.includes('edición japonesa') || descLC.includes('japanese') ||
                     nameLC.includes('bts') || nameLC.includes('blackpink') ||
                     nameLC.includes('twice') || nameLC.includes('newjeans')) {
                category = 'music';
            }

            const featured = Math.random() > 0.7;
            const inStock = Math.random() > 0.1; // 90% en stock

            // Agregar atributos al elemento HTML
            card.setAttribute('data-category', category);
            if (featured) card.classList.add('featured');
            if (!inStock) card.classList.add('out-of-stock');

            this.products.push({
                id: `html-${index}`,
                name,
                price,
                description,
                image,
                category,
                rating: Math.random() * 2 + 3, // Rating entre 3-5
                reviewCount: Math.floor(Math.random() * 500) + 10,
                inStock,
                featured,
                author: this.extractAuthor(name, description),
                element: card
            });
        });
        
        this.filteredProducts = [...this.products];
        console.log(`📦 ${this.products.length} productos extraídos del HTML`);
    }

    extractAuthor(name, description) {
        // Extraer autor de nombres conocidos
        const authors = {
            'attack on titan': 'Hajime Isayama',
            'demon slayer': 'Koyoharu Gotouge',
            'my hero academia': 'Kohei Horikoshi',
            'jujutsu kaisen': 'Gege Akutami',
            'one piece': 'Eiichiro Oda',
            'chainsaw man': 'Tatsuki Fujimoto',
            'spider-man': 'Marvel Comics',
            'batman': 'DC Comics',
            'x-men': 'Marvel Comics',
            'wonder woman': 'DC Comics',
            'bts': 'BTS',
            'blackpink': 'BLACKPINK',
            'twice': 'TWICE',
            'newjeans': 'NewJeans'
        };

        const nameKey = name.toLowerCase();
        for (const [key, author] of Object.entries(authors)) {
            if (nameKey.includes(key)) {
                return author;
            }
        }
        return 'Autor Desconocido';
    }

    createFilterSidebar() {
        const existingSidebar = document.getElementById('filters-sidebar');
        if (existingSidebar) {
            existingSidebar.remove();
        }

        const sidebar = document.createElement('div');
        sidebar.id = 'filters-sidebar';
        sidebar.className = 'filters-sidebar';
        
        sidebar.innerHTML = `
            <div class="filters-header">
                <h3>🔍 Filtros</h3>
                <button class="clear-filters-btn" onclick="advancedFilters.clearAllFilters()">
                    <i class="fas fa-times"></i> Limpiar
                </button>
            </div>

            <!-- Categorías -->
            <div class="filter-section">
                <h4 class="filter-title">
                    <i class="fas fa-chevron-down"></i> Categorías
                </h4>
                <div class="filter-content" id="category-filters">
                    ${this.createCategoryFilters()}
                </div>
            </div>

            <!-- Rango de Precios -->
            <div class="filter-section">
                <h4 class="filter-title">
                    <i class="fas fa-chevron-down"></i> Precio
                </h4>
                <div class="filter-content">
                    <div class="price-range">
                        <div class="price-inputs">
                            <input type="number" id="min-price" placeholder="Min" value="0">
                            <span>-</span>
                            <input type="number" id="max-price" placeholder="Max" value="1000">
                        </div>
                        <div class="price-slider">
                            <input type="range" id="price-range-min" min="0" max="1000" value="0">
                            <input type="range" id="price-range-max" min="0" max="1000" value="1000">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Calificación -->
            <div class="filter-section">
                <h4 class="filter-title">
                    <i class="fas fa-chevron-down"></i> Calificación
                </h4>
                <div class="filter-content">
                    <div class="rating-filters">
                        ${this.createRatingFilters()}
                    </div>
                </div>
            </div>

            <!-- Autores -->
            <div class="filter-section">
                <h4 class="filter-title">
                    <i class="fas fa-chevron-down"></i> Autores
                </h4>
                <div class="filter-content" id="author-filters">
                    ${this.createAuthorFilters()}
                </div>
            </div>

            <!-- Disponibilidad -->
            <div class="filter-section">
                <h4 class="filter-title">
                    <i class="fas fa-chevron-down"></i> Disponibilidad
                </h4>
                <div class="filter-content">
                    <label class="filter-checkbox">
                        <input type="checkbox" id="in-stock-filter">
                        <span class="checkmark"></span>
                        Solo en stock
                    </label>
                    <label class="filter-checkbox">
                        <input type="checkbox" id="featured-filter">
                        <span class="checkmark"></span>
                        Productos destacados
                    </label>
                </div>
            </div>

            <!-- Resultados -->
            <div class="filter-results">
                <div class="results-count">
                    <span id="results-count">${this.filteredProducts.length}</span> productos
                </div>
            </div>
        `;

        // Insertar sidebar antes de la sección de productos
        const productsSection = document.getElementById('products');
        if (productsSection) {
            productsSection.insertBefore(sidebar, productsSection.firstChild);
        }
    }

    createCategoryFilters() {
        const categories = this.getCategoryCounts();
        return Object.entries(categories).map(([category, count]) => {
            const categoryNames = {
                'manga': '📚 Manga',
                'comics': '🦸 Comics',
                'music': '🎵 Música',
                'otros': '📦 Otros'
            };
            
            return `
                <label class="filter-checkbox">
                    <input type="checkbox" value="${category}" class="category-filter">
                    <span class="checkmark"></span>
                    ${categoryNames[category] || category} (${count})
                </label>
            `;
        }).join('');
    }

    createRatingFilters() {
        return [5, 4, 3, 2, 1].map(rating => `
            <label class="filter-radio">
                <input type="radio" name="rating-filter" value="${rating}">
                <span class="radio-mark"></span>
                <div class="stars">
                    ${this.generateStars(rating)} y más
                </div>
            </label>
        `).join('');
    }

    createAuthorFilters() {
        const authors = this.getAuthorCounts();
        return Object.entries(authors).slice(0, 10).map(([author, count]) => `
            <label class="filter-checkbox">
                <input type="checkbox" value="${author}" class="author-filter">
                <span class="checkmark"></span>
                ${author} (${count})
            </label>
        `).join('');
    }

    getCategoryCounts() {
        const counts = {};
        this.products.forEach(product => {
            counts[product.category] = (counts[product.category] || 0) + 1;
        });
        return counts;
    }

    getAuthorCounts() {
        const counts = {};
        this.products.forEach(product => {
            if (product.author) {
                counts[product.author] = (counts[product.author] || 0) + 1;
            }
        });
        return counts;
    }

    generateStars(rating) {
        return Array.from({length: 5}, (_, i) => 
            i < rating ? '★' : '☆'
        ).join('');
    }

    createSortingControls() {
        // Los controles ya están en el HTML, solo necesitamos actualizarlos
        this.updateResultsCount();
        console.log('🎛️ Controles de ordenamiento inicializados');
    }

    createViewModeToggle() {
        // Ya incluido en createSortingControls
    }

    bindEvents() {
        // Event listeners para filtros
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('category-filter')) {
                this.updateCategoryFilters();
            } else if (e.target.name === 'rating-filter') {
                this.updateRatingFilter();
            } else if (e.target.classList.contains('author-filter')) {
                this.updateAuthorFilters();
            } else if (e.target.id === 'in-stock-filter') {
                this.updateStockFilter();
            } else if (e.target.id === 'featured-filter') {
                this.updateFeaturedFilter();
            } else if (e.target.id === 'sort-select') {
                this.updateSorting();
            }
        });

        // Event listeners para rango de precios
        document.addEventListener('input', (e) => {
            if (e.target.id === 'min-price' || e.target.id === 'max-price' ||
                e.target.id === 'price-range-min' || e.target.id === 'price-range-max') {
                this.updatePriceFilter();
            }
        });

        // Event listeners para vista
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-btn') || e.target.parentElement.classList.contains('view-btn')) {
                const btn = e.target.classList.contains('view-btn') ? e.target : e.target.parentElement;
                this.changeViewMode(btn.dataset.view);
            }
        });

        // Toggle de secciones de filtros
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('filter-title')) {
                this.toggleFilterSection(e.target);
            }
        });
    }

    updateCategoryFilters() {
        const checkedCategories = Array.from(document.querySelectorAll('.category-filter:checked'))
            .map(cb => cb.value);
        this.activeFilters.categories = checkedCategories;
        this.applyFilters();
        
        // Actualizar tabs principales si solo hay una categoría seleccionada
        if (checkedCategories.length === 1) {
            window.updateActiveTab(checkedCategories[0]);
        } else if (checkedCategories.length === 0) {
            window.updateActiveTab('all');
        }
    }

    updateRatingFilter() {
        const selectedRating = document.querySelector('input[name="rating-filter"]:checked');
        this.activeFilters.rating = selectedRating ? parseInt(selectedRating.value) : 0;
        this.applyFilters();
    }

    updateAuthorFilters() {
        const checkedAuthors = Array.from(document.querySelectorAll('.author-filter:checked'))
            .map(cb => cb.value);
        this.activeFilters.authors = checkedAuthors;
        this.applyFilters();
    }

    updatePriceFilter() {
        const minPrice = parseInt(document.getElementById('min-price').value) || 0;
        const maxPrice = parseInt(document.getElementById('max-price').value) || 1000;
        
        this.activeFilters.priceRange = { min: minPrice, max: maxPrice };
        
        // Sincronizar sliders
        document.getElementById('price-range-min').value = minPrice;
        document.getElementById('price-range-max').value = maxPrice;
        
        this.applyFilters();
    }

    updateStockFilter() {
        const inStockOnly = document.getElementById('in-stock-filter').checked;
        this.activeFilters.inStock = inStockOnly ? true : null;
        this.applyFilters();
    }

    updateFeaturedFilter() {
        const featuredOnly = document.getElementById('featured-filter').checked;
        this.activeFilters.featured = featuredOnly ? true : null;
        this.applyFilters();
    }

    updateSorting() {
        const sortValue = document.getElementById('sort-select').value;
        const [field, order] = sortValue.split('-');
        this.sortBy = field;
        this.sortOrder = order;
        this.applySorting();
    }

    applyFilters() {
        this.filteredProducts = this.products.filter(product => {
            // Filtro por categoría
            if (this.activeFilters.categories.length > 0 && 
                !this.activeFilters.categories.includes(product.category)) {
                return false;
            }

            // Filtro por precio
            if (product.price < this.activeFilters.priceRange.min || 
                product.price > this.activeFilters.priceRange.max) {
                return false;
            }

            // Filtro por calificación
            if (this.activeFilters.rating > 0 && product.rating < this.activeFilters.rating) {
                return false;
            }

            // Filtro por autor
            if (this.activeFilters.authors.length > 0 && 
                !this.activeFilters.authors.includes(product.author)) {
                return false;
            }

            // Filtro por stock
            if (this.activeFilters.inStock !== null && !product.inStock) {
                return false;
            }

            // Filtro por destacados
            if (this.activeFilters.featured !== null && !product.featured) {
                return false;
            }

            return true;
        });

        this.applySorting();
        this.updateResultsCount();
        this.renderFilteredProducts();
    }

    applySorting() {
        // Calificaciones fijas para productos
        const productRatings = {
            'attack on titan': 4.9,
            'demon slayer': 4.8,
            'my hero academia': 4.6,
            'jujutsu kaisen': 4.8,
            'one piece': 4.9,
            'chainsaw man': 4.7,
            'spider-man': 4.5,
            'batman': 4.6,
            'x-men': 4.4,
            'wonder woman': 4.6,
            'bts': 5.0,
            'blackpink': 4.9,
            'twice': 4.7,
            'newjeans': 4.8
        };

        this.filteredProducts.sort((a, b) => {
            let aValue, bValue;

            if (this.sortBy === 'name') {
                aValue = a.name.toLowerCase();
                bValue = b.name.toLowerCase();
            } else if (this.sortBy === 'price') {
                aValue = a.price;
                bValue = b.price;
            } else if (this.sortBy === 'rating') {
                // Usar calificaciones fijas basadas en el nombre
                const aName = a.name.toLowerCase();
                const bName = b.name.toLowerCase();
                
                aValue = 4.0; // Default
                bValue = 4.0; // Default
                
                for (const [key, rating] of Object.entries(productRatings)) {
                    if (aName.includes(key)) aValue = rating;
                    if (bName.includes(key)) bValue = rating;
                }
            } else {
                aValue = a[this.sortBy];
                bValue = b[this.sortBy];
                
                if (typeof aValue === 'string') {
                    aValue = aValue.toLowerCase();
                    bValue = bValue.toLowerCase();
                }
            }

            if (this.sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
        
        console.log(`🔄 Productos ordenados por ${this.sortBy} (${this.sortOrder})`);
    }

    renderFilteredProducts() {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;

        // Ocultar todos los productos primero
        const allCards = document.querySelectorAll('.product-card');
        allCards.forEach(card => {
            card.style.display = 'none';
            card.style.animation = 'none';
        });

        // Mostrar productos filtrados en el orden correcto
        this.filteredProducts.forEach((product, index) => {
            if (product.element) {
                product.element.style.display = 'block';
                product.element.style.animationDelay = `${index * 0.1}s`;
                product.element.style.animation = 'fadeInUp 0.6s ease forwards';
                
                // Agregar atributo de categoría para estilos
                product.element.setAttribute('data-category', product.category);
                
                // Agregar clases de estado
                if (product.featured) {
                    product.element.classList.add('featured');
                }
                if (!product.inStock) {
                    product.element.classList.add('out-of-stock');
                }
                
                // Re-insertar en el orden correcto
                productsGrid.appendChild(product.element);
            }
        });

        console.log(`🔍 Mostrando ${this.filteredProducts.length} productos filtrados y ordenados`);
    }

    updateResultsCount() {
        const showingElement = document.getElementById('showing-count');
        const totalElement = document.getElementById('total-count');
        
        if (showingElement) showingElement.textContent = this.filteredProducts.length;
        if (totalElement) totalElement.textContent = this.products.length;
        
        // También actualizar en el sidebar si existe
        const sidebarCount = document.getElementById('results-count');
        if (sidebarCount) sidebarCount.textContent = this.filteredProducts.length;
    }

    changeViewMode(mode) {
        this.viewMode = mode;
        
        // Actualizar botones activos
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const targetBtn = document.querySelector(`[data-view="${mode}"]`);
        if (targetBtn) {
            targetBtn.classList.add('active');
        }

        // Cambiar clase del grid
        const productsGrid = document.getElementById('products-grid');
        if (productsGrid) {
            productsGrid.className = `products-grid ${mode}-view`;
        }
        
        console.log(`👁️ Vista cambiada a: ${mode}`);
    }

    toggleFilterSection(titleElement) {
        const content = titleElement.nextElementSibling;
        const icon = titleElement.querySelector('i');
        
        if (content.style.display === 'none') {
            content.style.display = 'block';
            icon.className = 'fas fa-chevron-down';
        } else {
            content.style.display = 'none';
            icon.className = 'fas fa-chevron-right';
        }
    }

    clearAllFilters() {
        // Limpiar checkboxes
        document.querySelectorAll('.category-filter, .author-filter').forEach(cb => {
            cb.checked = false;
        });

        // Limpiar radio buttons
        document.querySelectorAll('input[name="rating-filter"]').forEach(rb => {
            rb.checked = false;
        });

        // Limpiar otros filtros
        const inStockFilter = document.getElementById('in-stock-filter');
        const featuredFilter = document.getElementById('featured-filter');
        if (inStockFilter) inStockFilter.checked = false;
        if (featuredFilter) featuredFilter.checked = false;

        // Resetear rango de precios
        const minPrice = document.getElementById('min-price');
        const maxPrice = document.getElementById('max-price');
        const priceRangeMin = document.getElementById('price-range-min');
        const priceRangeMax = document.getElementById('price-range-max');
        
        if (minPrice) minPrice.value = 0;
        if (maxPrice) maxPrice.value = 1000;
        if (priceRangeMin) priceRangeMin.value = 0;
        if (priceRangeMax) priceRangeMax.value = 1000;

        // Resetear filtros activos
        this.activeFilters = {
            categories: [],
            priceRange: { min: 0, max: 1000 },
            rating: 0,
            authors: [],
            inStock: null,
            featured: null
        };

        this.applyFilters();
        
        // Actualizar tab principal a "Todos"
        window.updateActiveTab('all');
        
        if (window.showMessage) {
            window.showMessage('Filtros limpiados ૮₍ ´• ˕ •` ₎ა', 'success');
        }
    }

    // Función para sincronizar con filtros principales
    syncWithMainCategories(category) {
        // Limpiar filtros actuales
        this.activeFilters.categories = [];
        
        // Aplicar categoría si no es "all"
        if (category !== 'all') {
            this.activeFilters.categories = [category];
            
            // Marcar checkbox correspondiente
            const categoryCheckbox = document.querySelector(`.category-filter[value="${category}"]`);
            if (categoryCheckbox) {
                categoryCheckbox.checked = true;
            }
        }
        
        // Aplicar filtros
        this.applyFilters();
    }
}

// Crear instancia global
let advancedFilters;

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        advancedFilters = new AdvancedFilters();
        window.advancedFilters = advancedFilters;
        
        // Conectar funciones globales con el sistema de filtros
        window.changeViewMode = function(mode) {
            if (advancedFilters) {
                advancedFilters.changeViewMode(mode);
            }
        };
        
        console.log('🔍 Sistema de filtros avanzados conectado globalmente');
    }, 1000);
});

console.log('🔍 Advanced Filters System loaded ૮₍ ´• ˕ •` ₎ა');