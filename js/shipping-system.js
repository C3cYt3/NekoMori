// Sistema de Envíos con Tracking - NekoMori!
console.log('Cargando sistema de envíos...');

// Configuración de envíos
const SHIPPING_CONFIG = {
    freeShippingThreshold: 500,
    standardShippingCost: 50,
    expressShippingCost: 120,
    carriers: {
        fedex: {
            name: 'FedEx',
            trackingUrl: 'https://www.fedex.com/fedextrack/?trknbr=',
            estimatedDays: { standard: 3, express: 1 }
        },
        dhl: {
            name: 'DHL',
            trackingUrl: 'https://www.dhl.com/mx-es/home/tracking.html?tracking-id=',
            estimatedDays: { standard: 4, express: 2 }
        },
        ups: {
            name: 'UPS',
            trackingUrl: 'https://www.ups.com/track?tracknum=',
            estimatedDays: { standard: 5, express: 2 }
        }
    },
    zones: {
        'CDMX': { multiplier: 1.0, days: 1 },
        'Estado de México': { multiplier: 1.1, days: 2 },
        'Guadalajara': { multiplier: 1.2, days: 3 },
        'Monterrey': { multiplier: 1.2, days: 3 },
        'Nacional': { multiplier: 1.5, days: 5 }
    }
};

// Estado de envíos
let activeShipments = new Map();
let trackingUpdates = new Map();

// Inicializar sistema de envíos
async function initializeShippingSystem() {
    try {
        console.log('Inicializando sistema de envíos...');
        
        // Cargar envíos activos
        await loadActiveShipments();
        
        // Configurar actualizaciones automáticas
        setupTrackingUpdates();
        
        // Inicializar calculadora de costos
        setupShippingCalculator();
        
        console.log('Sistema de envíos inicializado correctamente');
        
    } catch (error) {
        console.error('Error inicializando sistema de envíos:', error);
    }
}

// Calcular costo de envío
function calculateShippingCost(orderData) {
    const { subtotal, destination, shippingType = 'standard', weight = 1 } = orderData;
    
    // Envío gratis si supera el threshold
    if (subtotal >= SHIPPING_CONFIG.freeShippingThreshold) {
        return {
            cost: 0,
            type: 'free',
            estimatedDays: 3,
            carrier: 'fedex',
            message: '¡Envío gratis!'
        };
    }
    
    // Obtener zona de envío
    const zone = getShippingZone(destination);
    const baseCost = shippingType === 'express' ? 
        SHIPPING_CONFIG.expressShippingCost : 
        SHIPPING_CONFIG.standardShippingCost;
    
    // Calcular costo final
    const finalCost = Math.round(baseCost * zone.multiplier * weight);
    const estimatedDays = zone.days + (shippingType === 'express' ? 0 : 2);
    
    return {
        cost: finalCost,
        type: shippingType,
        estimatedDays: estimatedDays,
        carrier: selectBestCarrier(destination, shippingType),
        zone: zone,
        message: `Envío ${shippingType === 'express' ? 'express' : 'estándar'} - ${estimatedDays} días hábiles`
    };
}

// Obtener zona de envío
function getShippingZone(destination) {
    const city = destination.city?.toLowerCase() || '';
    const state = destination.state?.toLowerCase() || '';
    
    if (city.includes('cdmx') || city.includes('ciudad de méxico') || state.includes('cdmx')) {
        return SHIPPING_CONFIG.zones['CDMX'];
    }
    
    if (state.includes('méxico') || state.includes('estado de méxico')) {
        return SHIPPING_CONFIG.zones['Estado de México'];
    }
    
    if (city.includes('guadalajara') || state.includes('jalisco')) {
        return SHIPPING_CONFIG.zones['Guadalajara'];
    }
    
    if (city.includes('monterrey') || state.includes('nuevo león')) {
        return SHIPPING_CONFIG.zones['Monterrey'];
    }
    
    return SHIPPING_CONFIG.zones['Nacional'];
}

// Seleccionar mejor carrier
function selectBestCarrier(destination, shippingType) {
    // Lógica simple - en producción sería más compleja
    const carriers = Object.keys(SHIPPING_CONFIG.carriers);
    return carriers[Math.floor(Math.random() * carriers.length)];
}

