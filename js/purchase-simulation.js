// Purchase Simulation System - NekoMori E-commerce
console.log('🛒 Purchase Simulation System Loading...');

// Global variables for purchase simulation
let currentOrder = null;
let simulationInterval = null;
let currentStep = 1;

// Kawaii messages for different steps
const kawaiiMessages = {
    1: [
        { emoji: '🌸', text: '¡Gracias por tu compra kawaii!' },
        { emoji: '💖', text: 'Tu pedido ha sido confirmado con amor' },
        { emoji: '✨', text: 'Procesando tu orden especial...' }
    ],
    2: [
        { emoji: '💳', text: 'Pago procesado exitosamente' },
        { emoji: '🔒', text: 'Transacción segura completada' },
        { emoji: '✅', text: 'Todo listo para continuar' }
    ],
    3: [
        { emoji: '📦', text: 'Empacando con cuidado kawaii' },
        { emoji: '🎀', text: 'Agregando detalles especiales' },
        { emoji: '💝', text: 'Preparando tu sorpresa' }
    ],
    4: [
        { emoji: '🚚', text: 'Tu pedido está en camino' },
        { emoji: '🗺️', text: 'Siguiendo la ruta más rápida' },
        { emoji: '⏰', text: 'Llegará pronto a tu puerta' }
    ],
    5: [
        { emoji: '🏠', text: '¡Entregado con éxito!' },
        { emoji: '🎉', text: '¡Disfruta tus productos NekoMori!' },
        { emoji: '💕', text: 'Gracias por confiar en nosotros' }
    ]
};

// Purchase Simulation Functions
function simulatePurchase(productId = null) {
    console.log('🛒 [PURCHASE] Iniciando simulación de compra');
    
    // Verificar si el usuario está logueado
    if (!window.currentUser) {
        alert('🔐 Debes iniciar sesión para realizar una compra\n\n¿Quieres iniciar sesión ahora?');
        if (window.showLogin) {
            window.showLogin();
        }
        return;
    }
    
    // Generar datos de la orden
    currentOrder = generateOrderData(productId);
    
    // Mostrar modal de compra
    showPurchaseModal();
    
    // Iniciar simulación paso a paso
    startPurchaseSimulation();
}

function generateOrderData(productId) {
    const orderNumber = 'NM-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0');
    const trackingNumber = 'NK-TRACK-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    
    // Calcular fecha de entrega (3-5 días hábiles)
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + Math.floor(Math.random() * 3) + 3);
    const deliveryDateStr = deliveryDate.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    return {
        orderNumber: orderNumber,
        trackingNumber: trackingNumber,
        deliveryDate: deliveryDateStr,
        productId: productId,
        timestamp: new Date().toISOString(),
        status: 'confirmed',
        userId: window.currentUser.uid
    };
}

function showPurchaseModal() {
    console.log('📱 [PURCHASE] Mostrando modal de compra');
    
    const modal = document.getElementById('purchase-modal');
    if (!modal) {
        console.error('❌ Modal de compra no encontrado');
        return;
    }
    
    // Actualizar información de la orden
    updateOrderInfo();
    
    // Resetear pasos
    resetPurchaseSteps();
    
    // Mostrar modal
    modal.style.display = 'block';
    
    // Agregar decoraciones kawaii
    addKawaiiDecorations();
}

function hidePurchaseModal() {
    console.log('📱 [PURCHASE] Ocultando modal de compra');
    
    const modal = document.getElementById('purchase-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Limpiar simulación
    if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
    }
    
    currentStep = 1;
}

function updateOrderInfo() {
    if (!currentOrder) return;
    
    // Actualizar número de orden
    const orderNumberEl = document.getElementById('order-number');
    if (orderNumberEl) {
        orderNumberEl.textContent = currentOrder.orderNumber;
    }
    
    // Actualizar fecha de entrega
    const deliveryDateEl = document.getElementById('delivery-date');
    if (deliveryDateEl) {
        deliveryDateEl.textContent = currentOrder.deliveryDate;
    }
    
    // Actualizar número de seguimiento
    const trackingNumberEl = document.getElementById('tracking-number');
    if (trackingNumberEl) {
        trackingNumberEl.textContent = currentOrder.trackingNumber;
    }
}

function resetPurchaseSteps() {
    // Resetear todos los pasos
    for (let i = 1; i <= 5; i++) {
        const step = document.getElementById(`step-${i}`);
        if (step) {
            step.classList.remove('active', 'completed');
            const status = step.querySelector('.step-status');
            if (status) {
                status.textContent = i === 1 ? '✓' : '⏳';
            }
        }
    }
    
    // Activar primer paso
    const firstStep = document.getElementById('step-1');
    if (firstStep) {
        firstStep.classList.add('active');
    }
    
    currentStep = 1;
}

