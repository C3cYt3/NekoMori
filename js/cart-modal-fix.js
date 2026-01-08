/**
 * NekoMori Cart Modal Fix
 * Corrige problemas del modal del carrito y permite múltiples items
 */

console.log('🛒 Cargando fix del modal del carrito...');

class CartModalFix {
    constructor() {
        this.init();
    }

    init() {
        console.log('🔧 Inicializando fix del modal del carrito...');
        
        // Interceptar función showCart
        this.interceptShowCart();
        
        // Interceptar función addToCart para permitir múltiples items
        this.interceptAddToCart();
        
        console.log('✅ Fix del modal del carrito inicializado');
    }

    interceptShowCart() {
        // Guardar función original si existe
        const originalShowCart = window.showCart;
        
        // Crear nueva función mejorada
        window.showCart = () => {
            console.log('🛒 Mostrando carrito mejorado...');
            this.showCartModal();
        };
        
        console.log('✅ Función showCart interceptada');
    }

    interceptAddToCart() {
        // Guardar función original si existe
        const originalAddToCart = window.addToCart;
        
        // Crear nueva función mejorada
        window.addToCart = (productId) => {
            console.log('🛒 Agregando producto mejorado:', productId);
            this.addToCartImproved(productId);
        };
        
        console.log('✅ Función addToCart interceptada');
    }

    addToCartImproved(productId) {
        try {
            // Obtener carrito actual
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            
            // Obtener información del producto
            const product = this.getProductInfo(productId);
            if (!product) {
                this.showMessage('Producto no encontrado', 'error');
                return;
            }
            
            // Verificar si ya existe en el carrito
            const existingItemIndex = cart.findIndex(item => item.id === parseInt(productId));
            
            if (existingItemIndex !== -1) {
                // Si existe, incrementar cantidad
                cart[existingItemIndex].quantity += 1;
                this.showMessage(`${product.name} - Cantidad: ${cart[existingItemIndex].quantity}`, 'success');
            } else {
                // Si no existe, agregar nuevo item
                cart.push({
                    id: parseInt(productId),
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    category: product.category,
                    quantity: 1
                });
                this.showMessage(`${product.name} agregado al carrito`, 'success');
            }
            
            // Guardar carrito
            localStorage.setItem('nekomori-cart', JSON.stringify(cart));
            
            // Actualizar variable global
            window.cart = cart;
            
            // Actualizar UI
            this.updateCartUI();
            
            // Animar botón del carrito
            this.animateCartButton();
            
        } catch (error) {
            console.error('❌ Error agregando producto:', error);
            this.showMessage('Error agregando producto', 'error');
        }
    }

    getProductInfo(productId) {
        // Buscar el producto en el DOM
        const productCard = document.querySelector(`[onclick*="addToCart(${productId})"]`)?.closest('.product-card');
        
        if (!productCard) {
            console.error('❌ Producto no encontrado en DOM:', productId);
            return null;
        }
        
        // Extraer información del producto
        const name = productCard.querySelector('h3')?.textContent || `Producto ${productId}`;
        const priceText = productCard.querySelector('.product-price')?.textContent || '$0.00';
        const price = parseFloat(priceText.replace('$', '')) || 0;
        const image = productCard.querySelector('.product-image img')?.src || '📦';
        const category = productCard.getAttribute('data-category') || 'otros';
        
        return {
            id: parseInt(productId),
            name: name,
            price: price,
            image: image,
            category: category
        };
    }

