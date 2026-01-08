// Image Manager for NekoMori! - Product Images Handler
console.log('🖼️ Loading Image Manager...');

class ImageManager {
    constructor() {
        this.imageCache = new Map();
        this.loadingImages = new Set();
        this.fallbackImages = {
            manga: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop&crop=center',
            comics: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?w=300&h=400&fit=crop&crop=center',
            music: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=center'
        };
    }

    // Initialize image loading and lazy loading
    initialize() {
        this.setupLazyLoading();
        this.setupImageErrorHandling();
        this.preloadVisibleImages();
        console.log('✅ Image Manager initialized');
    }

    // Setup lazy loading for images
    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImage(img);
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });

            // Observe all images with loading="lazy"
            document.querySelectorAll('img[loading="lazy"]').forEach(img => {
                imageObserver.observe(img);
            });
        } else {
            // Fallback for browsers without IntersectionObserver
            this.loadAllImages();
        }
    }

    // Setup error handling for images
    setupImageErrorHandling() {
        document.addEventListener('error', (e) => {
            if (e.target.tagName === 'IMG') {
                this.handleImageError(e.target);
            }
        }, true);
    }

    // Load image with caching
    async loadImage(img) {
        const src = img.src || img.dataset.src;
        if (!src || this.loadingImages.has(src)) return;

        this.loadingImages.add(src);

        try {
            // Check cache first
            if (this.imageCache.has(src)) {
                img.src = this.imageCache.get(src);
                this.addLoadedClass(img);
                return;
            }

            // Create new image to preload
            const newImg = new Image();
            newImg.onload = () => {
                this.imageCache.set(src, src);
                img.src = src;
                this.addLoadedClass(img);
                this.loadingImages.delete(src);
            };

            newImg.onerror = () => {
                this.handleImageError(img);
                this.loadingImages.delete(src);
            };

            newImg.src = src;

        } catch (error) {
            console.error('Error loading image:', error);
            this.handleImageError(img);
            this.loadingImages.delete(src);
        }
    }

    // Handle image loading errors
    handleImageError(img) {
        const productCard = img.closest('.product-card');
        const category = productCard?.dataset.category || 'manga';
        
        // Use fallback image based on category
        const fallbackSrc = this.fallbackImages[category];
        if (fallbackSrc && img.src !== fallbackSrc) {
            img.src = fallbackSrc;
            console.log(`🔄 Using fallback image for ${category} product`);
        } else {
            // Ultimate fallback - create a placeholder
            this.createPlaceholder(img);
        }
    }

    // Create a placeholder when all else fails
    createPlaceholder(img) {
        const productCard = img.closest('.product-card');
        const productName = productCard?.dataset.name || 'Product';
        const category = productCard?.dataset.category || 'product';
        
        // Create a canvas placeholder
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        
        // Draw placeholder
        ctx.fillStyle = '#E8B4CB';
        ctx.fillRect(0, 0, 300, 400);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('NekoMori!', 150, 180);
        
        ctx.font = '16px Arial';
        ctx.fillText(category.toUpperCase(), 150, 220);
        
        img.src = canvas.toDataURL();
        console.log(`🎨 Created placeholder for ${productName}`);
    }

    // Add loaded class for animations
    addLoadedClass(img) {
        img.classList.add('loaded');
        img.style.opacity = '1';
    }

    // Preload visible images immediately
    preloadVisibleImages() {
        const visibleImages = document.querySelectorAll('.product-image img');
        visibleImages.forEach((img, index) => {
            // Load first 6 images immediately
            if (index < 6) {
                setTimeout(() => this.loadImage(img), index * 100);
            }
        });
    }

    // Load all images (fallback)
    loadAllImages() {
        const allImages = document.querySelectorAll('.product-image img');
        allImages.forEach((img, index) => {
            setTimeout(() => this.loadImage(img), index * 50);
        });
    }

    // Update product image
    updateProductImage(productId, newImageUrl) {
        const productCard = document.querySelector(`[data-id="${productId}"]`);
        if (productCard) {
            const img = productCard.querySelector('.product-image img');
            if (img) {
                img.src = newImageUrl;
                this.imageCache.set(newImageUrl, newImageUrl);
            }
        }
    }

    // Get optimized image URL
    getOptimizedImageUrl(baseUrl, width = 300, height = 400, category = 'manga') {
        const params = new URLSearchParams({
            w: width,
            h: height,
            fit: 'crop',
            crop: 'center'
        });

        // Add category-specific optimizations
        if (category === 'music') {
            params.set('h', '300'); // Square for music albums
        }

        return `${baseUrl}?${params.toString()}`;
    }

    // Refresh all images
    refreshImages() {
        this.imageCache.clear();
        this.loadingImages.clear();
        this.preloadVisibleImages();
        console.log('🔄 Images refreshed');
    }
}

// Create global instance
const imageManager = new ImageManager();
window.imageManager = imageManager;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        imageManager.initialize();
    }, 500);
});

// Add CSS for image loading animations
const imageStyles = document.createElement('style');
imageStyles.textContent = `
    .product-image img {
        opacity: 0;
        transition: opacity 0.3s ease-in-out;
    }
    
    .product-image img.loaded {
        opacity: 1;
    }
    
    .product-image img[loading="lazy"] {
        background: linear-gradient(45deg, #E8B4CB, #F8E8F0);
    }
    
    @keyframes shimmer {
        0% { background-position: -200px 0; }
        100% { background-position: calc(200px + 100%) 0; }
    }
    
    .product-image.loading {
        background: linear-gradient(90deg, #E8B4CB 0px, #F8E8F0 40px, #E8B4CB 80px);
        background-size: 200px;
        animation: shimmer 1.5s infinite;
    }
`;
document.head.appendChild(imageStyles);

console.log('✅ Image Manager loaded successfully');