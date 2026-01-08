// Sistema de Pagos con Stripe - NekoMori!
console.log('Cargando sistema de pagos Stripe...');

// Configuración de Stripe (usar tu clave pública real)
const STRIPE_PUBLIC_KEY = 'pk_test_51234567890abcdef'; // Reemplazar con tu clave real
let stripe = null;
let elements = null;
let cardElement = null;

// Inicializar Stripe
async function initializeStripe() {
    try {
        if (window.Stripe) {
            stripe = window.Stripe(STRIPE_PUBLIC_KEY);
            elements = stripe.elements();
            
            // Crear elemento de tarjeta
            cardElement = elements.create('card', {
                style: {
                    base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                            color: '#aab7c4',
                        },
                    },
                },
            });
            
            console.log('Stripe inicializado correctamente');
        }
    } catch (error) {
        console.error('Error inicializando Stripe:', error);
    }
}

// Procesar pago con Stripe
async function processStripePayment(paymentData) {
    try {
        showPaymentLoading(true);
        
        // Crear Payment Intent en el servidor (simulado)
        const paymentIntent = await createPaymentIntent(paymentData);
        
        // Confirmar pago con Stripe
        const {error, paymentIntent: confirmedPayment} = await stripe.confirmCardPayment(
            paymentIntent.client_secret,
            {
                payment_method: {
                    card: cardElement,
                    billing_details: {
                        name: paymentData.cardName,
                        email: paymentData.email,
                        address: {
                            line1: paymentData.shippingAddress,
                            city: paymentData.shippingCity,
                            postal_code: paymentData.shippingZip,
                        }
                    }
                }
            }
        );
        
        if (error) {
            throw new Error(error.message);
        }
        
        if (confirmedPayment.status === 'succeeded') {
            // Pago exitoso
            await handleSuccessfulPayment(confirmedPayment, paymentData);
            return { success: true, paymentIntent: confirmedPayment };
        }
        
    } catch (error) {
        console.error('Error procesando pago:', error);
        showPaymentError(error.message);
        return { success: false, error: error.message };
    } finally {
        showPaymentLoading(false);
    }
}

// Crear Payment Intent (simulado - en producción sería una llamada al servidor)
async function createPaymentIntent(paymentData) {
    // Simular llamada al servidor
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
        client_secret: 'pi_test_' + Math.random().toString(36).substr(2, 9),
        amount: Math.round(paymentData.total * 100), // Stripe usa centavos
        currency: 'mxn'
    };
}

// Manejar pago exitoso
async function handleSuccessfulPayment(paymentIntent, paymentData) {
    try {
        // Crear orden en Firebase
        const orderId = 'NK' + Date.now().toString().slice(-6);
        const orderData = {
            id: orderId,
            userId: window.currentUser?.uid || 'guest',
            userEmail: window.currentUser?.email || paymentData.email,
            items: [...window.cart],
            subtotal: paymentData.subtotal,
            shipping: paymentData.shipping,
            tax: paymentData.tax,
            total: paymentData.total,
            paymentMethod: {
                type: 'stripe',
                paymentIntentId: paymentIntent.id,
                last4: paymentIntent.charges.data[0].payment_method_details.card.last4,
                brand: paymentIntent.charges.data[0].payment_method_details.card.brand
            },
            shippingAddress: {
                name: paymentData.shippingName,
                address: paymentData.shippingAddress,
                city: paymentData.shippingCity,
                zip: paymentData.shippingZip,
                phone: paymentData.shippingPhone
            },
            status: 'processing',
            createdAt: new Date(),
            trackingNumber: 'NK' + Math.random().toString(36).substr(2, 9).toUpperCase()
        };
        
        // Guardar en Firebase
        if (window.db) {
            await window.db.collection('orders').add(orderData);
        }
        
        // Guardar en localStorage como backup
        const orders = JSON.parse(localStorage.getItem('nekomori-orders')) || [];
        orders.push(orderData);
        localStorage.setItem('nekomori-orders', JSON.stringify(orders));
        
        // Actualizar inventario
        await updateInventoryAfterPurchase(orderData.items);
        
        // Enviar email de confirmación (simulado)
        await sendOrderConfirmationEmail(orderData);
        
        // Limpiar carrito
        if (window.clearCart) {
            window.clearCart();
        }
        
        // Mostrar éxito
        showPaymentSuccess(orderId, orderData);
        
        return orderData;
        
    } catch (error) {
        console.error('Error guardando orden:', error);
        throw error;
    }
}

