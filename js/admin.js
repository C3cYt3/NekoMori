// Admin Panel for NekoMori! - Firebase Integration

// Admin credentials (in production, this should be handled server-side)
const ADMIN_EMAIL = "admin@nekomori.com";
const ADMIN_PASSWORD = "NekoMori2024!";

let isAdmin = false;
let adminData = {
    users: [],
    orders: [],
    products: [],
    reviews: [],
    analytics: {}
};

// Show admin login
function showAdminLogin() {
    const password = prompt("Ingresa la contraseña de administrador:");
    if (password === ADMIN_PASSWORD) {
        isAdmin = true;
        showAdmin();
        loadAdminData();
    } else {
        alert("Contraseña incorrecta");
    }
}

// Show admin panel
function showAdmin() {
    if (!isAdmin) {
        showAdminLogin();
        return;
    }
    
    const adminModal = document.getElementById('admin-modal');
    if (adminModal) {
        adminModal.style.display = 'block';
        showAdminSection('users');
    }
}

// Hide admin panel
function hideAdmin() {
    const adminModal = document.getElementById('admin-modal');
    if (adminModal) {
        adminModal.style.display = 'none';
    }
}

// Show admin section
function showAdminSection(section) {
    // Update active tab
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const content = document.getElementById('admin-content');
    if (!content) return;
    
    switch (section) {
        case 'users':
            content.innerHTML = generateUsersSection();
            break;
        case 'orders':
            content.innerHTML = generateOrdersSection();
            break;
        case 'products':
            content.innerHTML = generateProductsSection();
            break;
        case 'analytics':
            content.innerHTML = generateAnalyticsSection();
            break;
        case 'reviews':
            content.innerHTML = generateReviewsSection();
            break;
        case 'settings':
            content.innerHTML = generateSettingsSection();
            break;
        default:
            content.innerHTML = '<p>Sección en desarrollo</p>';
    }
}

// Load admin data from Firebase
async function loadAdminData() {
    try {
        // Load users
        if (window.db) {
            const usersSnapshot = await window.db.collection('users').get();
            adminData.users = usersSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Load orders
            const ordersSnapshot = await window.db.collection('orders').get();
            adminData.orders = ordersSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Load products
            const productsSnapshot = await window.db.collection('products').get();
            adminData.products = productsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Load reviews
            const reviewsSnapshot = await window.db.collection('reviews').get();
            adminData.reviews = reviewsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Calculate analytics
            calculateAnalytics();
        }
    } catch (error) {
        console.error('Error loading admin data:', error);
    }
}

// Calculate analytics
function calculateAnalytics() {
    adminData.analytics = {
        totalUsers: adminData.users.length,
        totalOrders: adminData.orders.length,
        totalRevenue: adminData.orders.reduce((sum, order) => sum + (order.total || 0), 0),
        averageOrderValue: adminData.orders.length > 0 ? 
            adminData.orders.reduce((sum, order) => sum + (order.total || 0), 0) / adminData.orders.length : 0,
        totalProducts: adminData.products.length,
        totalReviews: adminData.reviews.length,
        averageRating: adminData.reviews.length > 0 ?
            adminData.reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / adminData.reviews.length : 0
    };
}

