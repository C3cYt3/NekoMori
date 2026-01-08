// NekoMori! Status Check Script - Actualizado ૮₍ ´• ˕ •` ₎ა
console.log('🔍 Checking NekoMori! website status...');

// Check if all required elements exist
function checkWebsiteStatus() {
    const checks = [];
    
    // Check HTML structure
    checks.push({
        name: 'Products Grid',
        element: document.getElementById('products-grid'),
        status: document.getElementById('products-grid') ? '✅' : '❌'
    });
    
    checks.push({
        name: 'Product Cards',
        element: document.querySelectorAll('.product-card'),
        status: document.querySelectorAll('.product-card').length > 0 ? `✅ (${document.querySelectorAll('.product-card').length})` : '❌'
    });
    
    checks.push({
        name: 'Category Tabs',
        element: document.querySelectorAll('.tab-btn'),
        status: document.querySelectorAll('.tab-btn').length > 0 ? `✅ (${document.querySelectorAll('.tab-btn').length})` : '❌'
    });
    
    checks.push({
        name: 'Sort Dropdown',
        element: document.getElementById('sort-select'),
        status: document.getElementById('sort-select') ? '✅' : '❌'
    });
    
    checks.push({
        name: 'View Mode Buttons',
        element: document.querySelectorAll('.view-btn'),
        status: document.querySelectorAll('.view-btn').length > 0 ? `✅ (${document.querySelectorAll('.view-btn').length})` : '❌'
    });
    
    checks.push({
        name: 'Admin Button',
        element: document.getElementById('admin-btn'),
        status: document.getElementById('admin-btn') ? '✅' : '❌'
    });
    
    // Check JavaScript functions from complete-system.js
    const functions = [
        'filterByCategory',
        'changeViewMode',
        'handleSortChange',
        'toggleFavorite',
        'addToCart'
    ];
    
    functions.forEach(funcName => {
        checks.push({
            name: `Function: ${funcName}`,
            element: window[funcName],
            status: typeof window[funcName] === 'function' ? '✅' : '❌'
        });
    });
    
    // Check system variables
    if (window.ALL_PRODUCTS) {
        checks.push({
            name: 'Products Data',
            element: window.ALL_PRODUCTS,
            status: Array.isArray(window.ALL_PRODUCTS) ? `✅ (${window.ALL_PRODUCTS.length} productos)` : '❌'
        });
    }
    
    // Check localStorage functionality
    try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        checks.push({
            name: 'LocalStorage',
            element: true,
            status: '✅'
        });
    } catch (e) {
        checks.push({
            name: 'LocalStorage',
            element: false,
            status: '❌'
        });
    }
    
    // Display results
    console.log('\n📊 NekoMori! Status Report:');
    console.log('================================');
    
    checks.forEach(check => {
        console.log(`${check.status} ${check.name}`);
    });
    
    const passedChecks = checks.filter(c => c.status.includes('✅')).length;
    const totalChecks = checks.length;
    
    console.log('================================');
    console.log(`📈 Overall Status: ${passedChecks}/${totalChecks} checks passed`);
    console.log(`📊 Success Rate: ${Math.round((passedChecks / totalChecks) * 100)}%`);
    
    if (passedChecks === totalChecks) {
        console.log('🎉 All systems operational! ૮₍ ´• ˕ •` ₎ა');
    } else {
        console.log('⚠️ Some issues detected. Check the details above.');
    }
    
    // Test specific functionality
    console.log('\n🧪 Testing Core Functions:');
    
    // Test filtering
    if (typeof window.filterByCategory === 'function') {
        console.log('✅ Filter system ready');
    } else {
        console.log('❌ Filter system not available');
    }
    
    // Test sorting
    if (typeof window.handleSortChange === 'function') {
        console.log('✅ Sort system ready');
    } else {
        console.log('❌ Sort system not available');
    }
    
    // Test favorites
    const favorites = JSON.parse(localStorage.getItem('nekomori-favorites') || '[]');
    console.log(`✅ Favorites system: ${favorites.length} items saved`);
    
    return {
        passed: passedChecks,
        total: totalChecks,
        percentage: Math.round((passedChecks / totalChecks) * 100),
        details: checks
    };
}

// Run check when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkWebsiteStatus);
} else {
    checkWebsiteStatus();
}

// Export for manual testing
window.checkWebsiteStatus = checkWebsiteStatus;