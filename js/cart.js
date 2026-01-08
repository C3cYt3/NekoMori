// Shopping Cart Functionality for NekoMori!
console.log('Cargando sistema de carrito...');

let cart = JSON.parse(localStorage.getItem('nekomori-cart')) || [];

// Function to add item to cart
function addToCart(productId) {
    console.log('Adding product to cart:', productId);
    
    // Get product from the products array or HTML
    let product = null;
    if (window.getProductById) {
        product = window.getProductById(productId);
    }
    
    // If not found in products array, get from HTML
    if (!product) {
        const productCard = document.querySelector('button[onclick="addToCart(' + productId + ')"]')?.closest('.product-card');
        if (productCard) {
            product = {
                id: productId,
                name: productCard.querySelector('h3')?.textContent || 'Producto',
                price: parseFloat(productCard.querySelector('.product-price')?.textContent.replace('$', '') || '0'),
                image: productCard.querySelector('.product-image')?.textContent || '📦',
                category: productCard.getAttribute('data-category') || 'otros'
            };
        }
    }
    
    if (!product) {
        console.error('Product not found:', productId);
        if (window.showMessage) {
            window.showMessage('Producto no encontrado', 'error');
        }
        return;
    }

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        if (window.showMessage) {
            window.showMessage(product.name + ' - Cantidad: ' + existingItem.quantity, 'success');
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity: 1
        });
        if (window.showMessage) {
            window.showMessage(product.name + ' agregado al carrito', 'success');
        }
    }
    
    updateCartUI();
    saveCart();
    
    // Animate cart button
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        cartBtn.style.animation = 'bounce 0.6s ease';
        setTimeout(() => {
            cartBtn.style.animation = '';
        }, 600);
    }
}

// Function to remove item from cart
function removeFromCart(productId) {
    const item = cart.find(item => item.id === productId);
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    saveCart();
    if (window.showMessage && item) {
        window.showMessage(item.name + ' eliminado del carrito', 'success');
    }
}

// Function to update item quantity
function updateQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            updateCartUI();
            saveCart();
            if (window.showMessage) {
                window.showMessage('Cantidad actualizada', 'success');
            }
        }
    }
}

// Function to get cart total
function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Function to get cart item count
function getCartItemCount() {
    return cart.reduce((count, item) => count + item.quantity, 0);
}

// Function to update cart UI
function updateCartUI() {
    const itemCount = getCartItemCount();
    const total = getCartTotal();
    
    console.log('Updating cart UI:', { itemCount, total, cartLength: cart.length });
    
    // Update cart count in header
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = itemCount;
        cartCountElement.style.display = itemCount > 0 ? 'flex' : 'none';
    }
    
    // Update cart button text if exists
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        const cartSpan = cartBtn.querySelector('span:not(.cart-count)');
        if (cartSpan && itemCount > 0) {
            cartSpan.textContent = 'Carrito (' + itemCount + ')';
        }
    }
    
    // Update cart modal content if it exists
    const cartItems = document.getElementById('cart-items');
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<div class="empty-cart">' +
                '<i class="fas fa-shopping-cart" style="font-size: 3rem; color: var(--primary-pink); margin-bottom: 1rem; opacity: 0.7;"></i>' +
                '<h3>Tu carrito está vacío</h3>' +
                '<p>Agrega algunos productos para comenzar tu compra</p>' +
                '<button class="cta-button" onclick="document.querySelector(\'.cart-modal-overlay\')?.remove(); document.getElementById(\'products\').scrollIntoView({behavior: \'smooth\'});">' +
                'Explorar Productos' +
                '</button>' +
                '</div>';
        } else {
            cartItems.innerHTML = cart.map(item => 
                '<div class="cart-item" data-id="' + item.id + '">' +
                    '<div class="cart-item-image">' +
                        '<div style="font-size: 1.5rem; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">' + item.image + '</div>' +
                    '</div>' +
                    '<div class="cart-item-info">' +
                        '<h4>' + item.name + '</h4>' +
                        '<p class="cart-item-price">$' + item.price.toFixed(2) + ' c/u</p>' +
                        '<p class="cart-item-category">' + getCategoryName(item.category) + '</p>' +
                    '</div>' +
                    '<div class="cart-item-controls">' +
                        '<button class="quantity-btn" onclick="updateQuantity(' + item.id + ', ' + (item.quantity - 1) + ')" ' + (item.quantity <= 1 ? 'disabled' : '') + '>-</button>' +
                        '<span class="quantity">' + item.quantity + '</span>' +
                        '<button class="quantity-btn" onclick="updateQuantity(' + item.id + ', ' + (item.quantity + 1) + ')">+</button>' +
                    '</div>' +
                    '<div class="cart-item-total">' +
                        '$' + (item.price * item.quantity).toFixed(2) +
                    '</div>' +
                    '<button class="remove-item" onclick="removeFromCart(' + item.id + ')" title="Eliminar producto">' +
                        '<i class="fas fa-trash"></i>' +
                    '</button>' +
                '</div>'
            ).join('');
        }
    }
    
    // Update totals
    updateCartTotals();
}

