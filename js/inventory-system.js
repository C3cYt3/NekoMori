// Sistema de Inventario Dinámico - NekoMori!
console.log('Cargando sistema de inventario dinámico...');

// Estado del inventario
let inventoryData = new Map();
let reservedStock = new Map();
let lowStockAlerts = new Set();

// Configuración del inventario
const INVENTORY_CONFIG = {
    lowStockThreshold: 5,
    reservationTimeout: 15 * 60 * 1000, // 15 minutos
    autoReorderThreshold: 2,
    maxReservationTime: 30 * 60 * 1000 // 30 minutos máximo
};

// Inicializar sistema de inventario
async function initializeInventorySystem() {
    try {
        console.log('Inicializando sistema de inventario...');
        
        // Cargar inventario desde Firebase
        await loadInventoryFromFirebase();
        
        // Configurar listeners en tiempo real
        setupRealtimeInventoryListeners();
        
        // Iniciar limpieza automática de reservas
        startReservationCleanup();
        
        // Configurar alertas de stock bajo
        setupLowStockMonitoring();
        
        console.log('Sistema de inventario inicializado correctamente');
        
    } catch (error) {
        console.error('Error inicializando inventario:', error);
    }
}

// Cargar inventario desde Firebase
async function loadInventoryFromFirebase() {
    try {
        if (window.db) {
            const snapshot = await window.db.collection('inventory').get();
            
            snapshot.forEach(doc => {
                const data = doc.data();
                inventoryData.set(doc.id, {
                    productId: doc.id,
                    stock: data.stock || 0,
                    reserved: data.reserved || 0,
                    available: (data.stock || 0) - (data.reserved || 0),
                    lowStockThreshold: data.lowStockThreshold || INVENTORY_CONFIG.lowStockThreshold,
                    autoReorder: data.autoReorder || false,
                    supplier: data.supplier || null,
                    lastUpdated: data.lastUpdated || new Date(),
                    totalSold: data.totalSold || 0,
                    reorderPoint: data.reorderPoint || INVENTORY_CONFIG.autoReorderThreshold
                });
            });
            
            console.log(`Inventario cargado: ${inventoryData.size} productos`);
            updateInventoryUI();
        }
    } catch (error) {
        console.error('Error cargando inventario:', error);
    }
}

// Configurar listeners en tiempo real
function setupRealtimeInventoryListeners() {
    if (window.db) {
        window.db.collection('inventory').onSnapshot((snapshot) => {
            snapshot.docChanges().forEach((change) => {
                const productId = change.doc.id;
                const data = change.doc.data();
                
                if (change.type === 'added' || change.type === 'modified') {
                    inventoryData.set(productId, {
                        productId: productId,
                        stock: data.stock || 0,
                        reserved: data.reserved || 0,
                        available: (data.stock || 0) - (data.reserved || 0),
                        lowStockThreshold: data.lowStockThreshold || INVENTORY_CONFIG.lowStockThreshold,
                        autoReorder: data.autoReorder || false,
                        supplier: data.supplier || null,
                        lastUpdated: data.lastUpdated || new Date(),
                        totalSold: data.totalSold || 0,
                        reorderPoint: data.reorderPoint || INVENTORY_CONFIG.autoReorderThreshold
                    });
                    
                    // Actualizar UI en tiempo real
                    updateProductAvailability(productId);
                    checkLowStock(productId);
                }
                
                if (change.type === 'removed') {
                    inventoryData.delete(productId);
                }
            });
            
            updateInventoryUI();
        });
    }
}

// Verificar disponibilidad de producto
function checkProductAvailability(productId, quantity = 1) {
    const inventory = inventoryData.get(productId.toString());
    
    if (!inventory) {
        return {
            available: false,
            reason: 'Producto no encontrado en inventario',
            stock: 0,
            maxQuantity: 0
        };
    }
    
    const availableStock = inventory.available;
    
    if (availableStock <= 0) {
        return {
            available: false,
            reason: 'Producto agotado',
            stock: inventory.stock,
            maxQuantity: 0
        };
    }
    
    if (quantity > availableStock) {
        return {
            available: false,
            reason: `Solo hay ${availableStock} unidades disponibles`,
            stock: inventory.stock,
            maxQuantity: availableStock
        };
    }
    
    return {
        available: true,
        reason: 'Producto disponible',
        stock: inventory.stock,
        maxQuantity: availableStock
    };
}

