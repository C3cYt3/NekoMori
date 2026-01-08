// Integration Fix - Ensures all systems work together
console.log('🔧 Loading Integration Fix...');

(function() {
    let integrationInitialized = false;
    
    function initializeIntegration() {
        if (integrationInitialized) return;
        
        console.log('🌸 Initializing system integration...');
        
        // Fix view mode buttons
        fixViewModeButtons();
        
        // Fix sort dropdown
        fixSortDropdown();
        
        // Integrate with pagination
        integrateWithPagination();
        
        integrationInitialized = true;
        console.log('✅ Integration fix completed');
    }
    
    function fixViewModeButtons() {
        const viewButtons = document.querySelectorAll('.view-btn');
        
        viewButtons.forEach(button => {
            // Remove existing event listeners
            button.replaceWith(button.cloneNode(true));
        });
        
        // Re-add event listeners
        const newViewButtons = document.querySelectorAll('.view-btn');
        newViewButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const view = this.getAttribute('data-view');
                console.log(`🎀 Switching to ${view} view`);
                
                // Update active state
                newViewButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Apply view
                if (window.viewAndSortSystem) {
                    window.viewAndSortSystem.changeView(view);
                } else {
                    // Fallback direct implementation
                    applyViewDirect(view);
                }
            });
        });
    }
    
    function applyViewDirect(view) {
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        productsGrid.classList.remove('grid-view', 'list-view');
        productsGrid.classList.add(view + '-view');
        
        if (view === 'list') {
            productsGrid.style.display = 'flex';
            productsGrid.style.flexDirection = 'column';
            productsGrid.style.gap = '20px';
            productsGrid.style.gridTemplateColumns = 'none';
        } else {
            productsGrid.style.display = 'grid';
            productsGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(280px, 1fr))';
            productsGrid.style.gap = '25px';
            productsGrid.style.flexDirection = 'unset';
        }
    }
    
    function fixSortDropdown() {
        const sortSelect = document.getElementById('sort-select');
        if (!sortSelect) return;
        
        // Remove existing event listeners
        sortSelect.replaceWith(sortSelect.cloneNode(true));
        
        // Re-add event listener
        const newSortSelect = document.getElementById('sort-select');
        if (newSortSelect) {
            newSortSelect.addEventListener('change', function(e) {
                const sortValue = e.target.value;
                console.log(`🔄 Sorting by: ${sortValue}`);
                
                if (window.viewAndSortSystem) {
                    window.viewAndSortSystem.applySorting(sortValue);
                } else {
                    // Fallback direct implementation
                    applySortDirect(sortValue);
                }
            });
        }
    }
    
    function applySortDirect(sortType) {
        const products = Array.from(document.querySelectorAll('.product-card'));
        const visibleProducts = products.filter(p => 
            p.style.display !== 'none' && 
            !p.classList.contains('pagination-hidden')
        );
        
        const sorted = visibleProducts.sort((a, b) => {
            switch (sortType) {
                case 'rating-desc':
                    return getProductRating(b) - getProductRating(a);
                case 'rating-asc':
                    return getProductRating(a) - getProductRating(b);
                case 'name-asc':
                    return getProductName(a).localeCompare(getProductName(b));
                case 'name-desc':
                    return getProductName(b).localeCompare(getProductName(a));
                case 'price-asc':
                    return getProductPrice(a) - getProductPrice(b);
                case 'price-desc':
                    return getProductPrice(b) - getProductPrice(a);
                default:
                    return 0;
            }
        });
        
        const grid = document.getElementById('products-grid');
        if (grid) {
            sorted.forEach(product => {
                product.remove();
                grid.appendChild(product);
            });
        }
    }
    
    function getProductRating(product) {
        const rating = product.getAttribute('data-rating');
        return rating ? parseFloat(rating) : 0;
    }
    
    function getProductName(product) {
        const name = product.getAttribute('data-name');
        return name || product.querySelector('h3')?.textContent || '';
    }
    
    function getProductPrice(product) {
        const price = product.getAttribute('data-price');
        if (price) return parseFloat(price);
        
        const priceElement = product.querySelector('.product-price');
        if (priceElement) {
            const priceText = priceElement.textContent.replace('$', '');
            return parseFloat(priceText) || 0;
        }
        return 0;
    }
    
    function integrateWithPagination() {
        // Override the load more function to refresh view/sort after loading
        const originalLoadMore = window.loadMoreInline;
        if (originalLoadMore) {
            window.loadMoreInline = function() {
                originalLoadMore();
                
                // Refresh view and sort after loading more products
                setTimeout(() => {
                    if (window.viewAndSortSystem) {
                        window.viewAndSortSystem.refresh();
                    }
                }, 1500);
            };
        }
    }
    
    // Initialize with multiple attempts
    setTimeout(initializeIntegration, 500);
    setTimeout(initializeIntegration, 1500);
    setTimeout(initializeIntegration, 3000);
    
    // Also initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(initializeIntegration, 1000);
        });
    }
    
    console.log('🔧 Integration fix script loaded');
})();