/**
 * NekoMori Cart Fix
 * Corrige problemas del carrito que muestra productos no agregados
 */

console.log('🛒 Cargando fix del carrito...');

class CartFix {
    constructor() {
        this.init();
    }

    init() {
        console.log('🔧 Inicializando fix del carrito...');
        
        // Limpiar carrito al cargar la página si hay datos corruptos
        this.cleanCorruptedCart();
        
        // Interceptar funciones del carrito
        this.interceptCartFunctions();
        
        // Verificar estado del carrito cada 5 segundos
        this.startCartMonitoring();
        
        console.log('✅ Fix del carrito inicializado');
    }

    cleanCorruptedCart() {
        try {
            // Obtener carrito actual
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            console.log('🔍 Verificando carrito actual:', cart);
            
            // Si el carrito tiene datos pero no hay productos válidos, limpiarlo
            if (cart.length > 0) {
                const validProducts = cart.filter(item => {
                    // Verificar que el item tenga las propiedades necesarias
                    return item && 
                           typeof item.id !== 'undefined' && 
                           item.name && 
                           typeof item.price === 'number' && 
                           item.quantity > 0;
                });
                
                if (validProducts.length !== cart.length) {
                    console.log('🧹 Limpiando productos inválidos del carrito');
                    localStorage.setItem('nekomori-cart', JSON.stringify(validProducts));
                    
                    // Actualizar variable global si existe
                    if (window.cart) {
                        window.cart = validProducts;
                    }
                }
            }
            
            // Verificar si hay productos fantasma (que aparecen sin haber sido agregados)
            this.checkForPhantomProducts();
            
        } catch (error) {
            console.error('❌ Error limpiando carrito:', error);
            // En caso de error, limpiar completamente
            localStorage.removeItem('nekomori-cart');
            if (window.cart) {
                window.cart = [];
            }
        }
    }

    checkForPhantomProducts() {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            if (cart.length > 0) {
                console.log('👻 Verificando productos fantasma...');
                
                // Lista de productos válidos (IDs que realmente existen)
                const validProductIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
                
                // Filtrar solo productos válidos
                const validCart = cart.filter(item => {
                    const isValid = validProductIds.includes(parseInt(item.id));
                    if (!isValid) {
                        console.log('👻 Producto fantasma detectado:', item);
                    }
                    return isValid;
                });
                
                if (validCart.length !== cart.length) {
                    console.log('🧹 Eliminando productos fantasma');
                    localStorage.setItem('nekomori-cart', JSON.stringify(validCart));
                    
                    if (window.cart) {
                        window.cart = validCart;
                    }
                    
                    // Actualizar UI
                    if (window.updateCartUI) {
                        window.updateCartUI();
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error verificando productos fantasma:', error);
        }
    }

    interceptCartFunctions() {
        // Interceptar addToCart para validar
        const originalAddToCart = window.addToCart;
        
        window.addToCart = (productId) => {
            console.log('🛒 Interceptando addToCart:', productId);
            
            // Validar que el producto existe
            if (!this.validateProduct(productId)) {
                console.error('❌ Producto inválido:', productId);
                this.showMessage('Error: Producto no válido', 'error');
                return;
            }
            
            // Llamar función original
            if (originalAddToCart) {
                originalAddToCart(productId);
            } else {
                this.addToCartSafe(productId);
            }
        };

        // Interceptar updateCartUI para validar
        const originalUpdateCartUI = window.updateCartUI;
        
        window.updateCartUI = () => {
            console.log('🔄 Interceptando updateCartUI');
            
            // Limpiar carrito antes de actualizar UI
            this.cleanCorruptedCart();
            
            // Llamar función original
            if (originalUpdateCartUI) {
                originalUpdateCartUI();
            } else {
                this.updateCartUISafe();
            }
        };
    }

    validateProduct(productId) {
        // Verificar que el ID es válido
        if (!productId || isNaN(productId)) {
            return false;
        }
        
        // Verificar que el producto existe en el DOM
        const productCard = document.querySelector(`[onclick*="addToCart(${productId})"]`);
        if (!productCard) {
            console.warn('⚠️ Producto no encontrado en DOM:', productId);
            return false;
        }
        
        return true;
    }

    addToCartSafe(productId) {
        console.log('🛒 Agregando producto de forma segura:', productId);
        
        try {
            // Obtener información del producto desde el DOM
            const productCard = document.querySelector(`[onclick*="addToCart(${productId})"]`)?.closest('.product-card');
            
            if (!productCard) {
                throw new Error('Producto no encontrado');
            }
            
            const product = {
                id: parseInt(productId),
                name: productCard.querySelector('h3')?.textContent || 'Producto',
                price: parseFloat(productCard.querySelector('.product-price')?.textContent.replace('$', '') || '0'),
                image: productCard.querySelector('.product-image img')?.src || '📦',
                category: productCard.getAttribute('data-category') || 'otros'
            };
            
            // Obtener carrito actual
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            // Verificar si ya existe
            const existingItem = cart.find(item => item.id === product.id);
            
            if (existingItem) {
                existingItem.quantity += 1;
                this.showMessage(`${product.name} - Cantidad: ${existingItem.quantity}`, 'success');
            } else {
                cart.push({
                    ...product,
                    quantity: 1
                });
                this.showMessage(`${product.name} agregado al carrito`, 'success');
            }
            
            // Guardar carrito
            localStorage.setItem('nekomori-cart', JSON.stringify(cart));
            
            // Actualizar variable global
            if (window.cart) {
                window.cart = cart;
            }
            
            // Actualizar UI
            this.updateCartUISafe();
            
        } catch (error) {
            console.error('❌ Error agregando producto:', error);
            this.showMessage('Error agregando producto', 'error');
        }
    }

    updateCartUISafe() {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
            
            console.log('🔄 Actualizando UI del carrito:', { itemCount, cartLength: cart.length });
            
            // Actualizar contador en header
            const cartCountElement = document.querySelector('.cart-count');
            if (cartCountElement) {
                cartCountElement.textContent = itemCount;
                cartCountElement.style.display = itemCount > 0 ? 'flex' : 'none';
            }
            
            // Actualizar botón de carrito
            const cartBtn = document.getElementById('cart-btn');
            if (cartBtn) {
                const cartSpan = cartBtn.querySelector('span:not(.cart-count)');
                if (cartSpan) {
                    cartSpan.textContent = itemCount > 0 ? `Carrito (${itemCount})` : 'Carrito';
                }
            }
            
        } catch (error) {
            console.error('❌ Error actualizando UI del carrito:', error);
        }
    }

    startCartMonitoring() {
        // Verificar carrito cada 5 segundos
        setInterval(() => {
            this.monitorCart();
        }, 5000);
    }

    monitorCart() {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            // Verificar si hay cambios sospechosos
            if (cart.length > 0) {
                const suspiciousItems = cart.filter(item => {
                    return !item.id || !item.name || typeof item.price !== 'number' || item.quantity <= 0;
                });
                
                if (suspiciousItems.length > 0) {
                    console.warn('⚠️ Items sospechosos detectados en carrito:', suspiciousItems);
                    this.cleanCorruptedCart();
                }
            }
            
        } catch (error) {
            console.error('❌ Error monitoreando carrito:', error);
        }
    }

