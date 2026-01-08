// Main JavaScript file for NekoMori! ૮₍ ´• ˕ •` ₎ა

// Smooth scrolling function
function scrollToProducts() {
    document.getElementById('products').scrollIntoView({
        behavior: 'smooth'
    });
}

// Mobile menu toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const hamburger = document.querySelector('.hamburger');
    
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
}

// Function to show message (if not already defined)
function showMessage(message, type = 'success') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Style the message
    messageDiv.style.cssText = `
        padding: 12px 20px;
        margin: 10px 0;
        border-radius: 8px;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease-out;
        max-width: 400px;
        word-wrap: break-word;
    `;
    
    // Set colors based on type
    if (type === 'success') {
        messageDiv.style.backgroundColor = '#d4edda';
        messageDiv.style.color = '#155724';
        messageDiv.style.border = '1px solid #c3e6cb';
    } else if (type === 'error') {
        messageDiv.style.backgroundColor = '#f8d7da';
        messageDiv.style.color = '#721c24';
        messageDiv.style.border = '1px solid #f5c6cb';
    } else if (type === 'info') {
        messageDiv.style.backgroundColor = '#d1ecf1';
        messageDiv.style.color = '#0c5460';
        messageDiv.style.border = '1px solid #bee5eb';
    }
    
    // Add to page - use a fixed position container
    let messageContainer = document.getElementById('message-container');
    if (!messageContainer) {
        messageContainer = document.createElement('div');
        messageContainer.id = 'message-container';
        messageContainer.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            z-index: 10000;
            pointer-events: none;
        `;
        document.body.appendChild(messageContainer);
    }
    
    messageContainer.appendChild(messageDiv);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 4000);
}

// Contact form handler
function handleContactForm(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // Simulate form submission
    showMessage('¡Mensaje enviado! Te responderemos pronto ૮₍ ´• ˕ •` ₎ა', 'success');
    form.reset();
}

// Newsletter subscription (if added later)
function subscribeNewsletter(email) {
    if (!email) {
        showMessage('Por favor ingresa tu email ૮₍ ´• ˕ •` ₎ა', 'error');
        return;
    }
    
    // Simulate subscription
    showMessage('¡Suscripción exitosa! Recibirás noticias encantadoras ૮₍ ´• ˕ •` ₎ა', 'success');
}

// Search functionality
function searchProducts(query) {
    if (!query) return;
    
    // Use the products system search function
    if (window.searchProducts && typeof window.searchProducts === 'function') {
        const results = window.searchProducts(query);
        if (window.renderProducts && typeof window.renderProducts === 'function') {
            window.renderProducts(results);
        }
    }
    
    // Update page title
    const productsTitle = document.querySelector('.products-section h2');
    if (productsTitle) {
        productsTitle.textContent = `Resultados para "${query}" (◕‿◕)`;
    }
}

// Initialize header search functionality
function initializeHeaderSearch() {
    const headerSearchInput = document.getElementById('header-search-input');
    const headerSearchBtn = document.querySelector('.search-btn-header');
    
    if (headerSearchInput && headerSearchBtn) {
        // Add click event to search button
        headerSearchBtn.addEventListener('click', function() {
            performHeaderSearch();
        });
        
        // Add enter key support
        headerSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performHeaderSearch();
            }
        });
        
        // Add focus effects
        headerSearchInput.addEventListener('focus', function() {
            this.parentElement.style.transform = 'translateY(-1px)';
        });
        
        headerSearchInput.addEventListener('blur', function() {
            this.parentElement.style.transform = 'translateY(0)';
        });
    }
}

// Perform search from header - DEPRECATED: Now handled by unified-search-system.js
function performHeaderSearch() {
    // Redirect to unified search system
    if (window.performSearch && typeof window.performSearch === 'function') {
        window.performSearch();
    }
}

// Update cart count in header
function updateCartCount(count) {
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count || '0';
        
        // Add animation when count changes
        if (count > 0) {
            cartCountElement.style.animation = 'bounce 0.5s ease';
            setTimeout(() => {
                cartCountElement.style.animation = '';
            }, 500);
        }
    }
}