// Crear envío
async function createShipment(orderData) {
    try {
        const shippingInfo = calculateShippingCost(orderData);
        const trackingNumber = generateTrackingNumber();
        
        const shipment = {
            id: 'ship_' + Date.now(),
            orderId: orderData.orderId,
            trackingNumber: trackingNumber,
            carrier: shippingInfo.carrier,
            carrierName: SHIPPING_CONFIG.carriers[shippingInfo.carrier].name,
            status: 'created',
            estimatedDelivery: calculateEstimatedDelivery(shippingInfo.estimatedDays),
            shippingAddress: orderData.shippingAddress,
            items: orderData.items,
            cost: shippingInfo.cost,
            type: shippingInfo.type,
            createdAt: new Date(),
            updates: [{
                status: 'created',
                message: 'Etiqueta de envío creada',
                timestamp: new Date(),
                location: 'Centro de distribución NekoMori'
            }]
        };
        
        // Guardar en Firebase
        if (window.db) {
            await window.db.collection('shipments').doc(shipment.id).set(shipment);
        }
        
        // Guardar localmente
        activeShipments.set(shipment.id, shipment);
        
        // Programar actualizaciones automáticas
        scheduleTrackingUpdates(shipment.id);
        
        console.log('Envío creado:', shipment.id);
        
        return {
            success: true,
            shipment: shipment,
            trackingNumber: trackingNumber
        };
        
    } catch (error) {
        console.error('Error creando envío:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Generar número de tracking
function generateTrackingNumber() {
    const prefix = 'NK';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}${timestamp}${random}`;
}

// Calcular fecha estimada de entrega
function calculateEstimatedDelivery(estimatedDays) {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + estimatedDays);
    
    // Evitar fines de semana
    while (deliveryDate.getDay() === 0 || deliveryDate.getDay() === 6) {
        deliveryDate.setDate(deliveryDate.getDate() + 1);
    }
    
    return deliveryDate;
}

// Actualizar estado de envío
async function updateShipmentStatus(shipmentId, newStatus, message, location) {
    try {
        const shipment = activeShipments.get(shipmentId);
        
        if (!shipment) {
            throw new Error('Envío no encontrado');
        }
        
        const update = {
            status: newStatus,
            message: message,
            timestamp: new Date(),
            location: location || 'En tránsito'
        };
        
        shipment.status = newStatus;
        shipment.updates.push(update);
        shipment.lastUpdated = new Date();
        
        // Actualizar en Firebase
        if (window.db) {
            await window.db.collection('shipments').doc(shipmentId).update({
                status: newStatus,
                updates: shipment.updates,
                lastUpdated: new Date()
            });
        }
        
        // Actualizar localmente
        activeShipments.set(shipmentId, shipment);
        
        // Notificar al usuario
        await notifyShippingUpdate(shipment, update);
        
        console.log(`Envío ${shipmentId} actualizado: ${newStatus}`);
        
        return { success: true };
        
    } catch (error) {
        console.error('Error actualizando envío:', error);
        return { success: false, error: error.message };
    }
}

// Programar actualizaciones automáticas de tracking
function scheduleTrackingUpdates(shipmentId) {
    const shipment = activeShipments.get(shipmentId);
    if (!shipment) return;
    
    const updates = [
        { delay: 2 * 60 * 1000, status: 'picked_up', message: 'Paquete recolectado', location: 'Centro de distribución' },
        { delay: 4 * 60 * 1000, status: 'in_transit', message: 'En tránsito', location: 'Hub de clasificación' },
        { delay: 8 * 60 * 1000, status: 'out_for_delivery', message: 'En reparto', location: 'Centro de distribución local' },
        { delay: 12 * 60 * 1000, status: 'delivered', message: 'Entregado', location: 'Dirección de destino' }
    ];
    
    updates.forEach(update => {
        setTimeout(() => {
            updateShipmentStatus(shipmentId, update.status, update.message, update.location);
        }, update.delay);
    });
}

// Obtener información de tracking
function getTrackingInfo(trackingNumber) {
    // Buscar por número de tracking
    for (const [shipmentId, shipment] of activeShipments.entries()) {
        if (shipment.trackingNumber === trackingNumber) {
            return {
                found: true,
                shipment: shipment,
                trackingUrl: SHIPPING_CONFIG.carriers[shipment.carrier].trackingUrl + trackingNumber
            };
        }
    }
    
    return {
        found: false,
        message: 'Número de tracking no encontrado'
    };
}

// Mostrar modal de tracking
function showTrackingModal(trackingNumber) {
    const trackingInfo = getTrackingInfo(trackingNumber);
    
    if (!trackingInfo.found) {
        if (window.showMessage) {
            window.showMessage('Número de tracking no encontrado', 'error');
        }
        return;
    }
    
    const shipment = trackingInfo.shipment;
    const modal = document.createElement('div');
    modal.className = 'tracking-modal-overlay';
    modal.innerHTML = `
        <div class="tracking-modal-content">
            <div class="tracking-header">
                <h2><i class="fas fa-truck"></i> Seguimiento de Envío</h2>
                <button class="tracking-close" onclick="this.closest('.tracking-modal-overlay').remove()">&times;</button>
            </div>
            
            <div class="tracking-info">
                <div class="tracking-summary">
                    <div class="tracking-number">
                        <strong>Número de seguimiento:</strong> ${shipment.trackingNumber}
                    </div>
                    <div class="tracking-carrier">
                        <strong>Transportista:</strong> ${shipment.carrierName}
                    </div>
                    <div class="tracking-status">
                        <strong>Estado:</strong> 
                        <span class="status-badge status-${shipment.status}">${getStatusText(shipment.status)}</span>
                    </div>
                    <div class="tracking-estimated">
                        <strong>Entrega estimada:</strong> ${shipment.estimatedDelivery.toLocaleDateString()}
                    </div>
                </div>
                
                <div class="tracking-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${getProgressPercentage(shipment.status)}%"></div>
                    </div>
                    <div class="progress-steps">
                        <div class="step ${shipment.status === 'created' || getProgressPercentage(shipment.status) >= 25 ? 'completed' : ''}">
                            <i class="fas fa-box"></i>
                            <span>Creado</span>
                        </div>
                        <div class="step ${getProgressPercentage(shipment.status) >= 50 ? 'completed' : ''}">
                            <i class="fas fa-truck-loading"></i>
                            <span>Recolectado</span>
                        </div>
                        <div class="step ${getProgressPercentage(shipment.status) >= 75 ? 'completed' : ''}">
                            <i class="fas fa-shipping-fast"></i>
                            <span>En tránsito</span>
                        </div>
                        <div class="step ${getProgressPercentage(shipment.status) >= 100 ? 'completed' : ''}">
                            <i class="fas fa-home"></i>
                            <span>Entregado</span>
                        </div>
                    </div>
                </div>
                
                <div class="tracking-updates">
                    <h3>Historial de actualizaciones</h3>
                    <div class="updates-list">
                        ${shipment.updates.map(update => `
                            <div class="update-item">
                                <div class="update-time">${update.timestamp.toLocaleString()}</div>
                                <div class="update-message">${update.message}</div>
                                <div class="update-location">${update.location}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="tracking-actions">
                    <button class="btn-secondary" onclick="window.open('${trackingInfo.trackingUrl}', '_blank')">
                        <i class="fas fa-external-link-alt"></i> Ver en ${shipment.carrierName}
                    </button>
                    <button class="btn-primary" onclick="this.closest('.tracking-modal-overlay').remove()">
                        <i class="fas fa-check"></i> Cerrar
                    </button>
                </div>
            </div>
        </div>
        
        <style>
        .tracking-modal-overlay {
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
        .tracking-modal-content {
            background: white;
            border-radius: 20px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        }
        .tracking-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 2rem;
            border-bottom: 1px solid #eee;
        }
        .tracking-close {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
        }
        .tracking-info {
            padding: 2rem;
        }
        .tracking-summary {
            background: #f8f9fa;
            padding: 1.5rem;
            border-radius: 10px;
            margin-bottom: 2rem;
        }
        .tracking-summary > div {
            margin-bottom: 0.5rem;
        }
        .progress-bar {
            background: #e9ecef;
            height: 8px;
            border-radius: 4px;
            margin-bottom: 1rem;
            overflow: hidden;
        }
        .progress-fill {
            background: linear-gradient(45deg, var(--primary-pink), var(--secondary-pink));
            height: 100%;
            transition: width 0.3s ease;
        }
        .progress-steps {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2rem;
        }
        .step {
            text-align: center;
            opacity: 0.5;
            transition: opacity 0.3s ease;
        }
        .step.completed {
            opacity: 1;
            color: var(--primary-pink);
        }
        .step i {
            font-size: 1.5rem;
            margin-bottom: 0.5rem;
            display: block;
        }
        .updates-list {
            max-height: 200px;
            overflow-y: auto;
        }
        .update-item {
            padding: 1rem;
            border-left: 3px solid var(--primary-pink);
            margin-bottom: 1rem;
            background: #f8f9fa;
            border-radius: 0 10px 10px 0;
        }
        .update-time {
            font-size: 0.9rem;
            color: #666;
            margin-bottom: 0.5rem;
        }
        .update-message {
            font-weight: 600;
            margin-bottom: 0.25rem;
        }
        .update-location {
            font-size: 0.9rem;
            color: #666;
        }
        .tracking-actions {
            display: flex;
            gap: 1rem;
            justify-content: center;
            margin-top: 2rem;
        }
        </style>
    `;
    
    document.body.appendChild(modal);
}

// Obtener texto del estado
function getStatusText(status) {
    const statusTexts = {
        'created': 'Creado',
        'picked_up': 'Recolectado',
        'in_transit': 'En tránsito',
        'out_for_delivery': 'En reparto',
        'delivered': 'Entregado',
        'exception': 'Incidencia'
    };
    
    return statusTexts[status] || 'Desconocido';
}

// Obtener porcentaje de progreso
function getProgressPercentage(status) {
    const progressMap = {
        'created': 25,
        'picked_up': 50,
        'in_transit': 75,
        'out_for_delivery': 90,
        'delivered': 100,
        'exception': 50
    };
    
    return progressMap[status] || 0;
}

// Notificar actualización de envío
async function notifyShippingUpdate(shipment, update) {
    try {
        // Notificación en la app
        if (window.showMessage) {
            window.showMessage(`Envío ${shipment.trackingNumber}: ${update.message}`, 'info');
        }
        
        // Guardar notificación para el usuario
        if (window.db && window.currentUser) {
            await window.db.collection('user_notifications').add({
                userId: window.currentUser.uid,
                type: 'shipping_update',
                title: 'Actualización de envío',
                message: `Tu pedido ${shipment.orderId}: ${update.message}`,
                trackingNumber: shipment.trackingNumber,
                timestamp: new Date(),
                read: false
            });
        }
        
        // En producción: enviar email, SMS, push notification
        console.log('Notificación de envío enviada:', update.message);
        
    } catch (error) {
        console.error('Error enviando notificación:', error);
    }
}

// Cargar envíos activos
async function loadActiveShipments() {
    try {
        if (window.db) {
            const snapshot = await window.db.collection('shipments')
                .where('status', '!=', 'delivered')
                .get();
            
            snapshot.forEach(doc => {
                const data = doc.data();
                activeShipments.set(doc.id, {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt?.toDate() || new Date(),
                    estimatedDelivery: data.estimatedDelivery?.toDate() || new Date(),
                    updates: data.updates?.map(update => ({
                        ...update,
                        timestamp: update.timestamp?.toDate() || new Date()
                    })) || []
                });
            });
            
            console.log(`Envíos activos cargados: ${activeShipments.size}`);
        }
    } catch (error) {
        console.error('Error cargando envíos:', error);
    }
}

// Configurar actualizaciones automáticas
function setupTrackingUpdates() {
    // Verificar actualizaciones cada 5 minutos
    setInterval(async () => {
        for (const [shipmentId, shipment] of activeShipments.entries()) {
            if (shipment.status !== 'delivered') {
                // En producción: consultar API real del carrier
                await simulateCarrierUpdate(shipmentId);
            }
        }
    }, 5 * 60 * 1000);
}

// Simular actualización del carrier
async function simulateCarrierUpdate(shipmentId) {
    const shipment = activeShipments.get(shipmentId);
    if (!shipment) return;
    
    // Lógica simple de simulación
    const timeSinceCreation = Date.now() - shipment.createdAt.getTime();
    const hoursElapsed = timeSinceCreation / (1000 * 60 * 60);
    
    if (hoursElapsed > 24 && shipment.status === 'created') {
        await updateShipmentStatus(shipmentId, 'picked_up', 'Paquete recolectado por el transportista', 'Centro de distribución');
    } else if (hoursElapsed > 48 && shipment.status === 'picked_up') {
        await updateShipmentStatus(shipmentId, 'in_transit', 'En tránsito hacia destino', 'Hub intermedio');
    } else if (hoursElapsed > 72 && shipment.status === 'in_transit') {
        await updateShipmentStatus(shipmentId, 'out_for_delivery', 'Paquete en reparto', 'Centro de distribución local');
    } else if (hoursElapsed > 96 && shipment.status === 'out_for_delivery') {
        await updateShipmentStatus(shipmentId, 'delivered', 'Paquete entregado exitosamente', 'Dirección de destino');
    }
}

// Configurar calculadora de envíos
function setupShippingCalculator() {
    // Agregar calculadora al checkout
    const checkoutModal = document.getElementById('checkout-modal');
    if (checkoutModal) {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    if (checkoutModal.style.display === 'block') {
                        addShippingCalculator();
                    }
                }
            });
        });
        
        observer.observe(checkoutModal, { attributes: true });
    }
}

