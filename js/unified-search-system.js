// Unified Search System for NekoMori! ૮₍ ´• ˕ •` ₎ა
console.log('🔍 Loading Unified Search System...');

class UnifiedSearchSystem {
    constructor() {
        this.searchInput = null;
        this.searchButton = null;
        this.initialized = false;
        this.lastQuery = '';
        this.searchHistory = [];
    }

    // Initialize the search system
    initialize() {
        try {
            // Get search elements
            this.searchInput = document.getElementById('header-search-input');
            this.searchButton = document.querySelector('.search-btn-header');
            
            if (!this.searchInput || !this.searchButton) {
                console.error('❌ Search elements not found');
                return false;
            }

            // Setup event listeners
            this.setupEventListeners();
            
            this.initialized = true;
            console.log('✅ Unified Search System initialized');
            return true;
        } catch (error) {
            console.error('❌ Error initializing search system:', error);
            return false;
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Button click event
        this.searchButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.performSearch();
        });

        // Enter key event
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.performSearch();
            }
        });

        // Input focus effects
        this.searchInput.addEventListener('focus', () => {
            this.searchInput.parentElement.style.transform = 'translateY(-1px)';
            this.searchInput.parentElement.style.boxShadow = '0 4px 12px rgba(255, 182, 193, 0.3)';
        });

        this.searchInput.addEventListener('blur', () => {
            this.searchInput.parentElement.style.transform = 'translateY(0)';
            this.searchInput.parentElement.style.boxShadow = '';
        });

        console.log('✅ Search event listeners setup complete');
    }

    // Main search function
    performSearch() {
        if (!this.initialized) {
            console.error('❌ Search system not initialized');
            return;
        }

        const query = this.searchInput.value.trim();
        
        // Handle empty search
        if (!query) {
            this.showAllProducts();
            return;
        }

        // Prevent duplicate searches
        if (query === this.lastQuery) {
            console.log('🔍 Same query, skipping search');
            return;
        }

        console.log(`🔍 Searching for: "${query}"`);
        this.lastQuery = query;
        
        // Add to search history
        if (!this.searchHistory.includes(query)) {
            this.searchHistory.unshift(query);
            if (this.searchHistory.length > 10) {
                this.searchHistory.pop();
            }
        }

        // Perform the actual search
        this.executeSearch(query);
        
        // Scroll to products section
        this.scrollToProducts();
        
        // Show search feedback
        if (window.showMessage) {
            window.showMessage(`🔍 Buscando "${query}"... ૮₍ ´• ˕ •` ₎ա`, 'info');
        }
    }

    // Execute the search logic
    executeSearch(query) {
        const searchTerm = query.toLowerCase();
        const allProducts = document.querySelectorAll('.product-card');
        let visibleCount = 0;

        // Clear active category tabs during search
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Filter products
        allProducts.forEach((product, index) => {
            const productName = product.querySelector('h3')?.textContent.toLowerCase() || '';
            const productDesc = product.querySelector('p')?.textContent.toLowerCase() || '';
            const productCategory = product.getAttribute('data-category') || '';
            
            // Check if product matches search
            const matchesName = productName.includes(searchTerm);
            const matchesDescription = productDesc.includes(searchTerm);
            const matchesCategory = productCategory.includes(searchTerm);
            
            // Special keyword matching
            const matchesKeywords = this.checkKeywordMatch(searchTerm, productName, productDesc);
            
            if (matchesName || matchesDescription || matchesCategory || matchesKeywords) {
                this.showProduct(product, index, visibleCount);
                visibleCount++;
            } else {
                this.hideProduct(product);
            }
        });

        // Update UI based on results
        this.updateSearchResults(query, visibleCount);
    }

    // Check for special keyword matches
    checkKeywordMatch(searchTerm, productName, productDesc) {
        const keywords = {
            'manga': ['vol', 'volumen', 'attack on titan', 'demon slayer', 'my hero academia', 'jujutsu kaisen', 'one piece', 'chainsaw man'],
            'comics': ['#', 'spider-man', 'batman', 'x-men', 'wonder woman', 'comic'],
            'music': ['album', 'bts', 'blackpink', 'twice', 'newjeans', 'japanese', 'edición japonesa'],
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

    // Show a product with animation
    showProduct(product, index, visibleIndex) {
        product.style.display = 'block';
        product.style.animation = `fadeInUp 0.6s ease ${visibleIndex * 0.1}s forwards`;
        product.classList.remove('hidden');
        
        // Ensure text visibility
        const elements = product.querySelectorAll('h3, p, .product-price');
        elements.forEach(el => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        });
    }

    // Hide a product
    hideProduct(product) {
        product.style.display = 'none';
        product.classList.add('hidden');
    }

    // Update search results UI
    updateSearchResults(query, count) {
        // Update products section title
        const productsTitle = document.querySelector('.products-section h2');
        if (productsTitle) {
            if (count > 0) {
                productsTitle.textContent = `🔍 Resultados para "${query}" (◕‿◕)`;
            } else {
                productsTitle.textContent = `😿 Sin resultados para "${query}"`;
            }
        }

        // Update counter
        const showingElement = document.getElementById('showing-count');
        if (showingElement) {
            showingElement.textContent = count;
        }

        // Show result message
        setTimeout(() => {
            if (count > 0) {
                if (window.showMessage) {
                    window.showMessage(`✅ Se encontraron ${count} productos ૮₍ ´• ˕ •` ₎ա`, 'success');
                }
            } else {
                if (window.showMessage) {
                    window.showMessage(`😿 No se encontraron productos para "${query}" ૮₍ ´• ˕ •` ₎ա`, 'error');
                }
            }
        }, 500);
    }

    // Show all products (clear search)
    showAllProducts() {
        console.log('🔍 Showing all products');
        
        const allProducts = document.querySelectorAll('.product-card');
        allProducts.forEach((product, index) => {
            this.showProduct(product, index, index);
        });

        // Reset title
        const productsTitle = document.querySelector('.products-section h2');
        if (productsTitle) {
            productsTitle.textContent = 'Nuestros Productos :¨ ·.· ¨: `· . ꔫ';
        }

        // Activate "All" tab
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const allTab = document.querySelector('[data-category="all"]');
        if (allTab) {
            allTab.classList.add('active');
        }

        // Update counter
        const showingElement = document.getElementById('showing-count');
        if (showingElement) {
            showingElement.textContent = allProducts.length;
        }

        this.lastQuery = '';
    }

    // Scroll to products section
    scrollToProducts() {
        const productsSection = document.getElementById('products');
        if (productsSection) {
            productsSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Clear search input
    clearSearch() {
        if (this.searchInput) {
            this.searchInput.value = '';
            this.showAllProducts();
        }
    }

    // Get search suggestions based on history
    getSearchSuggestions() {
        return this.searchHistory.slice(0, 5);
    }

    // Debug function
    debug() {
        console.log('🔍 Search System Debug Info:');
        console.log('Initialized:', this.initialized);
        console.log('Search Input:', this.searchInput);
        console.log('Search Button:', this.searchButton);
        console.log('Last Query:', this.lastQuery);
        console.log('Search History:', this.searchHistory);
        
        const productCards = document.querySelectorAll('.product-card');
        const visibleCards = document.querySelectorAll('.product-card:not([style*="display: none"])');
        
        console.log('Total Products:', productCards.length);
        console.log('Visible Products:', visibleCards.length);
        
        return {
            initialized: this.initialized,
            totalProducts: productCards.length,
            visibleProducts: visibleCards.length,
            lastQuery: this.lastQuery,
            searchHistory: this.searchHistory
        };
    }
}

// Create global search system instance
const unifiedSearch = new UnifiedSearchSystem();

// Global function for compatibility
window.performSearch = function() {
    unifiedSearch.performSearch();
};

// Additional global functions
window.clearSearch = function() {
    unifiedSearch.clearSearch();
};

window.debugSearch = function() {
    return unifiedSearch.debug();
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Wait for other systems to load
    setTimeout(() => {
        const success = unifiedSearch.initialize();
        if (success && window.showMessage) {
            setTimeout(() => {
                window.showMessage('🔍 Sistema de búsqueda listo ૮₍ ´• ˕ •` ₎ա', 'success');
            }, 1000);
        }
    }, 500);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UnifiedSearchSystem;
}

console.log('✅ Unified Search System loaded');