// Function to update cart totals in modal
function updateCartTotals() {
    const subtotal = getCartTotal();
    const shipping = subtotal > 50 ? 0 : 5.00;
    const finalTotal = subtotal + shipping;
    
    const cartTotalElement = document.getElementById('cart-total');
    const cartShippingElement = document.getElementById('cart-shipping');
    const cartFinalTotalElement = document.getElementById('cart-final-total');
    
    if (cartTotalElement) cartTotalElement.textContent = '$' + subtotal.toFixed(2);
    if (cartShippingElement) {
        cartShippingElement.textContent = shipping === 0 ? 'Gratis' : '$' + shipping.toFixed(2);
    }
    if (cartFinalTotalElement) cartFinalTotalElement.textContent = '$' + finalTotal.toFixed(2);
}

// Function to show cart modal
function showCart() {
    // Remove existing cart modal if any
    const existingModal = document.querySelector('.cart-modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Create cart modal
    const cartModal = document.createElement('div');
    cartModal.className = 'cart-modal-overlay';
    cartModal.innerHTML = 
        '<div class="cart-modal-content">' +
            '<div class="cart-header">' +
                '<h2><i class="fas fa-shopping-cart"></i> Mi Carrito</h2>' +
                '<button class="cart-close" onclick="this.closest(\'.cart-modal-overlay\').remove()">&times;</button>' +
            '</div>' +
            '<div class="cart-body">' +
                '<div id="cart-items" class="cart-items">' +
                    '<!-- Items will be loaded here -->' +
                '</div>' +
            '</div>' +
            '<div class="cart-footer">' +
                '<div class="cart-total-section">' +
                    '<div class="cart-total-line">' +
                        '<span>Subtotal:</span>' +
                        '<span id="cart-total">$0.00</span>' +
                    '</div>' +
                    '<div class="cart-total-line">' +
                        '<span>Envío:</span>' +
                        '<span id="cart-shipping">$5.00</span>' +
                    '</div>' +
                    '<div class="cart-total-line final-total">' +
                        '<span><strong>Total:</strong></span>' +
                        '<span id="cart-final-total"><strong>$0.00</strong></span>' +
                    '</div>' +
                '</div>' +
                '<div class="cart-actions">' +
                    '<button class="clear-cart-btn" onclick="clearCart(); this.closest(\'.cart-modal-overlay\').remove();">' +
                        '<i class="fas fa-trash"></i> Vaciar Carrito' +
                    '</button>' +
                    '<button class="checkout-btn" onclick="proceedToCheckout()">' +
                        '<i class="fas fa-credit-card"></i> Proceder al Pago' +
                    '</button>' +
                '</div>' +
            '</div>' +
        '</div>';
    
    document.body.appendChild(cartModal);
    updateCartUI();
    updateCartTotals();
}

// Function to proceed to checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        if (window.showMessage) {
            window.showMessage('Tu carrito está vacío', 'error');
        }
        return;
    }
    
    // Check if user is logged in
    if (!window.currentUser) {
        if (window.showMessage) {
            window.showMessage('Debes iniciar sesión para continuar', 'error');
        }
        // Close cart modal
        const cartModal = document.querySelector('.cart-modal-overlay');
        if (cartModal) {
            cartModal.remove();
        }
        // Show login modal
        if (window.showLogin) {
            window.showLogin();
        }
        return;
    }
    
    // Close cart modal
    const cartModal = document.querySelector('.cart-modal-overlay');
    if (cartModal) {
        cartModal.remove();
    }
    
    // Show checkout summary
    showCheckoutSummary();
}