// Función principal para filtrar por categoría
function filterByCategory(category) {
    console.log(`🔍 Filtrando por categoría: ${category}`);
    
    // Scroll to products section
    scrollToProducts();
    
    // Actualizar tabs activos
    updateActiveTab(category);
    
    // Sincronizar con sistema de filtros avanzados si existe
    if (window.advancedFilters && window.advancedFilters.syncWithMainCategories) {
        window.advancedFilters.syncWithMainCategories(category);
    } else {
        // Aplicar filtro simple
        setTimeout(() => {
            applyProductFilter(category);
        }, 100);
    }
    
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

// Actualizar tab activo
function updateActiveTab(category) {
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

// Aplicar filtro de productos
function applyProductFilter(category) {
    const allProducts = document.querySelectorAll('.product-card');
    let visibleCount = 0;
    
    allProducts.forEach(product => {
        const productName = product.querySelector('h3')?.textContent.toLowerCase() || '';
        const productDesc = product.querySelector('p')?.textContent.toLowerCase() || '';
        
        let shouldShow = false;
        
        if (category === 'all') {
            shouldShow = true;
        } else if (category === 'manga') {
            shouldShow = productName.includes('vol') || 
                        productDesc.includes('manga') ||
                        productName.includes('attack on titan') ||
                        productName.includes('demon slayer') ||
                        productName.includes('my hero academia') ||
                        productName.includes('jujutsu kaisen') ||
                        productName.includes('one piece') ||
                        productName.includes('chainsaw man');
        } else if (category === 'comics') {
            shouldShow = productName.includes('#') ||
                        productDesc.includes('comic') ||
                        productName.includes('spider-man') ||
                        productName.includes('batman') ||
                        productName.includes('x-men') ||
                        productName.includes('wonder woman');
        } else if (category === 'music') {
            shouldShow = productDesc.includes('album') ||
                        productDesc.includes('música') ||
                        productDesc.includes('edición japonesa') ||
                        productName.includes('bts') ||
                        productName.includes('blackpink') ||
                        productName.includes('twice') ||
                        productName.includes('newjeans');
        }
        
        if (shouldShow) {
            product.style.display = 'block';
            product.style.animation = `fadeInUp 0.6s ease ${visibleCount * 0.1}s forwards`;
            visibleCount++;
        } else {
            product.style.display = 'none';
        }
    });
    
    // Actualizar contador
    updateProductCount(visibleCount);
    
    console.log(`✅ Mostrando ${visibleCount} productos de categoría: ${category}`);
}

// Actualizar contador de productos
function updateProductCount(count) {
    const showingElement = document.getElementById('showing-count');
    if (showingElement) {
        showingElement.textContent = count;
    }
    
    // También actualizar en el sistema de filtros avanzados si existe
    if (window.advancedFilters) {
        window.advancedFilters.filteredProducts = Array.from(document.querySelectorAll('.product-card:not([style*="display: none"])'));
        window.advancedFilters.updateResultsCount();
    }
}

// Add navigation menu interactions (simplificado)
function initializeNavigation() {
    console.log('🎯 Sistema de navegación inicializado');
}

// Lazy loading for images (if images are added later)
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Add loading animation
function showLoading(element) {
    if (element) {
        element.innerHTML = '<div class="loading"></div>';
    }
}

// Remove loading animation
function hideLoading(element, originalContent) {
    if (element) {
        element.innerHTML = originalContent;
    }
}

// Add scroll animations
function addScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements that should animate
    const animatedElements = document.querySelectorAll('.product-card, .feature, .about-text');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Add floating action button for cart
function addFloatingCartButton() {
    const fab = document.createElement('div');
    fab.className = 'floating-cart';
    fab.innerHTML = `
        <button onclick="showCart()" style="
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: linear-gradient(45deg, var(--primary-pink), var(--secondary-pink));
            color: white;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            box-shadow: 0 4px 20px var(--shadow);
            z-index: 1000;
            transition: all 0.3s ease;
        " onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
            🛒
        </button>
    `;
    document.body.appendChild(fab);
}

// Add back to top button
function addBackToTopButton() {
    const backToTop = document.createElement('div');
    backToTop.innerHTML = `
        <button id="back-to-top" onclick="scrollToTop()" style="
            position: fixed;
            bottom: 90px;
            right: 20px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            background: var(--pastel-purple);
            color: var(--primary-pink);
            border: 2px solid var(--primary-pink);
            font-size: 1.2rem;
            cursor: pointer;
            display: none;
            z-index: 1000;
            transition: all 0.3s ease;
        " onmouseover="this.style.background='var(--primary-pink)'; this.style.color='white';" 
           onmouseout="this.style.background='var(--pastel-purple)'; this.style.color='var(--primary-pink)';">
            ↑
        </button>
    `;
    document.body.appendChild(backToTop);
    
    // Show/hide based on scroll position
    window.addEventListener('scroll', function() {
        const backToTopBtn = document.getElementById('back-to-top');
        if (window.pageYOffset > 300) {
            backToTopBtn.style.display = 'block';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
}

// Scroll to top function
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Add subtle cursor effects
function addSubtleCursor() {
    document.addEventListener('mousemove', function(e) {
        // Create subtle heart effect occasionally
        if (Math.random() > 0.98) {
            const heart = document.createElement('div');
            heart.innerHTML = '૮₍ ´• ˕ •` ₎ა';
            heart.style.position = 'fixed';
            heart.style.left = e.clientX + 'px';
            heart.style.top = e.clientY + 'px';
            heart.style.pointerEvents = 'none';
            heart.style.fontSize = '10px';
            heart.style.zIndex = '9999';
            heart.style.color = 'var(--primary-pink)';
            heart.style.opacity = '0.6';
            heart.style.animation = 'subtleFloat 2s ease-out forwards';
            
            document.body.appendChild(heart);
            
            setTimeout(() => {
                heart.remove();
            }, 2000);
        }
    });
    
    // Add subtle animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes subtleFloat {
            0% {
                opacity: 0.6;
                transform: translateY(0px) scale(1);
            }
            50% {
                opacity: 0.3;
                transform: translateY(-10px) scale(1.1);
            }
            100% {
                opacity: 0;
                transform: translateY(-20px) scale(0.8);
            }
        }
    `;
    document.head.appendChild(style);
}

// Initialize login button functionality
function initializeLoginButton() {
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            // Check if user is logged in
            if (window.currentUser) {
                // User is logged in, show profile
                if (window.showProfile) {
                    window.showProfile();
                }
            } else {
                // User is not logged in, show login modal
                const loginModal = document.getElementById('login-modal');
                if (loginModal) {
                    loginModal.style.display = 'block';
                }
            }
        });
    }
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add mobile menu functionality
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
    }
    
    // Add contact form handler
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
    
    // Initialize header functionality
    initializeHeaderSearch();
    initializeNavigation();
    initializeLoginButton();
    

    
    // Add scroll animations
    setTimeout(addScrollAnimations, 500);
    
    // Add floating buttons
    addFloatingCartButton();
    addBackToTopButton();
    
    // Add subtle effects
    addSubtleCursor();
    
    // Initialize lazy loading
    lazyLoadImages();
    

    
    console.log('NekoMori! initialized successfully! ૮₍ ´• ˕ •` ₎ა');
});

// Debug function to check products
function debugProducts() {
    if (window.debugProductsSystem) {
        window.debugProductsSystem();
    } else if (window.products) {
        const totalProducts = window.products.length;
        const mangaCount = window.products.filter(p => p.category === 'manga').length;
        const comicsCount = window.products.filter(p => p.category === 'comics').length;
        const musicCount = window.products.filter(p => p.category === 'music').length;
        
        const message = `Total de productos: ${totalProducts}\n` +
                       `Manga: ${mangaCount}\n` +
                       `Comics: ${comicsCount}\n` +
                       `Música: ${musicCount}`;
        
        alert(message);
        console.log('Productos disponibles:', window.products);
        
        // Force re-render
        if (window.forceRenderProducts) {
            window.forceRenderProducts();
            showMessage('Productos re-renderizados ૮₍ ´• ˕ •` ₎ა', 'success');
        }
    } else {
        alert('No se encontró el array de productos');
        console.error('window.products no está disponible');
    }
}

// Toggle filters sidebar
function toggleFilters() {
    console.log('🔍 Toggling filters sidebar');
    
    let sidebar = document.getElementById('filters-sidebar');
    const toggleBtn = document.querySelector('.filters-toggle-btn');
    
    // Crear sidebar si no existe
    if (!sidebar) {
        console.log('📝 Creando sidebar de filtros...');
        createFiltersSidebar();
        sidebar = document.getElementById('filters-sidebar');
    }
    
    if (sidebar && toggleBtn) {
        sidebar.classList.toggle('open');
        
        // Cambiar estado del botón
        if (sidebar.classList.contains('open')) {
            toggleBtn.classList.add('active');
            toggleBtn.innerHTML = '<i class="fas fa-times"></i> Cerrar';
            console.log('✅ Sidebar abierto');
        } else {
            toggleBtn.classList.remove('active');
            toggleBtn.innerHTML = '<i class="fas fa-filter"></i> Filtros';
            console.log('❌ Sidebar cerrado');
        }
    } else {
        console.error('❌ No se encontró sidebar o botón');
    }
}

// Crear sidebar de filtros
function createFiltersSidebar() {
    const sidebar = document.createElement('div');
    sidebar.id = 'filters-sidebar';
    sidebar.className = 'filters-sidebar';
    
    sidebar.innerHTML = `
        <div class="filters-header">
            <h3>🔍 Filtros Avanzados</h3>
            <button class="clear-filters-btn" onclick="clearAllFilters()">
                <i class="fas fa-times"></i> Limpiar
            </button>
        </div>

        <!-- Categorías -->
        <div class="filter-section">
            <h4 class="filter-title" onclick="toggleFilterSection(this)">
                <i class="fas fa-chevron-down"></i> Categorías
            </h4>
            <div class="filter-content">
                <label class="filter-checkbox">
                    <input type="checkbox" value="manga" class="category-filter" onchange="handleCategoryFilter()">
                    <span class="checkmark"></span>
                    📚 Manga (6)
                </label>
                <label class="filter-checkbox">
                    <input type="checkbox" value="comics" class="category-filter" onchange="handleCategoryFilter()">
                    <span class="checkmark"></span>
                    🦸 Comics (4)
                </label>
                <label class="filter-checkbox">
                    <input type="checkbox" value="music" class="category-filter" onchange="handleCategoryFilter()">
                    <span class="checkmark"></span>
                    🎵 Música (4)
                </label>
            </div>
        </div>

        <!-- Rango de Precios -->
        <div class="filter-section">
            <h4 class="filter-title" onclick="toggleFilterSection(this)">
                <i class="fas fa-chevron-down"></i> Precio
            </h4>
            <div class="filter-content">
                <div class="price-range">
                    <div class="price-inputs">
                        <input type="number" id="min-price" placeholder="Min" value="0" onchange="handlePriceFilter()">
                        <span>-</span>
                        <input type="number" id="max-price" placeholder="Max" value="50" onchange="handlePriceFilter()">
                    </div>
                </div>
            </div>
        </div>

        <!-- Calificación -->
        <div class="filter-section">
            <h4 class="filter-title" onclick="toggleFilterSection(this)">
                <i class="fas fa-chevron-down"></i> Calificación
            </h4>
            <div class="filter-content">
                <div class="rating-filters">
                    <label class="filter-radio">
                        <input type="radio" name="rating-filter" value="5" onchange="handleRatingFilter()">
                        <span class="radio-mark"></span>
                        <div class="stars">⭐⭐⭐⭐⭐ y más</div>
                    </label>
                    <label class="filter-radio">
                        <input type="radio" name="rating-filter" value="4" onchange="handleRatingFilter()">
                        <span class="radio-mark"></span>
                        <div class="stars">⭐⭐⭐⭐☆ y más</div>
                    </label>
                    <label class="filter-radio">
                        <input type="radio" name="rating-filter" value="3" onchange="handleRatingFilter()">
                        <span class="radio-mark"></span>
                        <div class="stars">⭐⭐⭐☆☆ y más</div>
                    </label>
                </div>
            </div>
        </div>

        <!-- Disponibilidad -->
        <div class="filter-section">
            <h4 class="filter-title" onclick="toggleFilterSection(this)">
                <i class="fas fa-chevron-down"></i> Disponibilidad
            </h4>
            <div class="filter-content">
                <label class="filter-checkbox">
                    <input type="checkbox" id="in-stock-filter" onchange="handleStockFilter()">
                    <span class="checkmark"></span>
                    Solo en stock
                </label>
                <label class="filter-checkbox">
                    <input type="checkbox" id="featured-filter" onchange="handleFeaturedFilter()">
                    <span class="checkmark"></span>
                    Productos destacados
                </label>
            </div>
        </div>

        <!-- Resultados -->
        <div class="filter-results">
            <div class="results-count">
                <span id="sidebar-results-count">14</span> productos encontrados
            </div>
        </div>
    `;

    document.body.appendChild(sidebar);
    console.log('✅ Sidebar de filtros creado');
}

// Cambiar modo de vista
function changeViewMode(mode) {
    // Actualizar botones activos
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-view="${mode}"]`).classList.add('active');

    // Cambiar clase del grid
    const productsGrid = document.getElementById('products-grid');
    if (productsGrid) {
        productsGrid.className = `products-grid ${mode}-view`;
    }
    
    console.log(`👁️ Vista cambiada a: ${mode}`);
    
    if (window.showMessage) {
        window.showMessage(`Vista cambiada a ${mode === 'grid' ? 'cuadrícula' : 'lista'} ૮₍ ´• ˕ •` ₎ა`, 'success');
    }
}

