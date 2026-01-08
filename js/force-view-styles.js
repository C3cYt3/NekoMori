// Forzar estilos correctos para modos de vista - NekoMori!
console.log('💪 Forzando estilos de vista...');

(function() {
    'use strict';
    
    // Función para forzar estilos de vista de lista
    function forceListViewStyles() {
        console.log('📋 FORZANDO estilos de vista de lista...');
        
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        // Asegurar que tenga la clase correcta
        if (productsGrid.classList.contains('list-view')) {
            const productCards = document.querySelectorAll('.product-card');
            
            productCards.forEach((card, index) => {
                // Forzar estructura de vista de lista
                card.style.setProperty('display', 'flex', 'important');
                card.style.setProperty('flex-direction', 'row', 'important');
                card.style.setProperty('align-items', 'center', 'important');
                card.style.setProperty('min-height', '120px', 'important');
                card.style.setProperty('padding', '20px', 'important');
                
                // Imagen
                const productImage = card.querySelector('.product-image');
                if (productImage) {
                    productImage.style.setProperty('flex-shrink', '0', 'important');
                    productImage.style.setProperty('width', '100px', 'important');
                    productImage.style.setProperty('margin-right', '20px', 'important');
                    productImage.style.setProperty('margin-bottom', '0', 'important');
                }
                
                // Info del producto
                const productInfo = card.querySelector('.product-info');
                if (productInfo) {
                    productInfo.style.setProperty('flex', '1', 'important');
                    productInfo.style.setProperty('display', 'flex', 'important');
                    productInfo.style.setProperty('flex-direction', 'column', 'important');
                    productInfo.style.setProperty('justify-content', 'center', 'important');
                    productInfo.style.setProperty('margin-right', '20px', 'important');
                    productInfo.style.setProperty('padding', '0', 'important');
                }
                
                // Título
                const title = card.querySelector('h3');
                if (title) {
                    title.style.setProperty('margin', '0 0 8px 0', 'important');
                    title.style.setProperty('font-size', '18px', 'important');
                    title.style.setProperty('font-weight', '600', 'important');
                }
                
                // Descripción
                const description = card.querySelector('p');
                if (description) {
                    description.style.setProperty('margin', '0 0 10px 0', 'important');
                    description.style.setProperty('font-size', '14px', 'important');
                    description.style.setProperty('line-height', '1.4', 'important');
                    description.style.setProperty('display', '-webkit-box', 'important');
                    description.style.setProperty('-webkit-line-clamp', '2', 'important');
                    description.style.setProperty('-webkit-box-orient', 'vertical', 'important');
                    description.style.setProperty('overflow', 'hidden', 'important');
                }
                
                // Calificación
                const rating = card.querySelector('.product-rating');
                if (rating) {
                    rating.style.setProperty('display', 'flex', 'important');
                    rating.style.setProperty('align-items', 'center', 'important');
                    rating.style.setProperty('gap', '8px', 'important');
                    rating.style.setProperty('margin', '5px 0', 'important');
                    
                    const stars = rating.querySelector('.stars');
                    if (stars) {
                        stars.style.setProperty('font-size', '14px', 'important');
                    }
                    
                    const ratingNumber = rating.querySelector('.rating-number');
                    if (ratingNumber) {
                        ratingNumber.style.setProperty('font-size', '14px', 'important');
                        ratingNumber.style.setProperty('font-weight', '600', 'important');
                        ratingNumber.style.setProperty('color', '#ff69b4', 'important');
                    }
                }
                
                // Precio
                const price = card.querySelector('.product-price');
                if (price) {
                    price.style.setProperty('display', 'block', 'important');
                    price.style.setProperty('font-size', '20px', 'important');
                    price.style.setProperty('font-weight', 'bold', 'important');
                    price.style.setProperty('color', '#ff69b4', 'important');
                    price.style.setProperty('margin', '8px 0 0 0', 'important');
                }
                
                // Acciones
                const actions = card.querySelector('.product-actions');
                if (actions) {
                    actions.style.setProperty('flex-shrink', '0', 'important');
                    actions.style.setProperty('display', 'flex', 'important');
                    actions.style.setProperty('flex-direction', 'row', 'important');
                    actions.style.setProperty('gap', '10px', 'important');
                    actions.style.setProperty('align-items', 'center', 'important');
                    actions.style.setProperty('margin-left', '20px', 'important');
                    
                    // Botón de favoritos
                    const favoriteBtn = actions.querySelector('.favorite-btn');
                    if (favoriteBtn) {
                        favoriteBtn.style.setProperty('background', 'linear-gradient(45deg, #ffb6c1, #ff69b4)', 'important');
                        favoriteBtn.style.setProperty('border', 'none', 'important');
                        favoriteBtn.style.setProperty('border-radius', '50%', 'important');
                        favoriteBtn.style.setProperty('width', '40px', 'important');
                        favoriteBtn.style.setProperty('height', '40px', 'important');
                        favoriteBtn.style.setProperty('cursor', 'pointer', 'important');
                        favoriteBtn.style.setProperty('display', 'flex', 'important');
                        favoriteBtn.style.setProperty('align-items', 'center', 'important');
                        favoriteBtn.style.setProperty('justify-content', 'center', 'important');
                        favoriteBtn.style.setProperty('color', 'white', 'important');
                        favoriteBtn.style.setProperty('font-size', '16px', 'important');
                        favoriteBtn.style.setProperty('box-shadow', '0 2px 8px rgba(255, 105, 180, 0.3)', 'important');
                    }
                    
                    // Botón de agregar al carrito
                    const addToCartBtn = actions.querySelector('.add-to-cart');
                    if (addToCartBtn) {
                        addToCartBtn.style.setProperty('background', 'linear-gradient(45deg, #28a745, #20c997)', 'important');
                        addToCartBtn.style.setProperty('border', 'none', 'important');
                        addToCartBtn.style.setProperty('border-radius', '25px', 'important');
                        addToCartBtn.style.setProperty('padding', '10px 20px', 'important');
                        addToCartBtn.style.setProperty('cursor', 'pointer', 'important');
                        addToCartBtn.style.setProperty('color', 'white', 'important');
                        addToCartBtn.style.setProperty('font-weight', '600', 'important');
                        addToCartBtn.style.setProperty('font-size', '14px', 'important');
                        addToCartBtn.style.setProperty('display', 'flex', 'important');
                        addToCartBtn.style.setProperty('align-items', 'center', 'important');
                        addToCartBtn.style.setProperty('gap', '8px', 'important');
                        addToCartBtn.style.setProperty('box-shadow', '0 2px 8px rgba(40, 167, 69, 0.3)', 'important');
                        addToCartBtn.style.setProperty('white-space', 'nowrap', 'important');
                    }
                }
                
                console.log(`✅ Producto ${index + 1} estilizado para vista de lista`);
            });
            
            console.log(`📋 Vista de lista forzada para ${productCards.length} productos`);
        }
    }
    
    // Función para forzar estilos de vista de cuadrícula
    function forceGridViewStyles() {
        console.log('🔲 FORZANDO estilos de vista de cuadrícula...');
        
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        if (productsGrid.classList.contains('grid-view')) {
            const productCards = document.querySelectorAll('.product-card');
            
            productCards.forEach((card, index) => {
                // Forzar estructura de vista de cuadrícula
                card.style.setProperty('display', 'flex', 'important');
                card.style.setProperty('flex-direction', 'column', 'important');
                card.style.setProperty('align-items', 'stretch', 'important');
                card.style.setProperty('padding', '20px', 'important');
                
                // Imagen
                const productImage = card.querySelector('.product-image');
                if (productImage) {
                    productImage.style.setProperty('margin-bottom', '15px', 'important');
                    productImage.style.setProperty('width', 'auto', 'important');
                    productImage.style.setProperty('margin-right', '0', 'important');
                }
                
                // Info del producto
                const productInfo = card.querySelector('.product-info');
                if (productInfo) {
                    productInfo.style.setProperty('flex', '1', 'important');
                    productInfo.style.setProperty('display', 'flex', 'important');
                    productInfo.style.setProperty('flex-direction', 'column', 'important');
                    productInfo.style.setProperty('margin-right', '0', 'important');
                }
                
                // Acciones
                const actions = card.querySelector('.product-actions');
                if (actions) {
                    actions.style.setProperty('display', 'flex', 'important');
                    actions.style.setProperty('flex-direction', 'row', 'important');
                    actions.style.setProperty('gap', '10px', 'important');
                    actions.style.setProperty('align-items', 'center', 'important');
                    actions.style.setProperty('margin-top', 'auto', 'important');
                    actions.style.setProperty('margin-left', '0', 'important');
                    
                    // Botón de agregar al carrito en grid
                    const addToCartBtn = actions.querySelector('.add-to-cart');
                    if (addToCartBtn) {
                        addToCartBtn.style.setProperty('flex', '1', 'important');
                        addToCartBtn.style.setProperty('justify-content', 'center', 'important');
                        addToCartBtn.style.setProperty('padding', '12px 20px', 'important');
                    }
                }
                
                console.log(`✅ Producto ${index + 1} estilizado para vista de cuadrícula`);
            });
            
            console.log(`🔲 Vista de cuadrícula forzada para ${productCards.length} productos`);
        }
    }
    
    // Función principal para aplicar estilos según la vista actual
    function applyCurrentViewStyles() {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        if (productsGrid.classList.contains('list-view')) {
            forceListViewStyles();
        } else if (productsGrid.classList.contains('grid-view')) {
            forceGridViewStyles();
        }
    }
    
    // Sobrescribir la función de cambio de vista
    const originalChangeViewMode = window.changeViewMode;
    window.changeViewMode = function(mode) {
        console.log(`💪 FORZANDO cambio de vista a: ${mode}`);
        
        // Llamar función original si existe
        if (originalChangeViewMode) {
            originalChangeViewMode(mode);
        }
        
        // Aplicar estilos forzados después de un pequeño delay
        setTimeout(() => {
            applyCurrentViewStyles();
        }, 100);
    };
    
    // Función global para forzar estilos manualmente
    window.forceViewStyles = function() {
        applyCurrentViewStyles();
    };
    
    // Aplicar estilos al cargar
    function initForceStyles() {
        console.log('💪 Inicializando forzado de estilos...');
        
        // Aplicar estilos iniciales
        setTimeout(() => {
            applyCurrentViewStyles();
        }, 500);
        
        // Re-aplicar cada vez que se detecte un cambio
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    const target = mutation.target;
                    if (target.id === 'products-grid') {
                        setTimeout(() => {
                            applyCurrentViewStyles();
                        }, 50);
                    }
                }
            });
        });
        
        const productsGrid = document.getElementById('products-grid');
        if (productsGrid) {
            observer.observe(productsGrid, { attributes: true });
        }
        
        console.log('✅ Forzado de estilos inicializado');
    }
    
    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initForceStyles);
    } else {
        initForceStyles();
    }
    
    // También inicializar después de delays
    setTimeout(initForceStyles, 1000);
    setTimeout(initForceStyles, 2000);
    
    console.log('✅ Force View Styles cargado');
    
})();