// Actualizar inventario después de compra
async function updateInventoryAfterPurchase(items) {
    try {
        if (window.db) {
            const batch = window.db.batch();
            
            for (const item of items) {
                const productRef = window.db.collection('products').doc(item.id.toString());
                const productDoc = await productRef.get();
                
                if (productDoc.exists) {
                    const currentStock = productDoc.data().stock || 0;
                    const newStock = Math.max(0, currentStock - item.quantity);
                    
                    batch.update(productRef, {
                        stock: newStock,
                        lastSold: new Date(),
                        totalSold: (productDoc.data().totalSold || 0) + item.quantity
                    });
                }
            }
            
            await batch.commit();
            console.log('Inventario actualizado correctamente');
        }
    } catch (error) {
        console.error('Error actualizando inventario:', error);
    }
}

// Enviar email de confirmación (simulado)
async function sendOrderConfirmationEmail(orderData) {
    try {
        // En producción, esto sería una Cloud Function
        console.log('Enviando email de confirmación a:', orderData.userEmail);
        
        // Simular envío de email
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Aquí integrarías con SendGrid, Mailgun, etc.
        const emailData = {
            to: orderData.userEmail,
            subject: `Confirmación de pedido #${orderData.id} - NekoMori!`,
            template: 'order-confirmation',
            data: orderData
        };
        
        console.log('Email enviado:', emailData);
        
    } catch (error) {
        console.error('Error enviando email:', error);
    }
}

// Mostrar loading de pago
function showPaymentLoading(show) {
    const processBtn = document.getElementById('process-payment');
    if (processBtn) {
        if (show) {
            processBtn.disabled = true;
            processBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando pago...';
            processBtn.classList.add('processing');
        } else {
            processBtn.disabled = false;
            processBtn.innerHTML = '<i class="fas fa-lock"></i> Procesar Pago';
            processBtn.classList.remove('processing');
        }
    }
}

// Mostrar error de pago
function showPaymentError(message) {
    if (window.showMessage) {
        window.showMessage('Error en el pago: ' + message, 'error');
    }
    
    // Mostrar error en el formulario también
    const errorDiv = document.getElementById('payment-errors');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }
}

// Mostrar éxito de pago
function showPaymentSuccess(orderId, orderData) {
    const checkoutModal = document.querySelector('.checkout-modal-overlay');
    if (checkoutModal) {
        checkoutModal.remove();
    }
    
    const successModal = document.createElement('div');
    successModal.className = 'payment-success-modal';
    successModal.innerHTML = `
        <div class="success-modal-content">
            <div class="success-animation">
                <div class="checkmark-circle">
                    <div class="checkmark"></div>
                </div>
            </div>
            <h2>¡Pago Exitoso!</h2>
            <p>Tu pedido ha sido procesado correctamente</p>
            <div class="order-details">
                <div class="detail-item">
                    <strong>Número de Pedido:</strong> #${orderId}
                </div>
                <div class="detail-item">
                    <strong>Total:</strong> $${orderData.total.toFixed(2)}
                </div>
                <div class="detail-item">
                    <strong>Tracking:</strong> ${orderData.trackingNumber}
                </div>
                <div class="detail-item">
                    <strong>Tiempo estimado:</strong> 3-5 días hábiles
                </div>
            </div>
            <div class="success-actions">
                <button class="btn-primary" onclick="this.closest('.payment-success-modal').remove(); window.location.reload();">
                    <i class="fas fa-home"></i> Continuar Comprando
                </button>
                <button class="btn-secondary" onclick="trackOrder('${orderId}')">
                    <i class="fas fa-truck"></i> Rastrear Pedido
                </button>
            </div>
        </div>
        
        <style>
        .payment-success-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        }
        .success-modal-content {
            background: white;
            padding: 3rem;
            border-radius: 20px;
            text-align: center;
            max-width: 500px;
            width: 90%;
        }
        .success-animation {
            margin-bottom: 2rem;
        }
        .checkmark-circle {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: #4CAF50;
            margin: 0 auto;
            position: relative;
            animation: scaleIn 0.5s ease-in-out;
        }
        .checkmark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 30px;
            height: 15px;
            border: 3px solid white;
            border-top: none;
            border-right: none;
            transform: translate(-50%, -60%) rotate(-45deg);
            animation: checkmark 0.5s ease-in-out 0.3s both;
        }
        @keyframes scaleIn {
            0% { transform: scale(0); }
            100% { transform: scale(1); }
        }
        @keyframes checkmark {
            0% { width: 0; height: 0; }
            100% { width: 30px; height: 15px; }
        }
        .order-details {
            background: #f8f9fa;
            padding: 1.5rem;
            border-radius: 10px;
            margin: 2rem 0;
        }
        .detail-item {
            margin-bottom: 0.5rem;
            text-align: left;
        }
        .success-actions {
            display: flex;
            gap: 1rem;
            justify-content: center;
            flex-wrap: wrap;
        }
        </style>
    `;
    
    document.body.appendChild(successModal);
    
    // Auto cerrar después de 10 segundos
    setTimeout(() => {
        if (successModal.parentNode) {
            successModal.remove();
        }
    }, 10000);
}

