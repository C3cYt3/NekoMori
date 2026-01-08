// Fix para modos de vista - NekoMori!
console.log('👁️ Cargando mejoras de modos de vista...');

class ViewModeFix {
    constructor() {
        this.currentView = 'grid';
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
        console.log('👁️ Configurando modos de vista...');
        
        // Configurar botones de vista
        this.setupViewButtons();
        
        // Aplicar vista por defecto
        this.applyViewMode('grid');
        
        // Sobrescribir función global
        window.changeViewMode = (mode) => this.changeViewMode(mode);
        
        console.log('✅ Modos de vista configurados');
    }

    setupViewButtons() {
        const viewButtons = document.querySelectorAll('.view-btn');
        
        viewButtons.forEach(btn => {
            const viewMode = btn.getAttribute('data-view');
            
            // Limpiar event listeners existentes
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            // Agregar nuevo event listener
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log(`👁️ Cambiando a vista: ${viewMode}`);
                this.changeViewMode(viewMode);
            });
        });
        
        console.log('✅ Botones de vista configurados');
    }

    changeViewMode(mode) {
        console.log(`👁️ CAMBIANDO VISTA A: ${mode}`);
        
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) {
            console.error('❌ No se encontró products-grid');
            return;
        }

        // Actualizar botones activos
        this.updateActiveViewButton(mode);
        
        // Aplicar modo de vista
        this.applyViewMode(mode);
        
        // Guardar vista actual
        this.currentView = mode;
        
        // Mostrar mensaje
        const viewNames = {
            'grid': 'cuadrícula',
            'list': 'lista'
        };
        
        if (window.showMessage) {
            window.showMessage(`👁️ Vista cambiada a ${viewNames[mode]} ૮₍ ´• ˕ •` ₎ა`, 'success');
        }
        
        console.log(`✅ Vista cambiada a: ${mode}`);
    }

    updateActiveViewButton(mode) {
        // Remover active de todos los botones
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Agregar active al botón seleccionado
        const activeBtn = document.querySelector(`[data-view="${mode}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            console.log(`👁️ Botón "${mode}" activado`);
        }
    }

    applyViewMode(mode) {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;

        // Remover clases de vista existentes
        productsGrid.classList.remove('grid-view', 'list-view');
        
        // Agregar nueva clase de vista
        productsGrid.classList.add(`${mode}-view`);
        
        // Aplicar estilos específicos según el modo
        if (mode === 'list') {
            this.applyListViewStyles();
        } else {
            this.applyGridViewStyles();
        }
        
        // Re-aplicar stickers si es necesario
        setTimeout(() => {
            this.adjustStickersForView(mode);
        }, 100);
    }

    applyListViewStyles() {
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            // Asegurar que la estructura sea correcta para vista de lista
            const productInfo = card.querySelector('.product-info');
            const productActions = card.querySelector('.product-actions');
            const productRating = card.querySelector('.product-rating');
            const productPrice = card.querySelector('.product-price');
            
            if (productInfo) {
                productInfo.style.flex = '1';
                productInfo.style.display = 'flex';
                productInfo.style.flexDirection = 'column';
                productInfo.style.justifyContent = 'center';
                productInfo.style.marginRight = '20px';
            }
            
            if (productActions) {
                productActions.style.marginLeft = '20px';
                productActions.style.flexShrink = '0';
                productActions.style.display = 'flex';
                productActions.style.flexDirection = 'row';
                productActions.style.gap = '10px';
                productActions.style.alignItems = 'center';
            }
            
            // Asegurar que la calificación y precio sean visibles
            if (productRating) {
                productRating.style.display = 'flex';
                productRating.style.alignItems = 'center';
                productRating.style.gap = '8px';
                productRating.style.margin = '5px 0';
            }
            
            if (productPrice) {
                productPrice.style.display = 'block';
                productPrice.style.fontSize = '20px';
                productPrice.style.fontWeight = 'bold';
                productPrice.style.color = '#ff69b4';
                productPrice.style.margin = '8px 0 0 0';
            }
            
            // Asegurar que los botones tengan los estilos correctos
            const favoriteBtn = card.querySelector('.favorite-btn');
            const addToCartBtn = card.querySelector('.add-to-cart');
            
            if (favoriteBtn) {
                favoriteBtn.style.display = 'flex';
                favoriteBtn.style.alignItems = 'center';
                favoriteBtn.style.justifyContent = 'center';
            }
            
            if (addToCartBtn) {
                addToCartBtn.style.display = 'flex';
                addToCartBtn.style.alignItems = 'center';
                addToCartBtn.style.gap = '8px';
            }
        });
        
        console.log('📋 Estilos de vista de lista aplicados con todos los elementos');
    }

    applyGridViewStyles() {
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            // Resetear estilos para vista de cuadrícula
            const productInfo = card.querySelector('.product-info');
            const productActions = card.querySelector('.product-actions');
            const productRating = card.querySelector('.product-rating');
            const productPrice = card.querySelector('.product-price');
            
            if (productInfo) {
                productInfo.style.flex = '1';
                productInfo.style.display = 'flex';
                productInfo.style.flexDirection = 'column';
                productInfo.style.marginRight = '';
            }
            
            if (productActions) {
                productActions.style.marginLeft = '';
                productActions.style.flexShrink = '';
                productActions.style.display = 'flex';
                productActions.style.flexDirection = 'row';
                productActions.style.gap = '10px';
                productActions.style.alignItems = 'center';
                productActions.style.marginTop = 'auto';
            }
            
            // Asegurar que la calificación y precio sean visibles
            if (productRating) {
                productRating.style.display = 'flex';
                productRating.style.alignItems = 'center';
                productRating.style.gap = '8px';
                productRating.style.margin = '10px 0';
            }
            
            if (productPrice) {
                productPrice.style.display = 'block';
                productPrice.style.fontSize = '22px';
                productPrice.style.fontWeight = 'bold';
                productPrice.style.color = '#ff69b4';
                productPrice.style.margin = '10px 0 15px 0';
            }
            
            // Asegurar que los botones tengan los estilos correctos
            const favoriteBtn = card.querySelector('.favorite-btn');
            const addToCartBtn = card.querySelector('.add-to-cart');
            
            if (favoriteBtn) {
                favoriteBtn.style.display = 'flex';
                favoriteBtn.style.alignItems = 'center';
                favoriteBtn.style.justifyContent = 'center';
            }
            
            if (addToCartBtn) {
                addToCartBtn.style.display = 'flex';
                addToCartBtn.style.alignItems = 'center';
                addToCartBtn.style.gap = '8px';
                addToCartBtn.style.flex = '1';
                addToCartBtn.style.justifyContent = 'center';
            }
        });
        
        console.log('🔲 Estilos de vista de cuadrícula aplicados con todos los elementos');
    }

    adjustStickersForView(mode) {
        const stickers = document.querySelectorAll('.product-sticker');
        
        stickers.forEach(sticker => {
            if (mode === 'list') {
                // Ajustar stickers para vista de lista
                sticker.style.fontSize = '2.5rem';
                sticker.style.padding = '15px 10px';
                sticker.style.minHeight = '80px';
                sticker.style.width = '100px';
            } else {
                // Ajustar stickers para vista de cuadrícula
                sticker.style.fontSize = '3.5rem';
                sticker.style.padding = '30px 15px';
                sticker.style.minHeight = '100px';
                sticker.style.width = '';
            }
        });
        
        console.log(`🎨 Stickers ajustados para vista: ${mode}`);
    }

    // Función de debug
    debug() {
        const productsGrid = document.getElementById('products-grid');
        const viewButtons = document.querySelectorAll('.view-btn');
        const activeButton = document.querySelector('.view-btn.active');
        
        console.log('👁️ DEBUG DE MODOS DE VISTA:');
        console.log('Vista actual:', this.currentView);
        console.log('Clases del grid:', productsGrid?.className);
        console.log('Botones de vista:', viewButtons.length);
        console.log('Botón activo:', activeButton?.getAttribute('data-view'));
        
        return {
            currentView: this.currentView,
            gridClasses: productsGrid?.className,
            viewButtons: viewButtons.length,
            activeButton: activeButton?.getAttribute('data-view')
        };
    }
}

// Crear instancia global
const viewModeFix = new ViewModeFix();

// Funciones globales
window.debugViewMode = function() {
    return viewModeFix.debug();
};

// Función para forzar vista específica
window.forceViewMode = function(mode) {
    viewModeFix.changeViewMode(mode);
};

console.log('✅ View Mode Fix cargado correctamente');
console.log('💡 Usa debugViewMode() para ver información de debug');