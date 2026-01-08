// NEKOMORI! PERFORMANCE OPTIMIZATIONS
// Lazy loading, caching, and performance improvements

// Image Lazy Loading System
class LazyImageLoader {
    constructor() {
        this.imageObserver = null;
        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries, observer) => {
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
        }
        
        this.observeImages();
    }

    observeImages() {
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => {
            if (this.imageObserver) {
                this.imageObserver.observe(img);
            } else {
                // Fallback for browsers without IntersectionObserver
                this.loadImage(img);
            }
        });
    }

    loadImage(img) {
        const src = img.getAttribute('data-src');
        if (!src) return;

        img.src = src;
        img.removeAttribute('data-src');
        img.classList.add('loaded');
    }

    // Method to add new images to observation
    observeNewImages() {
        this.observeImages();
    }
}

// Product Cache System
class ProductCache {
    constructor() {
        this.cache = new Map();
        this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
        this.init();
    }

    init() {
        // Load cache from localStorage
        this.loadFromStorage();
        
        // Clean expired cache every minute
        setInterval(() => {
            this.cleanExpiredCache();
        }, 60000);
    }

    set(key, data) {
        const cacheItem = {
            data: data,
            timestamp: Date.now(),
            expires: Date.now() + this.cacheExpiry
        };
        
        this.cache.set(key, cacheItem);
        this.saveToStorage();
    }

    get(key) {
        const cacheItem = this.cache.get(key);
        
        if (!cacheItem) return null;
        
        if (Date.now() > cacheItem.expires) {
            this.cache.delete(key);
            this.saveToStorage();
            return null;
        }
        
        return cacheItem.data;
    }

    has(key) {
        const cacheItem = this.cache.get(key);
        return cacheItem && Date.now() <= cacheItem.expires;
    }

    clear() {
        this.cache.clear();
        localStorage.removeItem('nekomori-product-cache');
    }

    cleanExpiredCache() {
        const now = Date.now();
        let hasExpired = false;
        
        for (const [key, item] of this.cache.entries()) {
            if (now > item.expires) {
                this.cache.delete(key);
                hasExpired = true;
            }
        }
        
        if (hasExpired) {
            this.saveToStorage();
        }
    }

    saveToStorage() {
        try {
            const cacheData = Array.from(this.cache.entries());
            localStorage.setItem('nekomori-product-cache', JSON.stringify(cacheData));
        } catch (error) {
            console.warn('Failed to save cache to localStorage:', error);
        }
    }

    loadFromStorage() {
        try {
            const cacheData = localStorage.getItem('nekomori-product-cache');
            if (cacheData) {
                const parsedData = JSON.parse(cacheData);
                this.cache = new Map(parsedData);
                this.cleanExpiredCache();
            }
        } catch (error) {
            console.warn('Failed to load cache from localStorage:', error);
            this.cache = new Map();
        }
    }
}

// Virtual Scrolling for Large Product Lists
class VirtualScroller {
    constructor(container, itemHeight = 400, bufferSize = 5) {
        this.container = container;
        this.itemHeight = itemHeight;
        this.bufferSize = bufferSize;
        this.items = [];
        this.visibleItems = [];
        this.scrollTop = 0;
        this.containerHeight = 0;
        this.init();
    }

    init() {
        this.container.style.position = 'relative';
        this.container.style.overflow = 'auto';
        
        this.container.addEventListener('scroll', () => {
            this.handleScroll();
        });
        
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        this.handleResize();
    }

    setItems(items) {
        this.items = items;
        this.render();
    }

    handleScroll() {
        this.scrollTop = this.container.scrollTop;
        this.render();
    }

    handleResize() {
        this.containerHeight = this.container.clientHeight;
        this.render();
    }

    render() {
        if (this.items.length === 0) return;

        const startIndex = Math.floor(this.scrollTop / this.itemHeight);
        const endIndex = Math.min(
            startIndex + Math.ceil(this.containerHeight / this.itemHeight) + this.bufferSize,
            this.items.length
        );

        const visibleStartIndex = Math.max(0, startIndex - this.bufferSize);
        const visibleEndIndex = Math.min(endIndex + this.bufferSize, this.items.length);

        // Clear container
        this.container.innerHTML = '';

        // Create spacer for items before visible area
        if (visibleStartIndex > 0) {
            const topSpacer = document.createElement('div');
            topSpacer.style.height = `${visibleStartIndex * this.itemHeight}px`;
            this.container.appendChild(topSpacer);
        }

        // Render visible items
        for (let i = visibleStartIndex; i < visibleEndIndex; i++) {
            const item = this.items[i];
            const element = this.createItemElement(item, i);
            this.container.appendChild(element);
        }

        // Create spacer for items after visible area
        if (visibleEndIndex < this.items.length) {
            const bottomSpacer = document.createElement('div');
            bottomSpacer.style.height = `${(this.items.length - visibleEndIndex) * this.itemHeight}px`;
            this.container.appendChild(bottomSpacer);
        }
    }