// Agregar calculadora de envíos al checkout
function addShippingCalculator() {
    const checkoutContainer = document.querySelector('.checkout-container');
    if (!checkoutContainer || document.getElementById('shipping-calculator')) return;
    
    const calculatorHTML = `
        <div id="shipping-calculator" class="checkout-section">
            <h3><i class="fas fa-calculator"></i> Calculadora de Envío</h3>
            <div class="shipping-options">
                <div class="shipping-option">
                    <input type="radio" id="standard-shipping" name="shipping-type" value="standard" checked>
                    <label for="standard-shipping">
                        <div class="option-info">
                            <strong>Envío Estándar</strong>
                            <span class="option-time">3-5 días hábiles</span>
                        </div>
                        <div class="option-price" id="standard-price">$50.00</div>
                    </label>
                </div>
                <div class="shipping-option">
                    <input type="radio" id="express-shipping" name="shipping-type" value="express">
                    <label for="express-shipping">
                        <div class="option-info">
                            <strong>Envío Express</strong>
                            <span class="option-time">1-2 días hábiles</span>
                        </div>
                        <div class="option-price" id="express-price">$120.00</div>
                    </label>
                </div>
            </div>
            <div class="shipping-note">
                <i class="fas fa-info-circle"></i>
                Envío gratis en compras mayores a $500
            </div>
        </div>
        
        <style>
        .shipping-options {
            margin: 1rem 0;
        }
        .shipping-option {
            margin-bottom: 1rem;
        }
        .shipping-option input[type="radio"] {
            display: none;
        }
        .shipping-option label {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem;
            border: 2px solid #e1e5e9;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .shipping-option input[type="radio"]:checked + label {
            border-color: var(--primary-pink);
            background: rgba(232, 180, 203, 0.1);
        }
        .option-info strong {
            display: block;
            margin-bottom: 0.25rem;
        }
        .option-time {
            font-size: 0.9rem;
            color: #666;
        }
        .option-price {
            font-weight: bold;
            color: var(--primary-pink);
        }
        .shipping-note {
            background: #e8f5e8;
            padding: 0.75rem;
            border-radius: 8px;
            font-size: 0.9rem;
            color: #2d5a27;
        }
        </style>
    `;
    
    // Insertar antes de la sección de totales
    const totalsSection = checkoutContainer.querySelector('.checkout-totals');
    if (totalsSection) {
        totalsSection.insertAdjacentHTML('beforebegin', calculatorHTML);
        
        // Agregar event listeners
        document.querySelectorAll('input[name="shipping-type"]').forEach(radio => {
            radio.addEventListener('change', updateShippingCosts);
        });
        
        // Calcular costos iniciales
        updateShippingCosts();
    }
}

