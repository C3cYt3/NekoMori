// View and Sort System for NekoMori! - Kawaii List View & Sorting
console.log('🎀 Loading View and Sort System...');

class ViewAndSortSystem {
    constructor() {
        this.currentView = 'grid';
        this.currentSort = 'rating-desc';
        this.allProducts = [];
        this.initialized = false;
    }

    // Initialize the system
    initialize() {
        if (this.initialized) return;
        
        console.log('🌸 Initializing View and Sort System...');
        
        // Get all products
        this.getAllProducts();
        
        // Setup view mode buttons
        this.setupViewModeButtons();
        
        // Setup sort dropdown
        this.setupSortDropdown();
        
        // Apply initial view and sort
        this.applyView(this.currentView);
        this.applySorting(this.currentSort);
        
        this.initialized = true;
        console.log('✅ View and Sort System initialized');
    }

    // Get all products from DOM
    getAllProducts() {
        const productCards = document.querySelectorAll('.product-card');
        this.allProducts = Array.from(productCards);
        console.log(`📦 Found ${this.allProducts.length} products for view/sort`);
    }

    // Setup view mode buttons
    setupViewModeButtons() {
        const viewButtons = document.querySelectorAll('.view-btn');
        
        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                const view = button.getAttribute('data-view');
                this.changeView(view);
            });
        });
    }

    // Setup sort dropdown with kawaii styling
    setupSortDropdown() {
        const sortSelect = document.getElementById('sort-select');
        if (!sortSelect) return;

        // Style the dropdown
        this.styleSortDropdown(sortSelect);

        // Add event listener
        sortSelect.addEventListener('change', (e) => {
            this.applySorting(e.target.value);
        });
    }

    // Style the sort dropdown with kawaii design
    styleSortDropdown(select) {
        // Wrap the select in a kawaii container
        const wrapper = document.createElement('div');
        wrapper.className = 'kawaii-sort-wrapper';
        
        select.parentNode.insertBefore(wrapper, select);
        wrapper.appendChild(select);

        // Add kawaii styles
        const style = document.createElement('style');
        style.textContent = `
            .kawaii-sort-wrapper {
                position: relative;
                display: inline-block;
            }

            .kawaii-sort-wrapper::before {
                content: '🌸';
                position: absolute;
                left: 12px;
                top: 50%;
                transform: translateY(-50%);
                font-size: 16px;
                pointer-events: none;
                z-index: 2;
            }

            .kawaii-sort-wrapper::after {
                content: '✨';
                position: absolute;
                right: 35px;
                top: 50%;
                transform: translateY(-50%);
                font-size: 14px;
                pointer-events: none;
                z-index: 2;
            }

            #sort-select {
                background: linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%) !important;
                border: 2px solid #ffb6c1 !important;
                border-radius: 25px !important;
                padding: 12px 45px 12px 40px !important;
                font-size: 14px !important;
                font-weight: 600 !important;
                color: #d63384 !important;
                cursor: pointer !important;
                transition: all 0.3s ease !important;
                appearance: none !important;
                -webkit-appearance: none !important;
                -moz-appearance: none !important;
                min-width: 200px !important;
                box-shadow: 0 4px 15px rgba(255, 182, 193, 0.2) !important;
            }

            #sort-select:hover {
                transform: translateY(-2px) !important;
                box-shadow: 0 6px 20px rgba(255, 182, 193, 0.4) !important;
                border-color: #ff69b4 !important;
            }

            #sort-select:focus {
                outline: none !important;
                border-color: #ff1493 !important;
                box-shadow: 0 0 0 3px rgba(255, 105, 180, 0.3) !important;
            }

            /* Custom dropdown arrow */
            .kawaii-sort-wrapper {
                position: relative;
            }

            .kawaii-sort-wrapper::after {
                content: '▼';
                position: absolute;
                right: 15px;
                top: 50%;
                transform: translateY(-50%);
                font-size: 12px;
                color: #ff69b4;
                pointer-events: none;
                z-index: 2;
            }

            /* Style the label */
            .sort-dropdown label {
                color: #d63384 !important;
                font-weight: 600 !important;
                margin-right: 10px !important;
                font-size: 14px !important;
            }
        `;
        document.head.appendChild(style);
    }

    // Change view mode
    changeView(view) {
        this.currentView = view;
        this.applyView(view);
        this.updateViewButtons(view);
    }

    // Apply view mode
    applyView(view) {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;

        // Remove existing view classes
        productsGrid.classList.remove('grid-view', 'list-view');

        if (view === 'list') {
            productsGrid.classList.add('list-view');
            this.applyListViewStyles();
        } else {
            productsGrid.classList.add('grid-view');
            this.applyGridViewStyles();
        }

        console.log(`📱 View changed to: ${view}`);
    }

    // Apply grid view styles
    applyGridViewStyles() {
        const style = document.createElement('style');
        style.id = 'grid-view-styles';
        
        // Remove existing styles
        const existing = document.getElementById('grid-view-styles');
        if (existing) existing.remove();

        style.textContent = `
            .products-grid.grid-view {
                display: grid !important;
                grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)) !important;
                gap: 25px !important;
                flex-direction: unset !important;
            }

            .products-grid.grid-view .product-card {
                display: block !important;
                flex-direction: column !important;
                max-width: none !important;
                width: auto !important;
            }

            .products-grid.grid-view .product-image {
                width: 100% !important;
                height: 200px !important;
                margin-bottom: 15px !important;
                margin-right: 0 !important;
            }

            .products-grid.grid-view .product-info {
                width: 100% !important;
                text-align: center !important;
            }
        `;
        document.head.appendChild(style);
    }

    // Apply list view styles
    applyListViewStyles() {
        const style = document.createElement('style');
        style.id = 'list-view-styles';
        
        // Remove existing styles
        const existing = document.getElementById('list-view-styles');
        if (existing) existing.remove();

        style.textContent = `
            .products-grid.list-view {
                display: flex !important;
                flex-direction: column !important;
                gap: 20px !important;
                grid-template-columns: none !important;
            }

            .products-grid.list-view .product-card {
                display: flex !important;
                flex-direction: row !important;
                align-items: center !important;
                padding: 20px !important;
                max-width: 100% !important;
                width: 100% !important;
                background: linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%) !important;
                border: 2px solid #ffb6c1 !important;
                border-radius: 20px !important;
                transition: all 0.3s ease !important;
            }

            .products-grid.list-view .product-card:hover {
                transform: translateX(10px) !important;
                box-shadow: 0 8px 25px rgba(255, 182, 193, 0.4) !important;
                border-color: #ff69b4 !important;
            }

            .products-grid.list-view .product-image {
                width: 120px !important;
                height: 120px !important;
                margin-right: 20px !important;
                margin-bottom: 0 !important;
                flex-shrink: 0 !important;
                border-radius: 15px !important;
                overflow: hidden !important;
            }

            .products-grid.list-view .product-image img {
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
            }

            .products-grid.list-view .product-info {
                flex: 1 !important;
                text-align: left !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: center !important;
            }

            .products-grid.list-view .product-info h3 {
                font-size: 18px !important;
                margin-bottom: 8px !important;
                color: #d63384 !important;
            }

            .products-grid.list-view .product-info p {
                font-size: 14px !important;
                margin-bottom: 10px !important;
                color: #666 !important;
            }

            .products-grid.list-view .product-price {
                font-size: 20px !important;
                font-weight: 700 !important;
                color: #ff1493 !important;
                margin-bottom: 10px !important;
            }

            .products-grid.list-view .product-actions {
                display: flex !important;
                gap: 10px !important;
                align-items: center !important;
            }

            .products-grid.list-view .product-rating {
                margin-bottom: 8px !important;
            }

            /* Mobile responsive for list view */
            @media (max-width: 768px) {
                .products-grid.list-view .product-card {
                    flex-direction: column !important;
                    text-align: center !important;
                }

                .products-grid.list-view .product-image {
                    width: 100% !important;
                    height: 200px !important;
                    margin-right: 0 !important;
                    margin-bottom: 15px !important;
                }

                .products-grid.list-view .product-info {
                    text-align: center !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Update view buttons
    updateViewButtons(activeView) {
        const viewButtons = document.querySelectorAll('.view-btn');
        
        viewButtons.forEach(button => {
            const view = button.getAttribute('data-view');
            if (view === activeView) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }

    // Apply sorting
    applySorting(sortType) {
        this.currentSort = sortType;
        
        console.log(`🔄 Sorting by: ${sortType}`);
        
        // Get all visible products (not hidden by pagination)
        const visibleProducts = this.allProducts.filter(product => 
            product.style.display !== 'none' && 
            !product.classList.contains('pagination-hidden')
        );

        // Sort products
        const sortedProducts = this.sortProducts(visibleProducts, sortType);
        
        // Reorder in DOM
        this.reorderProductsInDOM(sortedProducts);
        
        // Show success message
        if (window.showMessage) {
            const sortNames = {
                'rating-desc': 'Mejor Calificación',
                'rating-asc': 'Menor Calificación',
                'name-asc': 'Nombre A-Z',
                'name-desc': 'Nombre Z-A',
                'price-asc': 'Precio: Menor a Mayor',
                'price-desc': 'Precio: Mayor a Menor'
            };
            window.showMessage(`✨ Productos ordenados por: ${sortNames[sortType]} 🌸`, 'success');
        }
    }

    // Sort products array
    sortProducts(products, sortType) {
        return products.sort((a, b) => {
            switch (sortType) {
                case 'rating-desc':
                    return this.getProductRating(b) - this.getProductRating(a);
                case 'rating-asc':
                    return this.getProductRating(a) - this.getProductRating(b);
                case 'name-asc':
                    return this.getProductName(a).localeCompare(this.getProductName(b));
                case 'name-desc':
                    return this.getProductName(b).localeCompare(this.getProductName(a));
                case 'price-asc':
                    return this.getProductPrice(a) - this.getProductPrice(b);
                case 'price-desc':
                    return this.getProductPrice(b) - this.getProductPrice(a);
                default:
                    return 0;
            }
        });
    }

    // Get product rating
    getProductRating(product) {
        const rating = product.getAttribute('data-rating');
        return rating ? parseFloat(rating) : 0;
    }

    // Get product name
    getProductName(product) {
        const name = product.getAttribute('data-name');
        return name || product.querySelector('h3')?.textContent || '';
    }

    // Get product price
    getProductPrice(product) {
        const price = product.getAttribute('data-price');
        if (price) return parseFloat(price);
        
        const priceElement = product.querySelector('.product-price');
        if (priceElement) {
            const priceText = priceElement.textContent.replace('$', '');
            return parseFloat(priceText) || 0;
        }
        return 0;
    }

    // Reorder products in DOM
    reorderProductsInDOM(sortedProducts) {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;

        // Remove all products from DOM
        sortedProducts.forEach(product => {
            product.remove();
        });

        // Add them back in sorted order
        sortedProducts.forEach(product => {
            productsGrid.appendChild(product);
        });
    }

    // Refresh system (useful after pagination changes)
    refresh() {
        this.getAllProducts();
        this.applyView(this.currentView);
        this.applySorting(this.currentSort);
    }
}

// Create global instance
const viewAndSortSystem = new ViewAndSortSystem();
window.viewAndSortSystem = viewAndSortSystem;

// Global functions for compatibility
window.changeViewMode = function(view) {
    viewAndSortSystem.changeView(view);
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        viewAndSortSystem.initialize();
        
        // Refresh after pagination might have loaded
        setTimeout(() => {
            viewAndSortSystem.refresh();
        }, 2000);
    }, 1000);
});

console.log('✅ View and Sort System loaded');