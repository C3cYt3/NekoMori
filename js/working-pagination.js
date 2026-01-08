// Working Pagination System - Direct and Simple
console.log('📄 Loading Working Pagination System...');

(function() {
    let paginationActive = false;
    let productsPerPage = 9;
    let currentlyShown = 0;
    let totalProducts = 0;
    let allProductElements = [];
    
    function initWorkingPagination() {
        if (paginationActive) return;
        
        console.log('🌸 Starting working pagination...');
        
        // Get all product cards
        allProductElements = Array.from(document.querySelectorAll('.product-card'));
        totalProducts = allProductElements.length;
        
        console.log(`Found ${totalProducts} total products`);
        
        if (totalProducts === 0) {
            console.log('No products found, retrying...');
            setTimeout(initWorkingPagination, 1000);
            return;
        }
        
        // Hide all products initially
        allProductElements.forEach((product, index) => {
            if (index >= productsPerPage) {
                product.style.display = 'none';
                product.classList.add('paginated-hidden');
            } else {
                product.style.display = 'block';
                product.classList.remove('paginated-hidden');
            }
        });
        
        currentlyShown = Math.min(productsPerPage, totalProducts);
        
        // Create pagination UI
        createPaginationUI();
        
        // Update counters
        updateCounters();
        
        paginationActive = true;
        console.log(`✅ Pagination active - showing ${currentlyShown} of ${totalProducts} products`);
    }
    
    function createPaginationUI() {
        // Remove existing pagination
        const existing = document.getElementById('working-pagination');
        if (existing) existing.remove();
        
        const productsGrid = document.getElementById('products-grid');
        if (!productsGrid) return;
        
        const paginationHTML = `
            <div id="working-pagination" style="
                text-align: center;
                margin: 50px auto;
                padding: 30px;
                max-width: 700px;
            ">
                <div id="pagination-counter" style="
                    display: inline-flex;
                    align-items: center;
                    gap: 12px;
                    background: linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%);
                    padding: 18px 30px;
                    border-radius: 30px;
                    border: 3px solid #ffb6c1;
                    font-size: 18px;
                    color: #d63384;
                    font-weight: 700;
                    box-shadow: 0 6px 20px rgba(255, 182, 193, 0.3);
                    margin-bottom: 30px;
                ">
                    <span style="font-size: 22px;">🌸</span>
                    <span>Mostrando <span id="current-shown">${currentlyShown}</span> de <span id="total-count">${totalProducts}</span> productos kawaii</span>
                    <span style="font-size: 22px;">🌸</span>
                </div>
                
                <button id="load-more-working" onclick="loadMoreWorking()" style="
                    background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
                    border: none;
                    border-radius: 35px;
                    padding: 20px 45px;
                    font-size: 20px;
                    font-weight: 800;
                    color: white;
                    cursor: pointer;
                    transition: all 0.4s ease;
                    box-shadow: 0 8px 25px rgba(255, 105, 180, 0.5);
                    min-width: 350px;
                    position: relative;
                    overflow: hidden;
                " onmouseover="
                    this.style.transform='translateY(-5px) scale(1.08)'; 
                    this.style.boxShadow='0 15px 35px rgba(255, 105, 180, 0.7)';
                " onmouseout="
                    this.style.transform='translateY(0) scale(1)'; 
                    this.style.boxShadow='0 8px 25px rgba(255, 105, 180, 0.5)';
                ">
                    <span style="font-size: 24px; margin-right: 10px;">✨</span>
                    Cargar más productos kawaii
                    <span style="font-size: 24px; margin-left: 10px;">✨</span>
                </button>
                
                <div style="
                    margin-top: 30px;
                    display: flex;
                    justify-content: center;
                    gap: 20px;
                    font-size: 28px;
                    color: #ffb6c1;
                ">
                    <span>♡</span><span>♡</span><span>♡</span><span>♡</span><span>♡</span>
                </div>
            </div>
        `;
        
        productsGrid.insertAdjacentHTML('afterend', paginationHTML);
        
        // Hide button if all products are already shown
        updateLoadMoreButton();
    }
    
    function updateCounters() {
        // Update pagination counter
        const currentShownElement = document.getElementById('current-shown');
        if (currentShownElement) {
            currentShownElement.textContent = currentlyShown;
        }
        
        // Update existing counter in controls
        const showingCount = document.getElementById('showing-count');
        if (showingCount) {
            showingCount.textContent = currentlyShown;
        }
        
        const totalCount = document.getElementById('total-count');
        if (totalCount) {
            totalCount.textContent = totalProducts;
        }
    }
    
    function updateLoadMoreButton() {
        const button = document.getElementById('load-more-working');
        const pagination = document.getElementById('working-pagination');
        
        if (currentlyShown >= totalProducts) {
            if (pagination) {
                pagination.style.display = 'none';
            }
        } else {
            if (pagination) {
                pagination.style.display = 'block';
            }
        }
    }
    
    // Global function to load more products
    window.loadMoreWorking = function() {
        console.log('🌟 Loading more products...');
        
        const button = document.getElementById('load-more-working');
        if (!button) return;
        
        // Disable button and show loading
        button.disabled = true;
        button.innerHTML = `
            <span style="font-size: 24px; margin-right: 10px;">🌟</span>
            Cargando productos kawaii...
            <span style="font-size: 24px; margin-left: 10px;">🌟</span>
        `;
        
        setTimeout(() => {
            // Calculate how many products to show next
            const nextBatch = Math.min(productsPerPage, totalProducts - currentlyShown);
            
            // Show next batch of products
            for (let i = currentlyShown; i < currentlyShown + nextBatch; i++) {
                if (allProductElements[i]) {
                    allProductElements[i].style.display = 'block';
                    allProductElements[i].classList.remove('paginated-hidden');
                    
                    // Add fade-in animation
                    allProductElements[i].style.animation = `fadeInUp 0.8s ease-out ${(i - currentlyShown) * 0.1}s forwards`;
                }
            }
            
            // Update counters
            currentlyShown += nextBatch;
            updateCounters();
            
            // Restore button or hide if no more products
            if (currentlyShown >= totalProducts) {
                document.getElementById('working-pagination').style.display = 'none';
            } else {
                button.disabled = false;
                button.innerHTML = `
                    <span style="font-size: 24px; margin-right: 10px;">✨</span>
                    Cargar más productos kawaii
                    <span style="font-size: 24px; margin-left: 10px;">✨</span>
                `;
            }
            
            // Show success message
            if (window.showMessage) {
                window.showMessage(`✨ ${nextBatch} productos más cargados! ૮₍ ´• ˕ •` ₎ა`, 'success');
            }
            
            // Refresh view and sort systems if they exist
            if (window.viewAndSortSystem) {
                setTimeout(() => {
                    window.viewAndSortSystem.refresh();
                }, 500);
            }
            
            console.log(`✅ Loaded ${nextBatch} more products. Now showing ${currentlyShown} of ${totalProducts}`);
        }, 1000);
    };
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px) scale(0.9);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        .paginated-hidden {
            display: none !important;
        }
    `;
    document.head.appendChild(style);
    
    // Initialize with multiple attempts
    setTimeout(initWorkingPagination, 100);
    setTimeout(initWorkingPagination, 1000);
    setTimeout(initWorkingPagination, 2000);
    
    // Also try on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(initWorkingPagination, 500);
        });
    }
    
    console.log('📄 Working Pagination System loaded');
})();