    showMessage(message, type = 'info') {
        // Crear mensaje flotante
        const messageEl = document.createElement('div');
        messageEl.className = `cart-message ${type}`;
        messageEl.textContent = message;
        
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff4444' : type === 'success' ? '#44ff44' : '#4444ff'};
            color: white;
            padding: 15px 20px;
            border-radius: 25px;
            font-weight: 600;
            z-index: 10001;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
        `;
        
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 3000);
    }

    // Función para limpiar completamente el carrito
    clearCartCompletely() {
        console.log('🧹 Limpiando carrito completamente...');
        
        // Limpiar localStorage
        localStorage.removeItem('nekomori-cart');
        
        // Limpiar variable global
        if (window.cart) {
            window.cart = [];
        }
        
        // Actualizar UI
        this.updateCartUISafe();
        
        this.showMessage('Carrito limpiado completamente', 'success');
    }

    // Función para mostrar estado del carrito
    showCartStatus() {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            console.log('📊 Estado del carrito:');
            console.log('- Items en localStorage:', cart.length);
            console.log('- Items en variable global:', window.cart ? window.cart.length : 'No definida');
            console.log('- Contenido:', cart);
            
            const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
            const total = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
            
            console.log('- Total items:', itemCount);
            console.log('- Total precio:', total.toFixed(2));
            
        } catch (error) {
            console.error('❌ Error mostrando estado del carrito:', error);
        }
    }
}

// Inicializar fix del carrito
document.addEventListener('DOMContentLoaded', () => {
    window.cartFix = new CartFix();
});

// También inicializar después de un delay
setTimeout(() => {
    if (!window.cartFix) {
        window.cartFix = new CartFix();
    }
}, 1000);

// Funciones globales para debugging
window.clearCartCompletely = () => window.cartFix?.clearCartCompletely();
window.showCartStatus = () => window.cartFix?.showCartStatus();

console.log('🛒 Fix del carrito cargado completamente');