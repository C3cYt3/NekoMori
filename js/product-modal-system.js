// Product Modal System for NekoMori! - Detailed Product View
console.log('🛍️ Loading Product Modal System...');

class ProductModalSystem {
    constructor() {
        this.currentProduct = null;
        this.modalElement = null;
        this.initialized = false;
    }

    // Initialize the modal system
    initialize() {
        if (this.initialized) return;
        
        console.log('🌸 Initializing Product Modal System...');
        
        // Create modal HTML
        this.createModalHTML();
        
        // Add click listeners to all products
        this.addProductClickListeners();
        
        // Add modal styles
        this.addModalStyles();
        
        this.initialized = true;
        console.log('✅ Product Modal System initialized');
    }

    // Create the modal HTML structure
    createModalHTML() {
        const modalHTML = `
            <div id="product-modal" class="product-modal" style="display: none;">
                <div class="modal-overlay" onclick="closeProductModal()"></div>
                <div class="modal-container">
                    <div class="modal-header">
                        <button class="modal-close" onclick="closeProductModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="modal-content">
                        <div class="modal-left">
                            <div class="product-image-large">
                                <div class="image-container" id="modal-product-image">
                                    <!-- Product image will be inserted here -->
                                </div>
                                <div class="image-badges">
                                    <span class="badge-new">✨ Nuevo</span>
                                    <span class="badge-popular">🌟 Popular</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="modal-right">
                            <div class="product-details">
                                <div class="product-category" id="modal-category">
                                    <!-- Category will be inserted here -->
                                </div>
                                
                                <h1 class="product-title" id="modal-title">
                                    <!-- Product title will be inserted here -->
                                </h1>
                                
                                <div class="product-rating-detailed" id="modal-rating">
                                    <!-- Rating will be inserted here -->
                                </div>
                                
                                <div class="product-price-section">
                                    <div class="price-main" id="modal-price">
                                        <!-- Price will be inserted here -->
                                    </div>
                                    <div class="price-info">
                                        <span class="price-note">💝 Precio especial NekoMori</span>
                                    </div>
                                </div>
                                
                                <div class="product-description-full" id="modal-description">
                                    <!-- Full description will be inserted here -->
                                </div>
                                
                                <div class="product-features">
                                    <h3>🌸 Características especiales:</h3>
                                    <ul id="modal-features">
                                        <!-- Features will be inserted here -->
                                    </ul>
                                </div>
                                
                                <div class="delivery-info">
                                    <h3>🚚 Información de entrega:</h3>
                                    <div class="delivery-details">
                                        <div class="delivery-item">
                                            <span class="delivery-icon">📦</span>
                                            <div class="delivery-text">
                                                <strong>Envío estándar:</strong>
                                                <span id="modal-delivery-date">3-5 días hábiles</span>
                                            </div>
                                        </div>
                                        <div class="delivery-item">
                                            <span class="delivery-icon">⚡</span>
                                            <div class="delivery-text">
                                                <strong>Envío express:</strong>
                                                <span>1-2 días hábiles (+$5.99)</span>
                                            </div>
                                        </div>
                                        <div class="delivery-item">
                                            <span class="delivery-icon">🌸</span>
                                            <div class="delivery-text">
                                                <strong>Empaque kawaii:</strong>
                                                <span>Incluido gratis ♡</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="product-actions-modal">
                                    <div class="quantity-selector">
                                        <label>Cantidad:</label>
                                        <div class="quantity-controls">
                                            <button class="qty-btn" onclick="changeQuantity(-1)">-</button>
                                            <input type="number" id="modal-quantity" value="1" min="1" max="10">
                                            <button class="qty-btn" onclick="changeQuantity(1)">+</button>
                                        </div>
                                    </div>
                                    
                                    <div class="action-buttons">
                                        <button class="btn-favorite-modal" id="modal-favorite-btn" onclick="toggleFavoriteModal()">
                                            <i class="far fa-heart"></i>
                                            <span>Agregar a favoritos</span>
                                        </button>
                                        
                                        <button class="btn-add-cart-modal" onclick="addToCartModal()">
                                            <i class="fas fa-shopping-cart"></i>
                                            <span>Agregar al carrito</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="modal-footer">
                        <div class="similar-products">
                            <h3>🌟 Productos similares que te pueden gustar:</h3>
                            <div class="similar-products-grid" id="modal-similar-products">
                                <!-- Similar products will be inserted here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.modalElement = document.getElementById('product-modal');
    }

    // Add click listeners to product cards
    addProductClickListeners() {
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            // Add click listener to the card (but not to buttons)
            card.addEventListener('click', (e) => {
                // Don't open modal if clicking on buttons
                if (e.target.closest('.product-actions') || 
                    e.target.closest('button') || 
                    e.target.closest('.favorite-btn') || 
                    e.target.closest('.add-to-cart')) {
                    return;
                }
                
                this.openProductModal(card);
            });
            
            // Add hover effect to indicate clickability
            card.style.cursor = 'pointer';
            card.title = 'Click para ver detalles del producto';
        });
    }

    // Open product modal
    openProductModal(productCard) {
        console.log('🛍️ Opening product modal...');
        
        this.currentProduct = this.extractProductData(productCard);
        this.populateModal(this.currentProduct);
        this.showModal();
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    // Extract product data from card
    extractProductData(card) {
        const productData = {
            id: this.extractProductId(card),
            name: card.getAttribute('data-name') || card.querySelector('h3')?.textContent || 'Producto',
            category: card.getAttribute('data-category') || 'general',
            price: card.getAttribute('data-price') || this.extractPrice(card),
            rating: card.getAttribute('data-rating') || '4.5',
            image: this.extractImage(card),
            description: card.querySelector('p')?.textContent || 'Descripción no disponible',
            element: card
        };
        
        // Generate additional data
        productData.fullDescription = this.generateFullDescription(productData);
        productData.features = this.generateFeatures(productData);
        productData.deliveryDate = this.calculateDeliveryDate();
        
        return productData;
    }

    // Extract product ID
    extractProductId(card) {
        // Try to get ID from onclick attributes
        const favoriteBtn = card.querySelector('.favorite-btn');
        const cartBtn = card.querySelector('.add-to-cart');
        
        if (favoriteBtn && favoriteBtn.onclick) {
            const match = favoriteBtn.onclick.toString().match(/toggleFavorite\((\d+)\)/);
            if (match) return parseInt(match[1]);
        }
        
        if (cartBtn && cartBtn.onclick) {
            const match = cartBtn.onclick.toString().match(/addToCart\((\d+)\)/);
            if (match) return parseInt(match[1]);
        }
        
        return Math.floor(Math.random() * 1000);
    }

    // Extract price from card
    extractPrice(card) {
        const priceElement = card.querySelector('.product-price');
        if (priceElement) {
            const priceText = priceElement.textContent.replace('$', '');
            return parseFloat(priceText) || 0;
        }
        return 0;
    }

    // Extract image from card
    extractImage(card) {
        const img = card.querySelector('.product-image img');
        if (img && img.src && !img.src.includes('data:')) {
            return img.src;
        }
        
        // Fallback to emoji
        const imageDiv = card.querySelector('.product-image');
        return imageDiv ? imageDiv.textContent : '📦';
    }

    // Generate full description
    generateFullDescription(product) {
        const descriptions = {
            manga: `Sumérgete en el fascinante mundo del manga japonés con esta increíble edición. 
                   Cada página está cuidadosamente traducida y adaptada para ofrecerte la mejor experiencia de lectura. 
                   Incluye páginas a color, ilustraciones exclusivas y contenido adicional que no encontrarás en otras ediciones. 
                   Perfecto para coleccionistas y fanáticos del anime y manga. ✨`,
            
            comics: `Descubre las aventuras más emocionantes del mundo de los superhéroes con esta edición especial. 
                    Arte espectacular, historia envolvente y personajes icónicos te esperan en cada página. 
                    Incluye portadas variantes, páginas de arte conceptual y contenido exclusivo para coleccionistas. 
                    Una adición imprescindible para cualquier fan de los cómics. 🦸‍♂️`,
            
            music: `Experimenta la música japonesa en su máxima calidad con esta edición especial. 
                   Incluye CD de alta calidad, photobook exclusivo con más de 50 páginas, photocards coleccionables, 
                   stickers holográficos y contenido digital exclusivo. Empaque premium con acabados especiales 
                   que lo convierten en una pieza de colección única. 🎵`
        };
        
        return descriptions[product.category] || descriptions.manga;
    }

    // Generate features list
    generateFeatures(product) {
        const features = {
            manga: [
                'Traducción oficial al español',
                'Papel de alta calidad',
                'Páginas a color incluidas',
                'Formato original japonés',
                'Contenido adicional exclusivo'
            ],
            comics: [
                'Edición de coleccionista',
                'Portada variante exclusiva',
                'Papel couché premium',
                'Arte conceptual incluido',
                'Numeración limitada'
            ],
            music: [
                'CD de audio de alta calidad',
                'Photobook de 50+ páginas',
                'Photocards coleccionables',
                'Stickers holográficos',
                'Contenido digital exclusivo',
                'Empaque premium'
            ]
        };
        
        return features[product.category] || features.manga;
    }

    // Calculate delivery date
    calculateDeliveryDate() {
        const today = new Date();
        const deliveryDate = new Date(today);
        deliveryDate.setDate(today.getDate() + Math.floor(Math.random() * 3) + 3); // 3-5 days
        
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        return deliveryDate.toLocaleDateString('es-ES', options);
    }

    // Populate modal with product data
    populateModal(product) {
        // Basic info
        document.getElementById('modal-title').textContent = product.name;
        document.getElementById('modal-category').textContent = this.getCategoryName(product.category);
        document.getElementById('modal-price').textContent = `$${product.price}`;
        document.getElementById('modal-description').textContent = product.fullDescription;
        document.getElementById('modal-delivery-date').textContent = product.deliveryDate;
        
        // Image
        const imageContainer = document.getElementById('modal-product-image');
        if (product.image.startsWith('http') || product.image.startsWith('imgproyecto/')) {
            imageContainer.innerHTML = `<img src="${product.image}" alt="${product.name}" />`;
        } else {
            imageContainer.innerHTML = `<div class="emoji-large">${product.image}</div>`;
        }
        
        // Rating
        const rating = parseFloat(product.rating);
        const stars = '⭐'.repeat(Math.floor(rating));
        document.getElementById('modal-rating').innerHTML = `
            <div class="stars-large">${stars}</div>
            <div class="rating-text">${rating}/5 (${Math.floor(Math.random() * 500) + 100} reseñas)</div>
        `;
        
        // Features
        const featuresList = document.getElementById('modal-features');
        featuresList.innerHTML = product.features.map(feature => 
            `<li><span class="feature-icon">✨</span> ${feature}</li>`
        ).join('');
        
        // Similar products
        this.populateSimilarProducts(product);
        
        // Update favorite button state
        this.updateFavoriteButton(product.id);
    }

    // Get category display name
    getCategoryName(category) {
        const names = {
            manga: '📚 Manga',
            comics: '⋆ Comics',
            music: '♪ Música'
        };
        return names[category] || '📦 Producto';
    }

    // Populate similar products
    populateSimilarProducts(currentProduct) {
        const allProducts = document.querySelectorAll('.product-card');
        const similarProducts = Array.from(allProducts)
            .filter(card => {
                const category = card.getAttribute('data-category');
                return category === currentProduct.category && 
                       this.extractProductId(card) !== currentProduct.id;
            })
            .slice(0, 4);
        
        const similarGrid = document.getElementById('modal-similar-products');
        similarGrid.innerHTML = similarProducts.map(card => {
            const name = card.getAttribute('data-name') || card.querySelector('h3')?.textContent;
            const price = card.getAttribute('data-price') || this.extractPrice(card);
            const image = this.extractImage(card);
            const id = this.extractProductId(card);
            
            return `
                <div class="similar-product-card" onclick="openSimilarProduct(${id})">
                    <div class="similar-image">
                        ${image.startsWith('http') || image.startsWith('imgproyecto/') ? 
                          `<img src="${image}" alt="${name}" />` : 
                          `<div class="emoji-small">${image}</div>`}
                    </div>
                    <div class="similar-info">
                        <h4>${name}</h4>
                        <div class="similar-price">$${price}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Show modal
    showModal() {
        if (this.modalElement) {
            this.modalElement.style.display = 'flex';
            setTimeout(() => {
                this.modalElement.classList.add('modal-active');
            }, 10);
        }
    }

    // Hide modal
    hideModal() {
        if (this.modalElement) {
            this.modalElement.classList.remove('modal-active');
            setTimeout(() => {
                this.modalElement.style.display = 'none';
                document.body.style.overflow = 'auto';
            }, 300);
        }
    }

    // Update favorite button
    updateFavoriteButton(productId) {
        const favorites = JSON.parse(localStorage.getItem('nekomori-favorites')) || [];
        const favoriteBtn = document.getElementById('modal-favorite-btn');
        const isFavorite = favorites.includes(productId);
        
        if (isFavorite) {
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i><span>En favoritos</span>';
            favoriteBtn.classList.add('favorited');
        } else {
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i><span>Agregar a favoritos</span>';
            favoriteBtn.classList.remove('favorited');
        }
    }

    // Add modal styles
    addModalStyles() {
        const style = document.createElement('style');
        style.id = 'product-modal-styles';
        style.textContent = `
            .product-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .product-modal.modal-active {
                opacity: 1;
            }

            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(5px);
            }

            .modal-container {
                position: relative;
                background: linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%);
                border-radius: 25px;
                max-width: 1000px;
                max-height: 95vh;
                width: 90%;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(255, 105, 180, 0.3);
                border: 3px solid #ffb6c1;
                transform: scale(0.9);
                transition: transform 0.3s ease;
            }

            .product-modal.modal-active .modal-container {
                transform: scale(1);
            }

            .modal-header {
                position: sticky;
                top: 0;
                background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
                padding: 15px 20px;
                border-radius: 22px 22px 0 0;
                display: flex;
                justify-content: flex-end;
                z-index: 10001;
            }

            .modal-close {
                background: rgba(255, 255, 255, 0.2);
                border: none;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                color: white;
                font-size: 18px;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .modal-close:hover {
                background: rgba(255, 255, 255, 0.3);
                transform: scale(1.1);
            }

            .modal-content {
                display: flex;
                gap: 30px;
                padding: 30px;
            }

            .modal-left {
                flex: 1;
                max-width: 400px;
            }

            .product-image-large {
                position: relative;
                background: white;
                border-radius: 20px;
                padding: 20px;
                box-shadow: 0 10px 30px rgba(255, 182, 193, 0.2);
                border: 2px solid #ffb6c1;
            }

            .image-container {
                width: 100%;
                height: 300px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 15px;
                overflow: hidden;
            }

            .image-container img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 15px;
            }

            .emoji-large {
                font-size: 8rem;
                text-align: center;
            }

            .image-badges {
                position: absolute;
                top: 10px;
                left: 10px;
                display: flex;
                flex-direction: column;
                gap: 5px;
            }

            .image-badges span {
                background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
                color: white;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 12px;
                font-weight: 600;
                box-shadow: 0 2px 10px rgba(255, 105, 180, 0.3);
            }

            .modal-right {
                flex: 2;
            }

            .product-category {
                background: linear-gradient(135deg, #ffb6c1 0%, #ffc0cb 100%);
                color: #d63384;
                padding: 8px 15px;
                border-radius: 20px;
                font-size: 14px;
                font-weight: 600;
                display: inline-block;
                margin-bottom: 15px;
            }

            .product-title {
                font-size: 28px;
                color: #d63384;
                margin: 0 0 15px 0;
                font-weight: 700;
            }

            .product-rating-detailed {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 20px;
            }

            .stars-large {
                font-size: 20px;
            }

            .rating-text {
                color: #666;
                font-size: 14px;
            }

            .product-price-section {
                background: white;
                padding: 20px;
                border-radius: 15px;
                border: 2px solid #ffb6c1;
                margin-bottom: 25px;
            }

            .price-main {
                font-size: 32px;
                font-weight: 800;
                color: #ff1493;
                margin-bottom: 5px;
            }

            .price-note {
                color: #d63384;
                font-size: 14px;
                font-weight: 600;
            }

            .product-description-full {
                background: rgba(255, 255, 255, 0.7);
                padding: 20px;
                border-radius: 15px;
                border: 2px solid #ffb6c1;
                margin-bottom: 25px;
                line-height: 1.6;
                color: #333;
            }

            .product-features {
                margin-bottom: 25px;
            }

            .product-features h3 {
                color: #d63384;
                margin-bottom: 15px;
                font-size: 18px;
            }

            .product-features ul {
                list-style: none;
                padding: 0;
                margin: 0;
                max-height: none;
                overflow: visible;
            }

            .product-features li {
                background: rgba(255, 255, 255, 0.7);
                padding: 12px 15px;
                border-radius: 10px;
                margin-bottom: 10px;
                border: 1px solid #ffb6c1;
                display: flex;
                align-items: flex-start;
                gap: 10px;
                line-height: 1.4;
                min-height: auto;
            }

            .feature-icon {
                color: #ff69b4;
                font-size: 16px;
                margin-top: 2px;
                flex-shrink: 0;
            }

            .delivery-info {
                background: rgba(255, 255, 255, 0.7);
                padding: 20px;
                border-radius: 15px;
                border: 2px solid #ffb6c1;
                margin-bottom: 25px;
            }

            .delivery-info h3 {
                color: #d63384;
                margin-bottom: 15px;
                font-size: 18px;
            }

            .delivery-item {
                display: flex;
                align-items: center;
                gap: 15px;
                margin-bottom: 12px;
            }

            .delivery-icon {
                font-size: 20px;
                width: 30px;
                text-align: center;
            }

            .delivery-text strong {
                color: #d63384;
                display: block;
            }

            .product-actions-modal {
                background: white;
                padding: 25px;
                border-radius: 15px;
                border: 2px solid #ffb6c1;
            }

            .quantity-selector {
                margin-bottom: 20px;
            }

            .quantity-selector label {
                color: #d63384;
                font-weight: 600;
                margin-bottom: 10px;
                display: block;
            }

            .quantity-controls {
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .qty-btn {
                background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
                border: none;
                border-radius: 50%;
                width: 35px;
                height: 35px;
                color: white;
                font-size: 18px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .qty-btn:hover {
                transform: scale(1.1);
                box-shadow: 0 4px 15px rgba(255, 105, 180, 0.4);
            }

            #modal-quantity {
                width: 60px;
                text-align: center;
                padding: 8px;
                border: 2px solid #ffb6c1;
                border-radius: 10px;
                font-size: 16px;
                font-weight: 600;
                color: #d63384;
            }

            .action-buttons {
                display: flex;
                gap: 15px;
            }

            .btn-favorite-modal, .btn-add-cart-modal {
                flex: 1;
                padding: 15px 20px;
                border: none;
                border-radius: 25px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
            }

            .btn-favorite-modal {
                background: linear-gradient(135deg, #ffc0cb 0%, #ffb6c1 100%);
                color: #d63384;
                border: 2px solid #ff69b4;
            }

            .btn-favorite-modal.favorited {
                background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
                color: white;
            }

            .btn-add-cart-modal {
                background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
                color: white;
            }

            .btn-favorite-modal:hover, .btn-add-cart-modal:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(255, 105, 180, 0.4);
            }

            .modal-footer {
                padding: 30px;
                border-top: 2px solid #ffb6c1;
                background: rgba(255, 255, 255, 0.5);
            }

            .similar-products h3 {
                color: #d63384;
                margin-bottom: 20px;
                font-size: 20px;
                text-align: center;
            }

            .similar-products-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
            }

            .similar-product-card {
                background: white;
                border-radius: 15px;
                padding: 15px;
                border: 2px solid #ffb6c1;
                cursor: pointer;
                transition: all 0.3s ease;
                text-align: center;
            }

            .similar-product-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 25px rgba(255, 182, 193, 0.3);
            }

            .similar-image {
                width: 100%;
                height: 120px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 10px;
                border-radius: 10px;
                background: linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%);
            }

            .similar-image img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 10px;
            }

            .emoji-small {
                font-size: 3rem;
            }

            .similar-info h4 {
                color: #d63384;
                margin: 0 0 5px 0;
                font-size: 14px;
            }

            .similar-price {
                color: #ff1493;
                font-weight: 700;
                font-size: 16px;
            }

            /* Responsive design */
            @media (max-width: 768px) {
                .modal-container {
                    width: 95%;
                    max-height: 95vh;
                }

                .modal-content {
                    flex-direction: column;
                    gap: 20px;
                    padding: 20px;
                }

                .modal-left {
                    max-width: none;
                }

                .product-title {
                    font-size: 24px;
                }

                .price-main {
                    font-size: 28px;
                }

                .action-buttons {
                    flex-direction: column;
                }

                .similar-products-grid {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Create global instance
const productModalSystem = new ProductModalSystem();
window.productModalSystem = productModalSystem;

// Global functions
window.closeProductModal = function() {
    productModalSystem.hideModal();
};

window.changeQuantity = function(change) {
    const quantityInput = document.getElementById('modal-quantity');
    const currentValue = parseInt(quantityInput.value);
    const newValue = Math.max(1, Math.min(10, currentValue + change));
    quantityInput.value = newValue;
};

window.toggleFavoriteModal = function() {
    if (!productModalSystem.currentProduct) return;
    
    const productId = productModalSystem.currentProduct.id;
    
    // Use existing toggle favorite function if available
    if (window.toggleFavorite) {
        window.toggleFavorite(productId);
    }
    
    // Update button state
    setTimeout(() => {
        productModalSystem.updateFavoriteButton(productId);
    }, 100);
};

window.addToCartModal = function() {
    if (!productModalSystem.currentProduct) return;
    
    const productId = productModalSystem.currentProduct.id;
    const quantity = parseInt(document.getElementById('modal-quantity').value);
    
    // Add to cart multiple times if quantity > 1
    for (let i = 0; i < quantity; i++) {
        if (window.addToCart) {
            window.addToCart(productId);
        }
    }
    
    // Show success message
    if (window.showMessage) {
        window.showMessage(`✨ ${quantity} ${productModalSystem.currentProduct.name} agregado(s) al carrito! 🛍️`, 'success');
    }
};

window.openSimilarProduct = function(productId) {
    // Find the product card by ID and open its modal
    const productCards = document.querySelectorAll('.product-card');
    for (let card of productCards) {
        const cardId = productModalSystem.extractProductId(card);
        if (cardId === productId) {
            productModalSystem.openProductModal(card);
            break;
        }
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        productModalSystem.initialize();
        
        // Re-initialize after pagination loads more products
        const originalLoadMore = window.loadMoreDirect;
        if (originalLoadMore) {
            window.loadMoreDirect = function() {
                originalLoadMore();
                setTimeout(() => {
                    productModalSystem.addProductClickListeners();
                }, 1500);
            };
        }
    }, 1000);
});

console.log('✅ Product Modal System loaded');