// Category Filter Fix for NekoMori! - Solución del filtrado por categorías
console.log('🏷️ Cargando corrección de filtros por categoría...');

class CategoryFilterFix {
    constructor() {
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
        console.log('🏷️ Configurando filtros por categoría...');
        
        // Configurar event listeners para los tabs
        this.setupCategoryTabs();
        
        // Sobrescribir función global
        window.filterByCategory = (category) => this.filterByCategory(category);
        
        console.log('✅ Filtros por categoría configurados');
    }

    setupCategoryTabs() {
        const categoryTabs = document.querySelectorAll('.tab-btn[data-category]');
        
        categoryTabs.forEach(tab => {
            // Limpiar event listeners existentes
            const newTab = tab.cloneNode(true);
            tab.parentNode.replaceChild(newTab, tab);
            
            // Agregar nuevo event listener
            newTab.addEventListener('click', (e) => {
                e.preventDefault();
                const category = newTab.getAttribute('data-category');
                this.filterByCategory(category);
            });
        });
    }

    filterByCategory(category) {
        console.log(`🏷️ Filtrando por categoría: ${category}`);
        
        // Scroll a productos
        this.scrollToProducts();
        
        // Actualizar tabs activos
        this.updateActiveTab(category);
        
        // Aplicar filtro
        this.applyProductFilter(category);
        
        // Mostrar mensaje
        const categoryNames = {
            'all': 'todos los productos',
            'manga': 'manga',
            'comics': 'comics', 
            'music': 'música'
        };
        
        if (window.showMessage) {
            window.showMessage(`Mostrando ${categoryNames[category]} ૮₍ ´• ˕ •` ₎ა`, 'success');
        }
    }
    updateActiveTab(category) {
        // Remover active de todos los tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Agregar active al tab seleccionado
        const activeTab = document.querySelector(`[data-category="${category}"]`);
        if (activeTab && activeTab.classList.contains('tab-btn')) {
            activeTab.classList.add('active');
        }
    }

    applyProductFilter(category) {
        const allProducts = document.querySelectorAll('.product-card');
        let visibleCount = 0;
        
        console.log(`🔍 Filtrando ${allProducts.length} productos por categoría: ${category}`);
        
        allProducts.forEach((product, index) => {
            const productCategory = product.getAttribute('data-category');
            let shouldShow = false;
            
            if (category === 'all') {
                shouldShow = true;
            } else {
                // Usar el atributo data-category directamente
                shouldShow = productCategory === category;
            }
            
            if (shouldShow) {
                product.style.display = 'block';
                product.style.animation = `fadeInUp 0.6s ease ${visibleCount * 0.1}s forwards`;
                product.classList.remove('hidden');
                visibleCount++;
                console.log(`✅ Mostrando: ${product.querySelector('h3')?.textContent}`);
            } else {
                product.style.display = 'none';
                product.classList.add('hidden');
            }
        });
        
        // Actualizar contador
        this.updateProductCount(visibleCount);
        
        console.log(`✅ Filtrado completado: ${visibleCount} productos visibles`);
    }

    updateProductCount(count) {
        const showingElement = document.getElementById('showing-count');
        if (showingElement) {
            showingElement.textContent = count;
        }
        
        const totalElement = document.getElementById('total-count');
        if (totalElement) {
            const totalProducts = document.querySelectorAll('.product-card').length;
            totalElement.textContent = totalProducts;
        }
    }

    scrollToProducts() {
        const productsSection = document.getElementById('products');
        if (productsSection) {
            productsSection.scrollIntoView({
                behavior: 'smooth'
            });
        }
    }

    // Función de debug
    debug() {
        const allProducts = document.querySelectorAll('.product-card');
        const visibleProducts = document.querySelectorAll('.product-card:not([style*="display: none"])');
        
        console.log('🏷️ Debug de filtros por categoría:');
        console.log('Total productos:', allProducts.length);
        console.log('Productos visibles:', visibleProducts.length);
        
        // Mostrar categorías de cada producto
        allProducts.forEach((product, index) => {
            const category = product.getAttribute('data-category');
            const name = product.querySelector('h3')?.textContent;
            const visible = product.style.display !== 'none';
            console.log(`${index + 1}. ${name} - Categoría: ${category} - Visible: ${visible}`);
        });
        
        return {
            totalProducts: allProducts.length,
            visibleProducts: visibleProducts.length
        };
    }
}

// Crear instancia global
const categoryFilterFix = new CategoryFilterFix();

// Funciones globales
window.debugCategoryFilter = function() {
    return categoryFilterFix.debug();
};

console.log('✅ Category Filter Fix cargado correctamente');
console.log('💡 Usa debugCategoryFilter() para ver información de debug');