function startPurchaseSimulation() {
    console.log('⚡ [PURCHASE] Iniciando simulación automática');
    
    // Mostrar primer mensaje
    updateKawaiiMessages(1);
    
    // Configurar progresión automática
    simulationInterval = setInterval(() => {
        if (currentStep < 5) {
            advanceToNextStep();
        } else {
            // Simulación completada
            clearInterval(simulationInterval);
            simulationInterval = null;
            console.log('✅ [PURCHASE] Simulación completada');
            
            // Mostrar mensaje final
            setTimeout(() => {
                showCompletionMessage();
            }, 2000);
        }
    }, 3000); // Avanzar cada 3 segundos
}

function advanceToNextStep() {
    // Marcar paso actual como completado
    const currentStepEl = document.getElementById(`step-${currentStep}`);
    if (currentStepEl) {
        currentStepEl.classList.remove('active');
        currentStepEl.classList.add('completed');
        const status = currentStepEl.querySelector('.step-status');
        if (status) {
            status.textContent = '✓';
        }
    }
    
    // Avanzar al siguiente paso
    currentStep++;
    
    if (currentStep <= 5) {
        const nextStepEl = document.getElementById(`step-${currentStep}`);
        if (nextStepEl) {
            nextStepEl.classList.add('active');
            
            // Scroll suave al paso actual
            nextStepEl.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }
        
        // Actualizar mensajes kawaii
        updateKawaiiMessages(currentStep);
        
        console.log(`📈 [PURCHASE] Avanzando al paso ${currentStep}`);
    }
}

function updateKawaiiMessages(step) {
    const messagesContainer = document.getElementById('kawaii-messages');
    if (!messagesContainer || !kawaiiMessages[step]) return;
    
    // Limpiar mensajes anteriores
    messagesContainer.innerHTML = '';
    
    // Agregar nuevos mensajes con animación
    kawaiiMessages[step].forEach((message, index) => {
        setTimeout(() => {
            const messageEl = document.createElement('div');
            messageEl.className = 'message';
            messageEl.innerHTML = `
                <span class="emoji">${message.emoji}</span>
                <span class="text">${message.text}</span>
            `;
            messagesContainer.appendChild(messageEl);
        }, index * 500); // Delay entre mensajes
    });
}

function addKawaiiDecorations() {
    const modal = document.querySelector('.purchase-content');
    if (!modal) return;
    
    // Remover decoraciones existentes
    const existingDecorations = modal.querySelectorAll('.kawaii-decoration');
    existingDecorations.forEach(decoration => decoration.remove());
    
    // Agregar nuevas decoraciones
    const decorations = ['🌸', '💖', '✨', '🎀', '💕'];
    decorations.forEach((emoji, index) => {
        const decoration = document.createElement('div');
        decoration.className = 'kawaii-decoration';
        decoration.textContent = emoji;
        decoration.style.animationDelay = `${index * 0.5}s`;
        modal.appendChild(decoration);
    });
}