    createItemElement(item, index) {
        // This should be overridden by the implementation
        const element = document.createElement('div');
        element.style.height = `${this.itemHeight}px`;
        element.textContent = `Item ${index}`;
        return element;
    }
}

// Performance Monitor
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            pageLoadTime: 0,
            renderTime: 0,
            searchTime: 0,
            imageLoadTime: 0
        };
        this.init();
    }

    init() {
        // Monitor page load time
        window.addEventListener('load', () => {
            this.metrics.pageLoadTime = performance.now();
            this.logMetric('Page Load Time', this.metrics.pageLoadTime);
        });

        // Monitor render performance
        this.observeRenderPerformance();
    }

    startTimer(name) {
        this[`${name}StartTime`] = performance.now();
    }

    endTimer(name) {
        const startTime = this[`${name}StartTime`];
        if (startTime) {
            const duration = performance.now() - startTime;
            this.metrics[name] = duration;
            this.logMetric(name, duration);
            return duration;
        }
        return 0;
    }

    logMetric(name, value) {
        if (window.console && console.log) {
            console.log(`📊 ${name}: ${value.toFixed(2)}ms`);
        }
    }

    observeRenderPerformance() {
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    if (entry.entryType === 'measure') {
                        this.logMetric(entry.name, entry.duration);
                    }
                });
            });
            
            observer.observe({ entryTypes: ['measure'] });
        }
    }

    measureRender(callback, name = 'render') {
        performance.mark(`${name}-start`);
        const result = callback();
        performance.mark(`${name}-end`);
        performance.measure(name, `${name}-start`, `${name}-end`);
        return result;
    }

    getMetrics() {
        return { ...this.metrics };
    }
}

// Debounce utility for search and scroll events
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

// Throttle utility for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Preload critical resources
class ResourcePreloader {
    constructor() {
        this.preloadedImages = new Set();
        this.preloadedScripts = new Set();
    }

    preloadImage(src) {
        if (this.preloadedImages.has(src)) return Promise.resolve();
        
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.preloadedImages.add(src);
                resolve(img);
            };
            img.onerror = reject;
            img.src = src;
        });
    }

    preloadImages(srcs) {
        return Promise.all(srcs.map(src => this.preloadImage(src)));
    }

    preloadScript(src) {
        if (this.preloadedScripts.has(src)) return Promise.resolve();
        
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.onload = () => {
                this.preloadedScripts.add(src);
                resolve();
            };
            script.onerror = reject;
            script.src = src;
            document.head.appendChild(script);
        });
    }

    preloadCriticalResources() {
        // Preload hero images and featured product images
        const criticalImages = [
            // Add critical image URLs here
        ];
        
        if (criticalImages.length > 0) {
            this.preloadImages(criticalImages).then(() => {
                console.log('✅ Critical images preloaded');
            }).catch(error => {
                console.warn('⚠️ Failed to preload some critical images:', error);
            });
        }
    }
}

// Initialize performance optimizations
document.addEventListener('DOMContentLoaded', function() {
    // Initialize lazy loading
    window.lazyImageLoader = new LazyImageLoader();
    
    // Initialize product cache
    window.productCache = new ProductCache();
    
    // Initialize performance monitor
    window.performanceMonitor = new PerformanceMonitor();
    
    // Initialize resource preloader
    window.resourcePreloader = new ResourcePreloader();
    window.resourcePreloader.preloadCriticalResources();
    
    // Optimize search with debouncing
    const searchInput = document.getElementById('header-search-input');
    if (searchInput && window.performSearch) {
        const debouncedSearch = debounce(() => {
            window.performanceMonitor.startTimer('searchTime');
            window.performSearch();
            window.performanceMonitor.endTimer('searchTime');
        }, 300);
        
        searchInput.addEventListener('input', debouncedSearch);
    }
    
    // Optimize scroll events with throttling
    const throttledScroll = throttle(() => {
        // Handle scroll optimizations
        window.lazyImageLoader.observeNewImages();
    }, 100);
    
    window.addEventListener('scroll', throttledScroll);
    
    console.log('🚀 Performance optimizations loaded successfully!');
});

// Export utilities
window.debounce = debounce;
window.throttle = throttle;
window.LazyImageLoader = LazyImageLoader;
window.ProductCache = ProductCache;
window.VirtualScroller = VirtualScroller;
window.PerformanceMonitor = PerformanceMonitor;
window.ResourcePreloader = ResourcePreloader;