// Actualizar costos de envío
function updateShippingCosts() {
    const subtotal = window.getCartTotal ? window.getCartTotal() : 0;
    const selectedShipping = document.querySelector('input[name="shipping-type"]:checked')?.value || 'standard';
    
    const orderData = {
        subtotal: subtotal,
        destination: {
            city: document.getElementById('shipping-city')?.value || 'CDMX',
            state: 'CDMX'
        },
        shippingType: selectedShipping,
        weight: 1
    };
    
    const shippingInfo = calculateShippingCost(orderData);
    
    // Actualizar precios en la UI
    const standardPrice = document.getElementById('standard-price');
    const expressPrice = document.getElementById('express-price');
    const shippingElement = document.getElementById('checkout-shipping');
    
    if (standardPrice) {
        const standardCost = calculateShippingCost({...orderData, shippingType: 'standard'});
        standardPrice.textContent = standardCost.cost === 0 ? 'Gratis' : `$${standardCost.cost.toFixed(2)}`;
    }
    
    if (expressPrice) {
        const expressCost = calculateShippingCost({...orderData, shippingType: 'express'});
        expressPrice.textContent = expressCost.cost === 0 ? 'Gratis' : `$${expressCost.cost.toFixed(2)}`;
    }
    
    if (shippingElement) {
        shippingElement.textContent = shippingInfo.cost === 0 ? 'Gratis' : `$${shippingInfo.cost.toFixed(2)}`;
    }
    
    // Actualizar total
    const totalElement = document.getElementById('checkout-total');
    if (totalElement) {
        const tax = subtotal * 0.08;
        const total = subtotal + shippingInfo.cost + tax;
        totalElement.textContent = `$${total.toFixed(2)}`;
    }
}

// Función global para tracking
window.trackOrder = function(trackingNumber) {
    showTrackingModal(trackingNumber);
};

// Inicializar sistema
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializeShippingSystem, 1500);
});

// Exportar funciones
window.calculateShippingCost = calculateShippingCost;
window.createShipment = createShipment;
window.updateShipmentStatus = updateShipmentStatus;
window.getTrackingInfo = getTrackingInfo;
window.showTrackingModal = showTrackingModal;

console.log('Sistema de envíos cargado!');