function showCompletionMessage() {
    const completionMessage = `
        🎉 ¡Simulación de Compra Completada! 🎉
        
        📦 Orden: ${currentOrder.orderNumber}
        🚚 Tracking: ${currentOrder.trackingNumber}
        📅 Entrega: ${currentOrder.deliveryDate}
        
        ¡Gracias por usar NekoMori! ૮₍ ´• ˕ •` ₎ა
        
        Esta fue una simulación completa del proceso de compra.
        En una tienda real, recibirías confirmaciones por email
        y podrías rastrear tu pedido en tiempo real.
    `;
    
    alert(completionMessage);
}

function trackOrder() {
    if (!currentOrder) {
        alert('❌ No hay orden activa para rastrear');
        return;
    }
    
    console.log('🔍 [TRACKING] Mostrando información de rastreo');
    
    const trackingInfo = `
        🔍 Rastreo de Pedido NekoMori
        
        📦 Número de Orden: ${currentOrder.orderNumber}
        🚚 Código de Seguimiento: ${currentOrder.trackingNumber}
        📍 Estado Actual: ${getOrderStatus()}
        📅 Fecha de Pedido: ${new Date(currentOrder.timestamp).toLocaleDateString('es-ES')}
        🏠 Entrega Estimada: ${currentOrder.deliveryDate}
        
        📱 En una tienda real, podrías:
        • Recibir notificaciones push
        • Ver ubicación en tiempo real
        • Contactar al repartidor
        • Reprogramar la entrega
        
        ¡Gracias por elegir NekoMori! ✨
    `;
    
    alert(trackingInfo);
}

function getOrderStatus() {
    const statuses = [
        'Pedido Confirmado ✅',
        'Pago Procesado 💳',
        'Preparando Pedido 📦',
        'En Camino 🚚',
        'Entregado 🏠'
    ];
    
    return statuses[currentStep - 1] || 'Procesando...';
}

// Integración con el sistema de carrito existente
function addToCartAndPurchase(productId) {
    console.log('🛒 [CART] Agregando producto y simulando compra:', productId);
    
    // Agregar al carrito si la función existe
    if (window.addToCart) {
        window.addToCart(productId);
    }
    
    // Simular compra inmediata
    setTimeout(() => {
        simulatePurchase(productId);
    }, 1000);
}

// Función para compra rápida desde productos
function quickPurchase(productId) {
    console.log('⚡ [QUICK] Compra rápida del producto:', productId);
    
    // Verificar login
    if (!window.currentUser) {
        alert('🔐 Debes iniciar sesión para realizar una compra rápida');
        if (window.showLogin) {
            window.showLogin();
        }
        return;
    }
    
    // Confirmar compra
    const productCard = document.querySelector(`[onclick*="addToCart(${productId})"]`)?.closest('.product-card');
    const productName = productCard?.querySelector('h3')?.textContent || 'Producto';
    const productPrice = productCard?.querySelector('.product-price')?.textContent || '$0.00';
    
    const confirmPurchase = confirm(
        `🛒 Compra Rápida NekoMori\n\n` +
        `📦 Producto: ${productName}\n` +
        `💰 Precio: ${productPrice}\n\n` +
        `¿Confirmas la compra inmediata?\n` +
        `(Esta es una simulación kawaii)`
    );
    
    if (confirmPurchase) {
        simulatePurchase(productId);
    }
}

// Hacer funciones globales
window.simulatePurchase = simulatePurchase;
window.showPurchaseModal = showPurchaseModal;
window.hidePurchaseModal = hidePurchaseModal;
window.trackOrder = trackOrder;
window.addToCartAndPurchase = addToCartAndPurchase;
window.quickPurchase = quickPurchase;

// Configurar event listeners cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 [PURCHASE] Configurando sistema de compras');
    
    // Agregar botones de compra rápida a todos los productos
    addQuickPurchaseButtons();
    
    // Configurar cerrar modal con ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            hidePurchaseModal();
        }
    });
    
    console.log('✅ [PURCHASE] Sistema de simulación de compras listo');
});

function addQuickPurchaseButtons() {
    console.log('🔧 [PURCHASE] Agregando botones de compra rápida');
    
    // Buscar todas las tarjetas de productos
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach((card, index) => {
        const productId = index + 1; // Usar índice como ID
        const actionsDiv = card.querySelector('.product-actions');
        
        if (actionsDiv && !actionsDiv.querySelector('.quick-purchase-btn')) {
            // Crear botón de compra rápida
            const quickPurchaseBtn = document.createElement('button');
            quickPurchaseBtn.className = 'quick-purchase-btn';
            quickPurchaseBtn.innerHTML = '<i class="fas fa-bolt"></i> Compra Rápida';
            quickPurchaseBtn.title = 'Comprar ahora con un click';
            quickPurchaseBtn.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                quickPurchase(productId);
            };
            
            // Insertar después del botón de carrito
            const addToCartBtn = actionsDiv.querySelector('.add-to-cart');
            if (addToCartBtn) {
                addToCartBtn.parentNode.insertBefore(quickPurchaseBtn, addToCartBtn.nextSibling);
            } else {
                actionsDiv.appendChild(quickPurchaseBtn);
            }
        }
    });
    
    console.log(`✅ [PURCHASE] Botones agregados a ${productCards.length} productos`);
}

// Estilos CSS para los botones de compra rápida
const quickPurchaseStyles = `
<style>
.quick-purchase-btn {
    background: linear-gradient(135deg, #ff6b9d, #ff8e9b);
    color: white;
    border: none;
    padding: 8px 12px;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 5px;
    margin-top: 5px;
    width: 100%;
    justify-content: center;
}

.quick-purchase-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(255, 107, 157, 0.4);
    background: linear-gradient(135deg, #ff1493, #ff69b4);
}

.quick-purchase-btn i {
    font-size: 0.9rem;
}

@media (max-width: 768px) {
    .quick-purchase-btn {
        font-size: 0.8rem;
        padding: 6px 10px;
    }
}
</style>
`;

// Inyectar estilos
document.head.insertAdjacentHTML('beforeend', quickPurchaseStyles);

console.log('✅ [PURCHASE] Purchase Simulation System Loaded Successfully!');