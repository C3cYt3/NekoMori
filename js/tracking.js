// Order Tracking with Geolocation API for NekoMori ♡

const IPGEOLOCATION_API_KEY = '7fc49f41bed941feb93655105a4d74ec';
const GITHUB_URL = 'https://c3cyt3.github.io/NekoMori/';

// Shipping locations simulation (from Japan to various locations)
const shippingRoutes = {
    'Tokyo, Japan': { lat: 35.6762, lng: 139.6503, isOrigin: true },
    'Osaka, Japan': { lat: 34.6937, lng: 135.5023 },
    'Seoul, South Korea': { lat: 37.5665, lng: 126.9780 },
    'Shanghai, China': { lat: 31.2304, lng: 121.4737 },
    'Los Angeles, USA': { lat: 34.0522, lng: -118.2437 },
    'Mexico City, Mexico': { lat: 19.4326, lng: -99.1332 },
    'São Paulo, Brazil': { lat: -23.5505, lng: -46.6333 }
};

// Function to get user's location using IP Geolocation API
async function getUserLocation() {
    try {
        const response = await fetch(`https://api.ipgeolocation.io/ipgeo?apiKey=${IPGEOLOCATION_API_KEY}`);
        const data = await response.json();
        
        return {
            ip: data.ip,
            city: data.city,
            state: data.state_prov,
            country: data.country_name,
            lat: parseFloat(data.latitude),
            lng: parseFloat(data.longitude),
            currency: data.currency,
            flag: data.country_flag,
            emoji: data.country_emoji
        };
    } catch (error) {
        console.error('Error getting user location:', error);
        // Fallback to a default location (Mexico City)
        return {
            ip: '0.0.0.0',
            city: 'Ciudad de México',
            state: 'CDMX',
            country: 'México',
            lat: 19.4326,
            lng: -99.1332,
            currency: { code: 'MXN', symbol: '$' },
            flag: 'https://ipgeolocation.io/static/flags/mx_64.png',
            emoji: '🇲🇽'
        };
    }
}

// Function to calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Function to estimate shipping time based on distance
function estimateShippingTime(distance) {
    // Base shipping time calculation
    // 0-1000km: 2-4 days
    // 1000-5000km: 5-8 days  
    // 5000-10000km: 9-14 days
    // 10000+km: 15-21 days
    
    let minDays, maxDays;
    
    if (distance < 1000) {
        minDays = 2;
        maxDays = 4;
    } else if (distance < 5000) {
        minDays = 5;
        maxDays = 8;
    } else if (distance < 10000) {
        minDays = 9;
        maxDays = 14;
    } else {
        minDays = 15;
        maxDays = 21;
    }
    
    return { minDays, maxDays };
}

// Function to simulate order progress
function simulateOrderProgress(orderId, userLocation, estimatedDays) {
    const stages = [
        { name: 'Preparando pedido', progress: 10, duration: 0.5 },
        { name: 'Empacado', progress: 25, duration: 1 },
        { name: 'En tránsito desde Tokio', progress: 40, duration: 2 },
        { name: 'En aduana internacional', progress: 60, duration: 1 },
        { name: 'En tránsito local', progress: 80, duration: 1 },
        { name: 'En reparto', progress: 95, duration: 0.5 },
        { name: 'Entregado', progress: 100, duration: 0 }
    ];
    
    let currentStage = 0;
    let currentProgress = 0;
    
    const updateProgress = () => {
        if (currentStage < stages.length) {
            const stage = stages[currentStage];
            currentProgress = stage.progress;
            
            // Update UI
            updateTrackingUI(orderId, stage.name, currentProgress, userLocation, estimatedDays);
            
            // Move to next stage
            currentStage++;
            
            // Schedule next update
            if (currentStage < stages.length) {
                const nextUpdateTime = stage.duration * 60 * 1000; // Convert to milliseconds
                setTimeout(updateProgress, nextUpdateTime);
            }
        }
    };
    
    // Start the simulation
    updateProgress();
}