// Generate sections
function generateUsersSection() {
    return `
        <div class="admin-stats">
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.totalUsers}</div>
                <div class="admin-stat-label">Total Usuarios</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.users.filter(u => u.isActive).length}</div>
                <div class="admin-stat-label">Usuarios Activos</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.users.filter(u => u.createdAt && new Date(u.createdAt.toDate()).getMonth() === new Date().getMonth()).length}</div>
                <div class="admin-stat-label">Nuevos este mes</div>
            </div>
        </div>
        
        <div class="admin-section-header">
            <h3>Gestión de Usuarios</h3>
            <button class="admin-btn-small admin-btn-edit" onclick="exportUsers()">
                <i class="fas fa-download"></i> Exportar
            </button>
        </div>
        
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Fecha Registro</th>
                    <th>Estado</th>
                    <th>Pedidos</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${adminData.users.map(user => `
                    <tr>
                        <td>${user.id.substring(0, 8)}...</td>
                        <td>${user.displayName || user.name || 'N/A'}</td>
                        <td>${user.email}</td>
                        <td>${user.createdAt ? new Date(user.createdAt.toDate()).toLocaleDateString() : 'N/A'}</td>
                        <td><span class="status-badge ${user.isActive ? 'status-active' : 'status-inactive'}">${user.isActive ? 'Activo' : 'Inactivo'}</span></td>
                        <td>${adminData.orders.filter(o => o.userId === user.id).length}</td>
                        <td class="admin-actions">
                            <button class="admin-btn-small admin-btn-view" onclick="viewUser('${user.id}')">Ver</button>
                            <button class="admin-btn-small admin-btn-edit" onclick="editUser('${user.id}')">Editar</button>
                            <button class="admin-btn-small admin-btn-delete" onclick="deleteUser('${user.id}')">Eliminar</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function generateOrdersSection() {
    return `
        <div class="admin-stats">
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.totalOrders}</div>
                <div class="admin-stat-label">Total Pedidos</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">$${adminData.analytics.totalRevenue.toFixed(2)}</div>
                <div class="admin-stat-label">Ingresos Totales</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">$${adminData.analytics.averageOrderValue.toFixed(2)}</div>
                <div class="admin-stat-label">Valor Promedio</div>
            </div>
        </div>
        
        <div class="admin-section-header">
            <h3>Gestión de Pedidos</h3>
            <button class="admin-btn-small admin-btn-edit" onclick="exportOrders()">
                <i class="fas fa-download"></i> Exportar
            </button>
        </div>
        
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID Pedido</th>
                    <th>Usuario</th>
                    <th>Fecha</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Productos</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${adminData.orders.map(order => `
                    <tr>
                        <td>#${order.id}</td>
                        <td>${order.userEmail || 'N/A'}</td>
                        <td>${order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString() : 'N/A'}</td>
                        <td>$${order.total ? order.total.toFixed(2) : '0.00'}</td>
                        <td><span class="status-badge status-${order.status || 'pending'}">${order.status || 'Pendiente'}</span></td>
                        <td>${order.items ? order.items.length : 0} items</td>
                        <td class="admin-actions">
                            <button class="admin-btn-small admin-btn-view" onclick="viewOrder('${order.id}')">Ver</button>
                            <button class="admin-btn-small admin-btn-edit" onclick="updateOrderStatus('${order.id}')">Estado</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function generateProductsSection() {
    return `
        <div class="admin-stats">
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.totalProducts}</div>
                <div class="admin-stat-label">Total Productos</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.products.filter(p => p.inStock).length}</div>
                <div class="admin-stat-label">En Stock</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.products.filter(p => !p.inStock).length}</div>
                <div class="admin-stat-label">Agotados</div>
            </div>
        </div>
        
        <div class="admin-section-header">
            <h3>Gestión de Productos</h3>
            <button class="admin-btn-small admin-btn-edit" onclick="addProduct()">
                <i class="fas fa-plus"></i> Agregar
            </button>
        </div>
        
        <table class="admin-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${adminData.products.map(product => `
                    <tr>
                        <td>${product.id}</td>
                        <td>${product.name}</td>
                        <td>${product.category}</td>
                        <td>$${product.price ? product.price.toFixed(2) : '0.00'}</td>
                        <td>${product.stock || 0}</td>
                        <td><span class="status-badge ${product.inStock ? 'status-active' : 'status-inactive'}">${product.inStock ? 'Disponible' : 'Agotado'}</span></td>
                        <td class="admin-actions">
                            <button class="admin-btn-small admin-btn-view" onclick="viewProduct('${product.id}')">Ver</button>
                            <button class="admin-btn-small admin-btn-edit" onclick="editProduct('${product.id}')">Editar</button>
                            <button class="admin-btn-small admin-btn-delete" onclick="deleteProduct('${product.id}')">Eliminar</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function generateAnalyticsSection() {
    return `
        <div class="admin-stats">
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.totalUsers}</div>
                <div class="admin-stat-label">Usuarios Totales</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.totalOrders}</div>
                <div class="admin-stat-label">Pedidos Totales</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">$${adminData.analytics.totalRevenue.toFixed(2)}</div>
                <div class="admin-stat-label">Ingresos Totales</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">$${adminData.analytics.averageOrderValue.toFixed(2)}</div>
                <div class="admin-stat-label">Valor Promedio</div>
            </div>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
            <div class="admin-chart-container">
                <h4>Ventas por Mes</h4>
                <div id="sales-chart" style="height: 300px; background: #f5f5f5; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                    <p>Gráfico de ventas (Chart.js integration needed)</p>
                </div>
            </div>
            <div class="admin-chart-container">
                <h4>Productos Más Vendidos</h4>
                <div id="products-chart" style="height: 300px; background: #f5f5f5; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                    <p>Gráfico de productos (Chart.js integration needed)</p>
                </div>
            </div>
        </div>
    `;
}

function generateReviewsSection() {
    return `
        <div class="admin-stats">
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.totalReviews}</div>
                <div class="admin-stat-label">Total Reseñas</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.analytics.averageRating.toFixed(1)}</div>
                <div class="admin-stat-label">Calificación Promedio</div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-number">${adminData.reviews.filter(r => r.rating >= 4).length}</div>
                <div class="admin-stat-label">Reseñas Positivas</div>
            </div>
        </div>
        
        <div class="admin-section-header">
            <h3>Gestión de Reseñas</h3>
            <button class="admin-btn-small admin-btn-edit" onclick="exportReviews()">
                <i class="fas fa-download"></i> Exportar
            </button>
        </div>
        
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Usuario</th>
                    <th>Producto</th>
                    <th>Calificación</th>
                    <th>Comentario</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${adminData.reviews.map(review => `
                    <tr>
                        <td>${review.userName || 'Anónimo'}</td>
                        <td>${review.productName || 'N/A'}</td>
                        <td>${'⭐'.repeat(review.rating || 0)}</td>
                        <td>${(review.comment || '').substring(0, 50)}${review.comment && review.comment.length > 50 ? '...' : ''}</td>
                        <td>${review.createdAt ? new Date(review.createdAt.toDate()).toLocaleDateString() : 'N/A'}</td>
                        <td><span class="status-badge ${review.approved ? 'status-active' : 'status-pending'}">${review.approved ? 'Aprobada' : 'Pendiente'}</span></td>
                        <td class="admin-actions">
                            <button class="admin-btn-small admin-btn-view" onclick="viewReview('${review.id}')">Ver</button>
                            <button class="admin-btn-small admin-btn-edit" onclick="approveReview('${review.id}')">Aprobar</button>
                            <button class="admin-btn-small admin-btn-delete" onclick="deleteReview('${review.id}')">Eliminar</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function generateSettingsSection() {
    return `
        <div class="admin-settings">
            <h3>Configuración del Sistema</h3>
            
            <div class="settings-group">
                <h4>Configuración General</h4>
                <div class="setting-item">
                    <label>Nombre de la tienda</label>
                    <input type="text" value="NekoMori!" id="store-name">
                </div>
                <div class="setting-item">
                    <label>Email de contacto</label>
                    <input type="email" value="contacto@nekomori.com" id="contact-email">
                </div>
                <div class="setting-item">
                    <label>Moneda</label>
                    <select id="currency">
                        <option value="USD">USD ($)</option>
                        <option value="MXN" selected>MXN ($)</option>
                        <option value="EUR">EUR (€)</option>
                    </select>
                </div>
            </div>
            
            <div class="settings-group">
                <h4>Configuración de Envío</h4>
                <div class="setting-item">
                    <label>Envío gratis a partir de</label>
                    <input type="number" value="500" id="free-shipping-threshold">
                </div>
                <div class="setting-item">
                    <label>Costo de envío estándar</label>
                    <input type="number" value="50" id="standard-shipping-cost">
                </div>
            </div>
            
            <div class="settings-group">
                <h4>Configuración de Puntos de Lealtad</h4>
                <div class="setting-item">
                    <label>Puntos por peso gastado</label>
                    <input type="number" value="1" id="points-per-peso">
                </div>
                <div class="setting-item">
                    <label>Puntos por reseña</label>
                    <input type="number" value="25" id="points-per-review">
                </div>
            </div>
            
            <button class="admin-btn-edit" onclick="saveSettings()">
                <i class="fas fa-save"></i> Guardar Configuración
            </button>
        </div>
        
        <style>
        .admin-settings {
            max-width: 600px;
        }
        .settings-group {
            background: white;
            padding: 1.5rem;
            border-radius: 10px;
            margin-bottom: 1rem;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .settings-group h4 {
            color: var(--primary-pink);
            margin-bottom: 1rem;
        }
        .setting-item {
            margin-bottom: 1rem;
        }
        .setting-item label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 600;
        }
        .setting-item input,
        .setting-item select {
            width: 100%;
            padding: 0.8rem;
            border: 2px solid var(--light-pink);
            border-radius: 8px;
            font-size: 1rem;
        }
        </style>
    `;
}

// Admin action functions
function viewUser(userId) {
    const user = adminData.users.find(u => u.id === userId);
    if (user) {
        alert(`Usuario: ${user.displayName || user.name}\nEmail: ${user.email}\nFecha registro: ${user.createdAt ? new Date(user.createdAt.toDate()).toLocaleDateString() : 'N/A'}`);
    }
}

function editUser(userId) {
    alert('Función de edición en desarrollo');
}

function deleteUser(userId) {
    if (confirm('¿Confirmas eliminar este usuario?')) {
        // Delete from Firebase
        if (window.db) {
            window.db.collection('users').doc(userId).delete()
                .then(() => {
                    alert('Usuario eliminado');
                    loadAdminData();
                    showAdminSection('users');
                })
                .catch(error => {
                    console.error('Error deleting user:', error);
                    alert('Error al eliminar usuario');
                });
        }
    }
}

function viewOrder(orderId) {
    const order = adminData.orders.find(o => o.id === orderId);
    if (order) {
        alert(`Pedido: #${order.id}\nTotal: $${order.total}\nEstado: ${order.status}\nProductos: ${order.items ? order.items.length : 0}`);
    }
}

function updateOrderStatus(orderId) {
    const newStatus = prompt('Nuevo estado (processing, shipped, delivered):');
    if (newStatus && window.db) {
        window.db.collection('orders').doc(orderId).update({
            status: newStatus,
            updatedAt: new Date()
        }).then(() => {
            alert('Estado actualizado');
            loadAdminData();
            showAdminSection('orders');
        }).catch(error => {
            console.error('Error updating order:', error);
            alert('Error al actualizar pedido');
        });
    }
}

function approveReview(reviewId) {
    if (window.db) {
        window.db.collection('reviews').doc(reviewId).update({
            approved: true,
            approvedAt: new Date()
        }).then(() => {
            alert('Reseña aprobada');
            loadAdminData();
            showAdminSection('reviews');
        }).catch(error => {
            console.error('Error approving review:', error);
            alert('Error al aprobar reseña');
        });
    }
}

function exportUsers() {
    const csv = 'ID,Nombre,Email,Fecha Registro,Estado\n' + 
        adminData.users.map(user => 
            `${user.id},${user.displayName || user.name || 'N/A'},${user.email},${user.createdAt ? new Date(user.createdAt.toDate()).toLocaleDateString() : 'N/A'},${user.isActive ? 'Activo' : 'Inactivo'}`
        ).join('\n');
    
    downloadCSV(csv, 'usuarios.csv');
}

function exportOrders() {
    const csv = 'ID,Usuario,Fecha,Total,Estado\n' + 
        adminData.orders.map(order => 
            `${order.id},${order.userEmail || 'N/A'},${order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString() : 'N/A'},${order.total || 0},${order.status || 'Pendiente'}`
        ).join('\n');
    
    downloadCSV(csv, 'pedidos.csv');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function saveSettings() {
    alert('Configuración guardada (función en desarrollo)');
}

// Show admin button for development (remove in production)
document.addEventListener('DOMContentLoaded', function() {
    // Show admin button after 3 seconds (for demo purposes)
    setTimeout(() => {
        const adminBtn = document.getElementById('admin-btn');
        if (adminBtn) {
            adminBtn.style.display = 'block';
        }
    }, 3000);
});

// Export functions
window.showAdminLogin = showAdminLogin;
window.showAdmin = showAdmin;
window.hideAdmin = hideAdmin;
window.showAdminSection = showAdminSection;