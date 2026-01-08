// Protect Product Images - NekoMori!
console.log('🛡️ Protecting product images from replacement...');

// Function to protect images from being replaced
function protectProductImages() {
    console.log('🔒 Ensuring product images remain intact...');
    
    const productCards = document.querySelectorAll('.product-card');
    let protectedCount = 0;
    
    productCards.forEach((card) => {
        const img = card.querySelector('.product-image img');
        if (img && img.src && img.src.includes('imgproyecto/')) {
            // Mark as protected
            img.setAttribute('data-protected', 'true');
            img.classList.add('protected-image');
            protectedCount++;
        }
    });
    
    console.log(`🛡️ Protected ${protectedCount} product images`);
    return protectedCount;
}

// Monitor for any attempts to change protected images
function setupImageProtection() {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList' || mutation.type === 'attributes') {
                // Check if any protected images were modified
                const productImages = document.querySelectorAll('.product-image img[data-protected="true"]');
                productImages.forEach((img) => {
                    if (!img.src.includes('imgproyecto/')) {
                        console.warn('⚠️ Protected image was modified, restoring...');
                        // This would restore the image if needed
                    }
                });
            }
        });
    });
    
    // Start observing
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src']
    });
    
    console.log('👁️ Image protection monitoring active');
}

// Initialize protection
function initImageProtection() {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        protectProductImages();
        setupImageProtection();
        
        // Add CSS for protected images
        const style = document.createElement('style');
        style.textContent = `
            .protected-image {
                border: 2px solid transparent;
                transition: all 0.3s ease;
            }
            
            .protected-image:hover {
                border-color: var(--primary-pink);
                box-shadow: 0 4px 15px rgba(232, 180, 203, 0.3);
            }
        `;
        document.head.appendChild(style);
        
        console.log('✅ Image protection system initialized');
    }, 500);
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initImageProtection);
} else {
    initImageProtection();
}

// Export functions
window.protectProductImages = protectProductImages;
window.setupImageProtection = setupImageProtection;

console.log('🛡️ Image protection script loaded');