// Function to update tracking UI
function updateTrackingUI(orderId, status, progress, userLocation, estimatedDays) {
    const orderStatus = document.getElementById('order-status');
    const progressBar = document.getElementById('progress');
    const currentLocation = document.getElementById('current-location');
    const estimatedTime = document.getElementById('estimated-time');
    const deliveryDate = document.getElementById('delivery-date');
    
    if (orderStatus) orderStatus.textContent = status;
    if (progressBar) progressBar.style.width = `${progress}%`;
    
    if (currentLocation) {
        currentLocation.innerHTML = `${userLocation.city}, ${userLocation.state}, ${userLocation.country} ${userLocation.emoji}`;
    }
    
    if (estimatedTime) {
        const remainingDays = Math.max(0, estimatedDays.maxDays - Math.floor(progress / 100 * estimatedDays.maxDays));
        estimatedTime.textContent = remainingDays > 0 ? `${remainingDays} días` : 'Hoy';
    }
    
    if (deliveryDate) {
        const deliveryDateObj = new Date();
        deliveryDateObj.setDate(deliveryDateObj.getDate() + estimatedDays.maxDays);
        deliveryDate.textContent = deliveryDateObj.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

// Function to start order tracking
async function startOrderTracking(orderId) {
    try {
        // Get user location
        const userLocation = await getUserLocation();
        
        // Calculate distance from Tokyo (origin)
        const tokyoLocation = shippingRoutes['Tokyo, Japan'];
        const distance = calculateDistance(
            tokyoLocation.lat, tokyoLocation.lng,
            userLocation.lat, userLocation.lng
        );
        
        // Estimate shipping time
        const estimatedDays = estimateShippingTime(distance);
        
        // Show tracking modal
        const trackingModal = document.getElementById('tracking-modal');
        if (trackingModal) {
            trackingModal.style.display = 'block';
            
            // Initialize tracking info
            updateTrackingUI(orderId, 'Preparando pedido', 0, userLocation, estimatedDays);
            
            // Start progress simulation
            setTimeout(() => {
                simulateOrderProgress(orderId, userLocation, estimatedDays);
            }, 1000);
        }
        
        // Log tracking info for debugging
        console.log('Order Tracking Started:', {
            orderId,
            userLocation,
            distance: `${distance.toFixed(0)} km`,
            estimatedDays: `${estimatedDays.minDays}-${estimatedDays.maxDays} días`
        });
        
    } catch (error) {
        console.error('Error starting order tracking:', error);
        showMessage('Error al iniciar el seguimiento del pedido', 'error');
    }
}

// Function to show tracking for existing order
async function showOrderTracking(orderId) {
    const orders = JSON.parse(localStorage.getItem('nekomori-orders')) || [];
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        showMessage('Pedido no encontrado', 'error');
        return;
    }
    
    // Start tracking for existing order
    await startOrderTracking(orderId);
}

// Function to get shipping cost based on location
async function getShippingCost() {
    try {
        const userLocation = await getUserLocation();
        const tokyoLocation = shippingRoutes['Tokyo, Japan'];
        const distance = calculateDistance(
            tokyoLocation.lat, tokyoLocation.lng,
            userLocation.lat, userLocation.lng
        );
        
        // Calculate shipping cost based on distance
        let shippingCost;
        if (distance < 1000) {
            shippingCost = 5.99;
        } else if (distance < 5000) {
            shippingCost = 12.99;
        } else if (distance < 10000) {
            shippingCost = 19.99;
        } else {
            shippingCost = 29.99;
        }
        
        return {
            cost: shippingCost,
            currency: userLocation.currency.symbol,
            location: userLocation
        };
        
    } catch (error) {
        console.error('Error calculating shipping cost:', error);
        return { cost: 15.99, currency: '$', location: null };
    }
}

// Initialize tracking functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add tracking button to orders (if any exist)
    const orders = JSON.parse(localStorage.getItem('nekomori-orders')) || [];
    
    if (orders.length > 0) {
        // Add a tracking section to the page
        const trackingSection = document.createElement('div');
        trackingSection.className = 'tracking-section';
        trackingSection.innerHTML = `
            <div class="container">
                <h3>Seguimiento de Pedidos ♡</h3>
                <div class="orders-list">
                    ${orders.map(order => `
                        <div class="order-item">
                            <span>Pedido ${order.id} - $${order.total.toFixed(2)}</span>
                            <button onclick="showOrderTracking('${order.id}')" class="track-btn">
                                Rastrear ✧
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Insert before footer
        const footer = document.querySelector('.footer');
        if (footer) {
            footer.parentNode.insertBefore(trackingSection, footer);
        }
    }
});

// Export functions for global use
window.startOrderTracking = startOrderTracking;
window.showOrderTracking = showOrderTracking;
window.getUserLocation = getUserLocation;
window.getShippingCost = getShippingCost;