    updateCartUI() {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
            
            console.log('🔄 Actualizando UI del carrito:', { itemCount, cartLength: cart.length });
            
            // Actualizar contador en header
            const cartCountElements = document.querySelectorAll('.cart-count');
            cartCountElements.forEach(element => {
                element.textContent = itemCount;
                element.style.display = itemCount > 0 ? 'flex' : 'none';
            });
            
            // Actualizar texto del botón
            const cartBtn = document.getElementById('cart-btn');
            if (cartBtn) {
                const cartSpan = cartBtn.querySelector('span:not(.cart-count)');
                if (cartSpan) {
                    cartSpan.textContent = itemCount > 0 ? `Carrito (${itemCount})` : 'Carrito';
                }
            }
            
        } catch (error) {
            console.error('❌ Error actualizando UI:', error);
        }
    }

    showCartModal() {
        // Remover modal existente si hay uno
        const existingModal = document.querySelector('.cart-modal-overlay');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Obtener carrito actual
        let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
        
        console.log('🛒 Carrito actual:', cart);
        
        // Crear modal del carrito
        const cartModal = document.createElement('div');
        cartModal.className = 'cart-modal-overlay';
        cartModal.innerHTML = this.generateCartModalHTML(cart);
        
        // Agregar al DOM
        document.body.appendChild(cartModal);
        
        // Agregar event listeners
        this.setupCartModalEvents(cartModal);
        
        console.log('✅ Modal del carrito mostrado');
    }

    generateCartModalHTML(cart) {
        const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const shipping = subtotal > 50 ? 0 : 5.00;
        const finalTotal = subtotal + shipping;
        
        return `
            <div class="cart-modal-content">
                <div class="cart-header">
                    <h2><i class="fas fa-shopping-cart"></i> Mi Carrito (${itemCount} items)</h2>
                    <button class="cart-close">&times;</button>
                </div>
                <div class="cart-body">
                    <div id="cart-items" class="cart-items">
                        ${cart.length === 0 ? this.generateEmptyCartHTML() : this.generateCartItemsHTML(cart)}
                    </div>
                </div>
                <div class="cart-footer">
                    <div class="cart-total-section">
                        <div class="cart-total-line">
                            <span>Subtotal:</span>
                            <span>$${subtotal.toFixed(2)}</span>
                        </div>
                        <div class="cart-total-line">
                            <span>Envío:</span>
                            <span>${shipping === 0 ? 'Gratis' : '$' + shipping.toFixed(2)}</span>
                        </div>
                        <div class="cart-total-line final-total">
                            <span><strong>Total:</strong></span>
                            <span><strong>$${finalTotal.toFixed(2)}</strong></span>
                        </div>
                    </div>
                    <div class="cart-actions">
                        <button class="clear-cart-btn" onclick="cartModalFix.clearCart()">
                            <i class="fas fa-trash"></i> Vaciar Carrito
                        </button>
                        <button class="checkout-btn" onclick="cartModalFix.proceedToCheckout()">
                            <i class="fas fa-credit-card"></i> Proceder al Pago
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    generateEmptyCartHTML() {
        return `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Tu carrito está vacío</h3>
                <p>Agrega algunos productos kawaii para comenzar tu compra ♡</p>
                <button class="browse-products-btn" onclick="cartModalFix.closeModal(); document.getElementById('products').scrollIntoView({behavior: 'smooth'});">
                    <i class="fas fa-sparkles"></i> Explorar Productos
                </button>
            </div>
        `;
    }

    generateCartItemsHTML(cart) {
        return cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div class="cart-item-placeholder" style="display: none;">📦</div>
                </div>
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">$${item.price.toFixed(2)} c/u</p>
                    <p class="cart-item-category">${this.getCategoryName(item.category)}</p>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn" onclick="cartModalFix.updateQuantity(${item.id}, ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="cartModalFix.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
                <button class="remove-item" onclick="cartModalFix.removeFromCart(${item.id})" title="Eliminar producto">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    setupCartModalEvents(modal) {
        // Botón de cerrar
        const closeBtn = modal.querySelector('.cart-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
        }
        
        // Click fuera del modal
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
        
        // Tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.parentNode) {
                this.closeModal();
            }
        });
    }

    closeModal() {
        const modal = document.querySelector('.cart-modal-overlay');
        if (modal) {
            modal.remove();
        }
    }

    updateQuantity(productId, newQuantity) {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            const itemIndex = cart.findIndex(item => item.id === parseInt(productId));
            
            if (itemIndex !== -1) {
                if (newQuantity <= 0) {
                    // Remover item si cantidad es 0 o menor
                    const removedItem = cart[itemIndex];
                    cart.splice(itemIndex, 1);
                    this.showMessage(`${removedItem.name} eliminado del carrito`, 'success');
                } else {
                    // Actualizar cantidad
                    cart[itemIndex].quantity = newQuantity;
                    this.showMessage('Cantidad actualizada', 'success');
                }
                
                // Guardar y actualizar
                localStorage.setItem('nekomori-cart', JSON.stringify(cart));
                window.cart = cart;
                this.updateCartUI();
                
                // Actualizar modal
                this.showCartModal();
            }
            
        } catch (error) {
            console.error('❌ Error actualizando cantidad:', error);
            this.showMessage('Error actualizando cantidad', 'error');
        }
    }

    removeFromCart(productId) {
        try {
            let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
            const itemIndex = cart.findIndex(item => item.id === parseInt(productId));
            
            if (itemIndex !== -1) {
                const removedItem = cart[itemIndex];
                cart.splice(itemIndex, 1);
                
                // Guardar y actualizar
                localStorage.setItem('nekomori-cart', JSON.stringify(cart));
                window.cart = cart;
                this.updateCartUI();
                
                // Actualizar modal
                this.showCartModal();
                
                this.showMessage(`${removedItem.name} eliminado del carrito`, 'success');
            }
            
        } catch (error) {
            console.error('❌ Error removiendo producto:', error);
            this.showMessage('Error removiendo producto', 'error');
        }
    }

    clearCart() {
        if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
            localStorage.setItem('nekomori-cart', JSON.stringify([]));
            window.cart = [];
            this.updateCartUI();
            this.showCartModal();
            this.showMessage('Carrito vaciado', 'success');
        }
    }

    proceedToCheckout() {
        let cart = JSON.parse(localStorage.getItem('nekomori-cart') || '[]');
        
        if (cart.length === 0) {
            this.showMessage('Tu carrito está vacío', 'error');
            return;
        }
        
        this.showMessage('Función de checkout en desarrollo', 'info');
        console.log('🛒 Procediendo al checkout con:', cart);
    }

    getCategoryName(category) {
        const categoryNames = {
            'manga': 'Manga',
            'comics': 'Comics',
            'music': 'Música',
            'otros': 'Otros'
        };
        return categoryNames[category] || 'Producto';
    }

    animateCartButton() {
        const cartBtn = document.getElementById('cart-btn');
        if (cartBtn) {
            cartBtn.style.animation = 'bounce 0.6s ease';
            setTimeout(() => {
                cartBtn.style.animation = '';
            }, 600);
        }
    }

    showMessage(message, type = 'info') {
        const messageEl = document.createElement('div');
        messageEl.className = `cart-message ${type}`;
        messageEl.textContent = message;
        
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            info: '#2196F3'
        };
        
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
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
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.cartModalFix = new CartModalFix();
});

// También inicializar después de un delay
setTimeout(() => {
    if (!window.cartModalFix) {
        window.cartModalFix = new CartModalFix();
    }
}, 1000);

console.log('🛒 Fix del modal del carrito cargado completamente');