// Function to show checkout summary
function showCheckoutSummary() {
    const subtotal = getCartTotal();
    const shipping = subtotal > 50 ? 0 : 5.00;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    const checkoutModal = document.createElement('div');
    checkoutModal.className = 'checkout-modal-overlay';
    checkoutModal.innerHTML = 
        '<div class="checkout-modal-content">' +
            '<div class="checkout-header">' +
                '<h2><i class="fas fa-credit-card"></i> Resumen de Compra</h2>' +
                '<button class="checkout-close" onclick="this.closest(\'.checkout-modal-overlay\').remove()">&times;</button>' +
            '</div>' +
            '<div class="checkout-body">' +
                '<div class="checkout-user-info">' +
                    '<h3>Información del Cliente</h3>' +
                    '<p><strong>Nombre:</strong> ' + (window.currentUser.displayName || 'Usuario') + '</p>' +
                    '<p><strong>Email:</strong> ' + window.currentUser.email + '</p>' +
                '</div>' +
                '<div class="checkout-items">' +
                    '<h3>Productos (' + getCartItemCount() + ' items)</h3>' +
                    cart.map(item => 
                        '<div class="checkout-item">' +
                            '<span class="checkout-item-name">' + item.name + '</span>' +
                            '<span class="checkout-item-qty">x' + item.quantity + '</span>' +
                            '<span class="checkout-item-price">$' + (item.price * item.quantity).toFixed(2) + '</span>' +
                        '</div>'
                    ).join('') +
                '</div>' +
                '<div class="checkout-totals">' +
                    '<div class="checkout-total-line">' +
                        '<span>Subtotal:</span>' +
                        '<span>$' + subtotal.toFixed(2) + '</span>' +
                    '</div>' +
                    '<div class="checkout-total-line">' +
                        '<span>Envío:</span>' +
                        '<span>' + (shipping === 0 ? 'Gratis' : '$' + shipping.toFixed(2)) + '</span>' +
                    '</div>' +
                    '<div class="checkout-total-line">' +
                        '<span>Impuestos:</span>' +
                        '<span>$' + tax.toFixed(2) + '</span>' +
                    '</div>' +
                    '<div class="checkout-total-line final">' +
                        '<span><strong>Total:</strong></span>' +
                        '<span><strong>$' + total.toFixed(2) + '</strong></span>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="checkout-footer">' +
                '<button class="checkout-cancel" onclick="this.closest(\'.checkout-modal-overlay\').remove(); showCart();">' +
                    '<i class="fas fa-arrow-left"></i> Volver al Carrito' +
                '</button>' +
                '<button class="checkout-confirm" onclick="processPayment()">' +
                    '<i class="fas fa-credit-card"></i> Procesar Pago ($' + total.toFixed(2) + ')' +
                '</button>' +
            '</div>' +
        '</div>';
    
    document.body.appendChild(checkoutModal);
}

// Function to process payment (simulation)
function processPayment() {
    const checkoutModal = document.querySelector('.checkout-modal-overlay');
    if (checkoutModal) {
        checkoutModal.remove();
    }
    
    // Simulate payment processing
    if (window.showMessage) {
        window.showMessage('Procesando pago...', 'info');
    }
    
    setTimeout(() => {
        // Clear cart after successful payment
        clearCart();
        
        if (window.showMessage) {
            window.showMessage('¡Pago procesado exitosamente! Recibirás un email de confirmación', 'success');
        }
        
        // Show success modal
        showPaymentSuccess();
    }, 2000);
}

// Function to show payment success
function showPaymentSuccess() {
    const successModal = document.createElement('div');
    successModal.className = 'success-modal-overlay';
    successModal.innerHTML = 
        '<div class="success-modal-content">' +
            '<div class="success-icon">' +
                '<i class="fas fa-check-circle"></i>' +
            '</div>' +
            '<h2>¡Compra Exitosa!</h2>' +
            '<p>Tu pedido ha sido procesado correctamente.</p>' +
            '<p>Recibirás un email de confirmación en breve.</p>' +
            '<button class="success-btn" onclick="this.closest(\'.success-modal-overlay\').remove();">' +
                'Continuar Comprando' +
            '</button>' +
        '</div>';
    
    document.body.appendChild(successModal);
    
    // Auto close after 5 seconds
    setTimeout(() => {
        if (successModal.parentNode) {
            successModal.remove();
        }
    }, 5000);
}

// Function to save cart to localStorage
function saveCart() {
    localStorage.setItem('nekomori-cart', JSON.stringify(cart));
}

// Function to load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('nekomori-cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

// Function to clear cart
function clearCart() {
    cart = [];
    updateCartUI();
    saveCart();
    if (window.showMessage) {
        window.showMessage('Carrito vaciado', 'success');
    }
}

// Function to get category name in Spanish
function getCategoryName(category) {
    const categoryNames = {
        'manga': 'Manga',
        'comics': 'Comics',
        'music': 'Música'
    };
    return categoryNames[category] || 'Producto';
}

// Initialize cart when DOM loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Cart system loading...');
    loadCart();
    
    // Setup cart button click handler
    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) {
        cartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showCart();
        });
    }
    
    console.log('Cart system loaded. Items in cart:', cart.length);
});

// Export functions for global use
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.getCartTotal = getCartTotal;
window.getCartItemCount = getCartItemCount;
window.updateCartUI = updateCartUI;
window.showCart = showCart;
window.clearCart = clearCart;
window.proceedToCheckout = proceedToCheckout;
window.showCheckoutSummary = showCheckoutSummary;
window.processPayment = processPayment;
window.showPaymentSuccess = showPaymentSuccess;
window.getCategoryName = getCategoryName;
window.cart = cart;

console.log('Sistema de carrito cargado correctamente!');