// Validar formulario de pago
function validatePaymentForm() {
    const requiredFields = [
        'card-name',
        'shipping-name',
        'shipping-address',
        'shipping-city',
        'shipping-zip',
        'shipping-phone'
    ];
    
    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            showPaymentError('Por favor completa todos los campos requeridos');
            field?.focus();
            return false;
        }
    }
    
    return true;
}

// Integrar con el checkout existente
function enhanceCheckoutWithStripe() {
    const checkoutForm = document.getElementById('payment-form');
    if (checkoutForm) {
        // Agregar elemento de tarjeta de Stripe
        const cardContainer = document.createElement('div');
        cardContainer.id = 'card-element';
        cardContainer.style.cssText = `
            padding: 1rem;
            border: 2px solid #e1e5e9;
            border-radius: 8px;
            margin-bottom: 1rem;
            background: white;
        `;
        
        // Insertar después del campo de número de tarjeta
        const cardNumberField = document.getElementById('card-number');
        if (cardNumberField) {
            cardNumberField.parentNode.insertBefore(cardContainer, cardNumberField.nextSibling);
            cardNumberField.style.display = 'none'; // Ocultar campo manual
            
            // Montar elemento de Stripe
            if (cardElement) {
                cardElement.mount('#card-element');
            }
        }
        
        // Agregar div para errores
        const errorDiv = document.createElement('div');
        errorDiv.id = 'payment-errors';
        errorDiv.style.cssText = `
            color: #e74c3c;
            margin-top: 0.5rem;
            display: none;
        `;
        cardContainer.appendChild(errorDiv);
        
        // Manejar errores de Stripe
        if (cardElement) {
            cardElement.on('change', ({error}) => {
                if (error) {
                    errorDiv.textContent = error.message;
                    errorDiv.style.display = 'block';
                } else {
                    errorDiv.style.display = 'none';
                }
            });
        }
        
        // Interceptar envío del formulario
        checkoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!validatePaymentForm()) {
                return;
            }
            
            // Recopilar datos del formulario
            const formData = new FormData(checkoutForm);
            const paymentData = {
                cardName: document.getElementById('card-name').value,
                email: window.currentUser?.email || 'guest@nekomori.com',
                shippingName: document.getElementById('shipping-name').value,
                shippingAddress: document.getElementById('shipping-address').value,
                shippingCity: document.getElementById('shipping-city').value,
                shippingZip: document.getElementById('shipping-zip').value,
                shippingPhone: document.getElementById('shipping-phone').value,
                subtotal: window.getCartTotal ? window.getCartTotal() : 0,
                shipping: window.getCartTotal ? (window.getCartTotal() > 50 ? 0 : 5) : 5,
                tax: window.getCartTotal ? window.getCartTotal() * 0.08 : 0,
                total: 0
            };
            
            paymentData.total = paymentData.subtotal + paymentData.shipping + paymentData.tax;
            
            // Procesar pago
            const result = await processStripePayment(paymentData);
            
            if (result.success) {
                console.log('Pago procesado exitosamente');
            }
        });
    }
}

// Cargar Stripe SDK
function loadStripeSDK() {
    return new Promise((resolve, reject) => {
        if (window.Stripe) {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Inicializar sistema de pagos
document.addEventListener('DOMContentLoaded', async function() {
    try {
        console.log('Inicializando sistema de pagos...');
        
        // Cargar Stripe SDK
        await loadStripeSDK();
        
        // Inicializar Stripe
        await initializeStripe();
        
        // Mejorar checkout existente
        setTimeout(() => {
            enhanceCheckoutWithStripe();
        }, 1000);
        
        console.log('Sistema de pagos inicializado correctamente');
        
    } catch (error) {
        console.error('Error inicializando sistema de pagos:', error);
    }
});

// Exportar funciones
window.processStripePayment = processStripePayment;
window.initializeStripe = initializeStripe;
window.enhanceCheckoutWithStripe = enhanceCheckoutWithStripe;

console.log('Sistema de pagos Stripe cargado!');