// Manejar cambio de ordenamiento
function handleSortChange() {
    const sortSelect = document.getElementById('sort-select');
    const sortValue = sortSelect.value;
    const [field, order] = sortValue.split('-');
    
    console.log(`🔄 Ordenando por: ${field} (${order})`);
    
    // Mostrar indicador de carga
    const productsGrid = document.getElementById('products-grid');
    if (productsGrid) {
        productsGrid.style.opacity = '0.7';
    }
    
    setTimeout(() => {
        if (window.advancedFilters && window.advancedFilters.applySorting) {
            window.advancedFilters.sortBy = field;
            window.advancedFilters.sortOrder = order;
            window.advancedFilters.applySorting();
            window.advancedFilters.renderFilteredProducts();
        } else {
            // Fallback simple
            sortProductsSimple(field, order);
        }
        
        // Restaurar opacidad
        if (productsGrid) {
            productsGrid.style.opacity = '1';
        }
        
        // Mensaje de confirmación
        const sortNames = {
            'name-asc': 'nombre A-Z',
            'name-desc': 'nombre Z-A',
            'price-asc': 'precio menor a mayor',
            'price-desc': 'precio mayor a menor',
            'rating-desc': 'mejor calificación',
            'rating-asc': 'menor calificación'
        };
        
        if (window.showMessage) {
            window.showMessage(`Ordenado por ${sortNames[sortValue]} ૮₍ ´• ˕ •` ₎ა`, 'success');
        }
    }, 200);
}

// Ordenamiento mejorado con calificaciones reales
function sortProductsSimple(field, order) {
    const productsGrid = document.getElementById('products-grid');
    const productCards = Array.from(productsGrid.querySelectorAll('.product-card:not([style*="display: none"])'));
    
    // Asignar calificaciones fijas a productos para consistencia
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
    
    productCards.sort((a, b) => {
        let aValue, bValue;
        
        if (field === 'name') {
            aValue = a.querySelector('h3').textContent.toLowerCase();
            bValue = b.querySelector('h3').textContent.toLowerCase();
        } else if (field === 'price') {
            aValue = parseFloat(a.querySelector('.product-price').textContent.replace('$', ''));
            bValue = parseFloat(b.querySelector('.product-price').textContent.replace('$', ''));
        } else if (field === 'rating') {
            const aName = a.querySelector('h3').textContent.toLowerCase();
            const bName = b.querySelector('h3').textContent.toLowerCase();
            
            // Buscar calificación por nombre del producto
            aValue = 4.0; // Default
            bValue = 4.0; // Default
            
            for (const [key, rating] of Object.entries(productRatings)) {
                if (aName.includes(key)) aValue = rating;
                if (bName.includes(key)) bValue = rating;
            }
        }
        
        if (order === 'asc') {
            return aValue > bValue ? 1 : -1;
        } else {
            return aValue < bValue ? 1 : -1;
        }
    });
    
    // Re-insertar productos ordenados con animación
    productCards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.6s ease ${index * 0.1}s forwards`;
        productsGrid.appendChild(card);
    });
    
    console.log(`🔄 Productos ordenados por ${field} (${order})`);
}

// Cerrar filtros al hacer clic fuera
document.addEventListener('click', function(e) {
    const sidebar = document.getElementById('filters-sidebar');
    const toggleBtn = document.querySelector('.filters-toggle-btn');
    
    if (sidebar && sidebar.classList.contains('open') && 
        !sidebar.contains(e.target) && 
        !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('open');
        toggleBtn.classList.remove('active');
        toggleBtn.innerHTML = '<i class="fas fa-filter"></i> Filtros';
    }
});

// Export functions for global use
window.scrollToProducts = scrollToProducts;
// window.performSearch is now handled by unified-search-system.js
window.scrollToTop = scrollToTop;
window.showMessage = showMessage;
window.debugProducts = debugProducts;
window.toggleFilters = toggleFilters;
window.changeViewMode = changeViewMode;
window.handleSortChange = handleSortChange;
window.sortProductsSimple = sortProductsSimple;ductsSimple;
window.filterByCategory = filterByCategory;
window.updateActiveTab = updateActiveTab;
window.applyProductFilter = applyProductFilter;
window.updateProductCount = updateProductCount;// 
Header scroll effect
function initializeHeaderScrollEffect() {
    const header = document.querySelector('.header');
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add scrolled class when scrolling down
        if (scrollTop > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScrollTop = scrollTop;
    });
}

// Update the DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    // Add mobile menu functionality
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileMenu);
    }
    
    // Add contact form handler
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
    
    // Initialize header functionality
    initializeHeaderSearch();
    initializeNavigation();
    initializeHeaderScrollEffect();
    
    // Add scroll animations
    setTimeout(addScrollAnimations, 500);
    
    // Add floating buttons
    addFloatingCartButton();
    addBackToTopButton();
    
    // Add subtle effects
    addSubtleCursor();
    
    // Initialize lazy loading
    lazyLoadImages();
    
    console.log('NekoMori! initialized successfully! ૮₍ ´• ˕ •` ₎ა');
});