// Reservar stock temporalmente
async function reserveStock(productId, quantity, userId = 'guest') {
    try {
        const availability = checkProductAvailability(productId, quantity);
        
        if (!availability.available) {
            throw new Error(availability.reason);
        }
        
        const reservationId = generateReservationId();
        const reservation = {
            id: reservationId,
            productId: productId.toString(),
            quantity: quantity,
            userId: userId,
            timestamp: Date.now(),
            expiresAt: Date.now() + INVENTORY_CONFIG.reservationTimeout
        };
        
        // Guardar reserva localmente
        if (!reservedStock.has(productId.toString())) {
            reservedStock.set(productId.toString(), []);
        }
        reservedStock.get(productId.toString()).push(reservation);
        
        // Actualizar inventario en Firebase
        if (window.db) {
            const inventoryRef = window.db.collection('inventory').doc(productId.toString());
            await inventoryRef.update({
                reserved: window.firebase.firestore.FieldValue.increment(quantity),
                lastUpdated: new Date()
            });
        }
        
        // Actualizar inventario local
        const inventory = inventoryData.get(productId.toString());
        if (inventory) {
            inventory.reserved += quantity;
            inventory.available = inventory.stock - inventory.reserved;
            inventoryData.set(productId.toString(), inventory);
        }
        
        // Programar liberación automática
        setTimeout(() => {
            releaseReservation(reservationId);
        }, INVENTORY_CONFIG.reservationTimeout);
        
        console.log(`Stock reservado: ${quantity} unidades del producto ${productId}`);
        updateProductAvailability(productId);
        
        return {
            success: true,
            reservationId: reservationId,
            expiresAt: reservation.expiresAt
        };
        
    } catch (error) {
        console.error('Error reservando stock:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Liberar reserva
async function releaseReservation(reservationId) {
    try {
        let foundReservation = null;
        let productId = null;
        
        // Buscar la reserva
        for (const [pid, reservations] of reservedStock.entries()) {
            const index = reservations.findIndex(r => r.id === reservationId);
            if (index !== -1) {
                foundReservation = reservations[index];
                productId = pid;
                reservations.splice(index, 1);
                break;
            }
        }
        
        if (!foundReservation) {
            console.log('Reserva no encontrada:', reservationId);
            return;
        }
        
        // Actualizar Firebase
        if (window.db) {
            const inventoryRef = window.db.collection('inventory').doc(productId);
            await inventoryRef.update({
                reserved: window.firebase.firestore.FieldValue.increment(-foundReservation.quantity),
                lastUpdated: new Date()
            });
        }
        
        // Actualizar inventario local
        const inventory = inventoryData.get(productId);
        if (inventory) {
            inventory.reserved -= foundReservation.quantity;
            inventory.available = inventory.stock - inventory.reserved;
            inventoryData.set(productId, inventory);
        }
        
        console.log(`Reserva liberada: ${foundReservation.quantity} unidades del producto ${productId}`);
        updateProductAvailability(productId);
        
    } catch (error) {
        console.error('Error liberando reserva:', error);
    }
}

// Confirmar venta y reducir stock
async function confirmSale(productId, quantity, orderId) {
    try {
        const inventory = inventoryData.get(productId.toString());
        
        if (!inventory) {
            throw new Error('Producto no encontrado en inventario');
        }
        
        if (inventory.stock < quantity) {
            throw new Error('Stock insuficiente para confirmar venta');
        }
        
        // Actualizar Firebase
        if (window.db) {
            const inventoryRef = window.db.collection('inventory').doc(productId.toString());
            await inventoryRef.update({
                stock: window.firebase.firestore.FieldValue.increment(-quantity),
                reserved: window.firebase.firestore.FieldValue.increment(-quantity),
                totalSold: window.firebase.firestore.FieldValue.increment(quantity),
                lastSold: new Date(),
                lastUpdated: new Date()
            });
            
            // Registrar movimiento de inventario
            await window.db.collection('inventory_movements').add({
                productId: productId.toString(),
                type: 'sale',
                quantity: -quantity,
                orderId: orderId,
                timestamp: new Date(),
                previousStock: inventory.stock,
                newStock: inventory.stock - quantity
            });
        }
        
        // Actualizar inventario local
        inventory.stock -= quantity;
        inventory.reserved -= quantity;
        inventory.available = inventory.stock - inventory.reserved;
        inventory.totalSold += quantity;
        inventoryData.set(productId.toString(), inventory);
        
        // Verificar si necesita reorden automático
        if (inventory.autoReorder && inventory.stock <= inventory.reorderPoint) {
            await triggerAutoReorder(productId.toString());
        }
        
        console.log(`Venta confirmada: ${quantity} unidades del producto ${productId}`);
        updateProductAvailability(productId);
        checkLowStock(productId);
        
        return { success: true };
        
    } catch (error) {
        console.error('Error confirmando venta:', error);
        return { success: false, error: error.message };
    }
}

// Actualizar disponibilidad en UI
function updateProductAvailability(productId) {
    const inventory = inventoryData.get(productId.toString());
    const productCards = document.querySelectorAll(`[data-product-id="${productId}"]`);
    
    productCards.forEach(card => {
        const addToCartBtn = card.querySelector('.add-to-cart');
        const stockIndicator = card.querySelector('.stock-indicator');
        
        if (!inventory || inventory.available <= 0) {
            // Producto agotado
            if (addToCartBtn) {
                addToCartBtn.disabled = true;
                addToCartBtn.innerHTML = '<i class="fas fa-times"></i> Agotado';
                addToCartBtn.classList.add('out-of-stock');
            }
            
            if (stockIndicator) {
                stockIndicator.textContent = 'Agotado';
                stockIndicator.className = 'stock-indicator out-of-stock';
            } else {
                // Crear indicador si no existe
                const indicator = document.createElement('div');
                indicator.className = 'stock-indicator out-of-stock';
                indicator.textContent = 'Agotado';
                card.appendChild(indicator);
            }
        } else if (inventory.available <= inventory.lowStockThreshold) {
            // Stock bajo
            if (addToCartBtn) {
                addToCartBtn.disabled = false;
                addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> Agregar al Carrito';
                addToCartBtn.classList.remove('out-of-stock');
            }
            
            if (stockIndicator) {
                stockIndicator.textContent = `¡Solo ${inventory.available} disponibles!`;
                stockIndicator.className = 'stock-indicator low-stock';
            } else {
                const indicator = document.createElement('div');
                indicator.className = 'stock-indicator low-stock';
                indicator.textContent = `¡Solo ${inventory.available} disponibles!`;
                card.appendChild(indicator);
            }
        } else {
            // Stock normal
            if (addToCartBtn) {
                addToCartBtn.disabled = false;
                addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> Agregar al Carrito';
                addToCartBtn.classList.remove('out-of-stock');
            }
            
            if (stockIndicator) {
                stockIndicator.textContent = `${inventory.available} disponibles`;
                stockIndicator.className = 'stock-indicator in-stock';
            }
        }
    });
}

// Verificar stock bajo
function checkLowStock(productId) {
    const inventory = inventoryData.get(productId.toString());
    
    if (inventory && inventory.available <= inventory.lowStockThreshold && inventory.available > 0) {
        if (!lowStockAlerts.has(productId.toString())) {
            lowStockAlerts.add(productId.toString());
            showLowStockAlert(productId, inventory.available);
        }
    } else {
        lowStockAlerts.delete(productId.toString());
    }
}

// Mostrar alerta de stock bajo
function showLowStockAlert(productId, availableStock) {
    if (window.showMessage) {
        window.showMessage(`Stock bajo: Solo ${availableStock} unidades del producto ${productId}`, 'warning');
    }
    
    // Notificar a administradores
    notifyAdminsLowStock(productId, availableStock);
}

// Notificar a administradores sobre stock bajo
async function notifyAdminsLowStock(productId, availableStock) {
    try {
        if (window.db) {
            await window.db.collection('admin_notifications').add({
                type: 'low_stock',
                productId: productId,
                availableStock: availableStock,
                message: `Stock bajo: Solo ${availableStock} unidades disponibles`,
                timestamp: new Date(),
                read: false,
                priority: 'medium'
            });
        }
    } catch (error) {
        console.error('Error notificando stock bajo:', error);
    }
}

// Trigger auto reorder
async function triggerAutoReorder(productId) {
    try {
        const inventory = inventoryData.get(productId);
        
        if (!inventory || !inventory.supplier) {
            console.log('No se puede hacer reorden automático: falta información del proveedor');
            return;
        }
        
        const reorderQuantity = inventory.lowStockThreshold * 3; // Ordenar 3x el threshold
        
        // Crear orden de reabastecimiento
        const reorderData = {
            productId: productId,
            quantity: reorderQuantity,
            supplier: inventory.supplier,
            status: 'pending',
            createdAt: new Date(),
            estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
            cost: reorderQuantity * (inventory.cost || 0)
        };
        
        if (window.db) {
            await window.db.collection('reorders').add(reorderData);
        }
        
        // Notificar administradores
        if (window.db) {
            await window.db.collection('admin_notifications').add({
                type: 'auto_reorder',
                productId: productId,
                quantity: reorderQuantity,
                message: `Reorden automático creado: ${reorderQuantity} unidades`,
                timestamp: new Date(),
                read: false,
                priority: 'high'
            });
        }
        
        console.log(`Reorden automático creado para producto ${productId}: ${reorderQuantity} unidades`);
        
    } catch (error) {
        console.error('Error en reorden automático:', error);
    }
}

// Configurar monitoreo de stock bajo
function setupLowStockMonitoring() {
    setInterval(() => {
        inventoryData.forEach((inventory, productId) => {
            checkLowStock(productId);
        });
    }, 60000); // Verificar cada minuto
}

// Iniciar limpieza automática de reservas
function startReservationCleanup() {
    setInterval(() => {
        const now = Date.now();
        
        reservedStock.forEach((reservations, productId) => {
            const expiredReservations = reservations.filter(r => r.expiresAt <= now);
            
            expiredReservations.forEach(reservation => {
                releaseReservation(reservation.id);
            });
        });
    }, 30000); // Limpiar cada 30 segundos
}

// Actualizar UI del inventario
function updateInventoryUI() {
    // Actualizar todos los productos visibles
    inventoryData.forEach((inventory, productId) => {
        updateProductAvailability(productId);
    });
    
    // Actualizar contador de productos disponibles
    const availableProducts = Array.from(inventoryData.values()).filter(inv => inv.available > 0).length;
    const totalProducts = inventoryData.size;
    
    console.log(`Inventario actualizado: ${availableProducts}/${totalProducts} productos disponibles`);
}

// Generar ID de reserva
function generateReservationId() {
    return 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Integrar con el sistema de carrito existente
function integrateWithCart() {
    // Interceptar función addToCart existente
    const originalAddToCart = window.addToCart;
    
    window.addToCart = async function(productId) {
        try {
            // Verificar disponibilidad
            const availability = checkProductAvailability(productId, 1);
            
            if (!availability.available) {
                if (window.showMessage) {
                    window.showMessage(availability.reason, 'error');
                }
                return;
            }
            
            // Reservar stock temporalmente
            const reservation = await reserveStock(productId, 1, window.currentUser?.uid || 'guest');
            
            if (!reservation.success) {
                if (window.showMessage) {
                    window.showMessage(reservation.error, 'error');
                }
                return;
            }
            
            // Llamar función original
            if (originalAddToCart) {
                originalAddToCart(productId);
            }
            
            // Guardar ID de reserva en el item del carrito
            if (window.cart) {
                const cartItem = window.cart.find(item => item.id === productId);
                if (cartItem) {
                    cartItem.reservationId = reservation.reservationId;
                    cartItem.reservationExpires = reservation.expiresAt;
                }
            }
            
        } catch (error) {
            console.error('Error agregando al carrito:', error);
            if (window.showMessage) {
                window.showMessage('Error agregando producto al carrito', 'error');
            }
        }
    };
}

// Inicializar sistema
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(async () => {
        await initializeInventorySystem();
        integrateWithCart();
    }, 1000);
});

// Exportar funciones
window.checkProductAvailability = checkProductAvailability;
window.reserveStock = reserveStock;
window.releaseReservation = releaseReservation;
window.confirmSale = confirmSale;
window.updateProductAvailability = updateProductAvailability;
window.inventoryData = inventoryData;

console.log('Sistema de inventario dinámico cargado!');