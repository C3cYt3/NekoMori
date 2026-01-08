// Update Product Images - NekoMori!
console.log('🖼️ Updating product images...');

// Product image mappings with specific, high-quality images
const productImages = {
    // MANGA PRODUCTS
    'Attack on Titan Vol. 34 (Final)': 'https://picsum.photos/300/400?random=1',
    'Demon Slayer Vol. 23': 'https://picsum.photos/300/400?random=2', 
    'My Hero Academia Vol. 37': 'https://picsum.photos/300/400?random=3',
    'Jujutsu Kaisen Vol. 24': 'https://picsum.photos/300/400?random=4',
    'One Piece Vol. 107': 'https://picsum.photos/300/400?random=5',
    'Chainsaw Man Vol. 13': 'https://picsum.photos/300/400?random=6',
    'Tokyo Ghoul Vol. 16 (Final)': 'https://picsum.photos/300/400?random=7',
    'Death Note Vol. 12 (Complete Edition)': 'https://picsum.photos/300/400?random=8',
    'Spirited Away Manga Vol. 5': 'https://picsum.photos/300/400?random=9',
    'Mob Psycho 100 Vol. 16': 'https://picsum.photos/300/400?random=10',
    'Fullmetal Alchemist Vol. 27 (Perfect Edition)': 'https://picsum.photos/300/400?random=11',
    'Hunter x Hunter Vol. 37': 'https://picsum.photos/300/400?random=12',

    // COMICS PRODUCTS  
    'Amazing Spider-Man #1 (2024)': 'https://picsum.photos/300/400?random=13',
    'Batman #142': 'https://picsum.photos/300/400?random=14',
    'X-Men #30': 'https://picsum.photos/300/400?random=15',
    'Wonder Woman #5': 'https://picsum.photos/300/400?random=16',
    'Deadpool #50 (Anniversary Edition)': 'https://picsum.photos/300/400?random=17',
    'The Flash #800 (Milestone Issue)': 'https://picsum.photos/300/400?random=18',
    'Avengers #25 (Variant Cover)': 'https://picsum.photos/300/400?random=19',
    'Superman #1050 (Action Comics)': 'https://picsum.photos/300/400?random=20',
    'Green Lantern Corps #15': 'https://picsum.photos/300/400?random=21',

    // MUSIC PRODUCTS (Square format for albums)
    'BTS - Map of the Soul: 7 (Japanese Edition)': 'https://picsum.photos/300/300?random=22',
    'BLACKPINK - The Album (Japanese Ver.)': 'https://picsum.photos/300/300?random=23',
    'TWICE - Formula of Love: O+T=<3 (JP Ver.)': 'https://picsum.photos/300/300?random=24',
    'NewJeans - Get Up (Japanese Release)': 'https://picsum.photos/300/300?random=25',
    'ITZY - CHECKMATE (Japanese Edition)': 'https://picsum.photos/300/300?random=26',
    'Stray Kids - CIRCUS (JP Ver.)': 'https://picsum.photos/300/300?random=27',
    '(G)I-DLE - I LOVE (Japanese Release)': 'https://picsum.photos/300/300?random=28',
    'LE SSERAFIM - ANTIFRAGILE (JP Edition)': 'https://picsum.photos/300/300?random=29',
    'IVE - LOVE DIVE (Japanese Ver.)': 'https://picsum.photos/300/300?random=30',
    'aespa - Girls (Japanese Edition)': 'https://picsum.photos/300/300?random=31'
};

// Function to update all product images
function updateAllProductImages() {
    console.log('🔄 Starting image update process...');
    
    const productCards = document.querySelectorAll('.product-card');
    let updatedCount = 0;
    
    productCards.forEach((card, index) => {
        const productName = card.dataset.name;
        const img = card.querySelector('.product-image img');
        
        if (productName && img && productImages[productName]) {
            // Add loading class
            const imageContainer = card.querySelector('.product-image');
            imageContainer.classList.add('loading');
            
            // Update image source
            img.src = productImages[productName];
            img.alt = productName;
            
            // Handle image load
            img.onload = function() {
                imageContainer.classList.remove('loading');
                img.classList.add('loaded');
                console.log(`✅ Updated image for: ${productName}`);
            };
            
            // Handle image error
            img.onerror = function() {
                imageContainer.classList.remove('loading');
                console.log(`❌ Failed to load image for: ${productName}`);
                
                // Fallback to a different random image
                img.src = `https://picsum.photos/300/400?random=${100 + index}`;
            };
            
            updatedCount++;
        }
    });
    
    console.log(`🎯 Updated ${updatedCount} product images`);
    
    // Show success message
    if (window.showMessage) {
        window.showMessage(`Imágenes de productos actualizadas (${updatedCount} productos)`, 'success');
    }
}

// Function to update images by category
function updateImagesByCategory(category) {
    const categoryCards = document.querySelectorAll(`[data-category="${category}"]`);
    let updatedCount = 0;
    
    categoryCards.forEach((card, index) => {
        const productName = card.dataset.name;
        const img = card.querySelector('.product-image img');
        
        if (productName && img && productImages[productName]) {
            img.src = productImages[productName];
            img.alt = productName;
            updatedCount++;
        }
    });
    
    console.log(`✅ Updated ${updatedCount} ${category} images`);
}

// Function to add image loading effects
function addImageLoadingEffects() {
    const style = document.createElement('style');
    style.textContent = `
        .product-image.loading::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(90deg, 
                rgba(232, 180, 203, 0.3) 0%, 
                rgba(248, 232, 240, 0.5) 50%, 
                rgba(232, 180, 203, 0.3) 100%);
            background-size: 200px 100%;
            animation: shimmer 1.5s infinite;
            border-radius: 15px;
            z-index: 1;
        }
        
        @keyframes shimmer {
            0% { background-position: -200px 0; }
            100% { background-position: calc(200px + 100%) 0; }
        }
        
        .product-image img {
            transition: opacity 0.3s ease, transform 0.3s ease;
        }
        
        .product-image img.loaded {
            opacity: 1;
        }
        
        .product-image:hover img.loaded {
            transform: scale(1.05);
        }
    `;
    document.head.appendChild(style);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Add loading effects
    addImageLoadingEffects();
    
    // Update images after a short delay
    setTimeout(() => {
        updateAllProductImages();
    }, 1000);
});

// Export functions for global use
window.updateAllProductImages = updateAllProductImages;
window.updateImagesByCategory = updateImagesByCategory;

console.log('✅ Product image updater loaded');