// Export additional functions
window.updateCartCount = updateCartCount;
window.performHeaderSearch = performHeaderSearch;// Promoti
on Banner Management
function showPromoBanner() {
    const promoBanner = document.getElementById('promo-banner');
    if (promoBanner && !localStorage.getItem('promo-banner-hidden')) {
        promoBanner.style.display = 'block';
        document.body.classList.add('promo-active');
    }
}

// BANNER FUNCTIONS - DEFINITIVE VERSION
function hidePromoBanner() {
    const banner = document.getElementById('promo-banner');
    if (banner) {
        banner.style.display = 'none';
        document.body.classList.remove('promo-active');
        localStorage.setItem('promo-banner-hidden', 'true');
    }
}

function showPromoBanner() {
    const banner = document.getElementById('promo-banner');
    if (banner && !localStorage.getItem('promo-banner-hidden')) {
        banner.style.display = 'block';
        document.body.classList.add('promo-active');
    }
}

// IMMEDIATE GLOBAL ASSIGNMENT
window.hidePromoBanner = function() {
    const banner = document.getElementById('promo-banner');
    if (banner) {
        banner.style.display = 'none';
        document.body.classList.remove('promo-active');
        localStorage.setItem('promo-banner-hidden', 'true');
    }
};

window.showPromoBanner = function() {
    const banner = document.getElementById('promo-banner');
    if (banner && !localStorage.getItem('promo-banner-hidden')) {
        banner.style.display = 'block';
        document.body.classList.add('promo-active');
    }
};

// Initialize banner
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (!localStorage.getItem('promo-banner-hidden')) {
            const banner = document.getElementById('promo-banner');
            if (banner) {
                banner.style.display = 'block';
                document.body.classList.add('promo-active');
            }
        }
    }, 2000);
});