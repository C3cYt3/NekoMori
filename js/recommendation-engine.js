// Sistema de Recomendaciones con IA - NekoMori!
console.log('Cargando sistema de recomendaciones...');

// Motor de recomendaciones
class RecommendationEngine {
    constructor() {
        this.userProfile = null;
        this.productMatrix = new Map();
        this.userBehavior = [];
        this.recommendations = [];
        this.categories = ['manga', 'comics', 'music'];
        this.initialized = false;
    }

    // Inicializar motor
    async initialize() {
        try {
            console.log('Inicializando motor de recomendaciones...');
            
            // Cargar perfil de usuario
            await this.loadUserProfile();
            
            // Cargar matriz de productos
            await this.buildProductMatrix();
            
            // Cargar comportamiento histórico
            await this.loadUserBehavior();
            
            // Generar recomendaciones iniciales
            await this.generateRecommendations();
            
            // Configurar tracking de comportamiento
            this.setupBehaviorTracking();
            
            this.initialized = true;
            console.log('Motor de recomendaciones inicializado');
            
        } catch (error) {
            console.error('Error inicializando recomendaciones:', error);
        }
    }

    // Cargar perfil de usuario
    async loadUserProfile() {
        const userId = window.currentUser?.uid || 'guest';
        
        // Cargar desde Firebase o crear perfil por defecto
        if (window.db && userId !== 'guest') {
            try {
                const profileDoc = await window.db.collection('user_profiles').doc(userId).get();
                
                if (profileDoc.exists) {
                    this.userProfile = profileDoc.data();
                } else {
                    this.userProfile = this.createDefaultProfile();
                    await this.saveUserProfile();
                }
            } catch (error) {
                console.error('Error cargando perfil:', error);
                this.userProfile = this.createDefaultProfile();
            }
        } else {
            // Usuario invitado - usar localStorage
            const savedProfile = localStorage.getItem('nekomori-user-profile');
            this.userProfile = savedProfile ? JSON.parse(savedProfile) : this.createDefaultProfile();
        }
    }

    // Crear perfil por defecto
    createDefaultProfile() {
        return {
            preferences: {
                manga: 0.33,
                comics: 0.33,
                music: 0.34
            },
            priceRange: {
                min: 0,
                max: 100
            },
            favoriteGenres: [],
            purchaseHistory: [],
            viewHistory: [],
            searchHistory: [],
            lastUpdated: new Date()
        };
    }

    // Guardar perfil de usuario
    async saveUserProfile() {
        const userId = window.currentUser?.uid || 'guest';
        
        if (window.db && userId !== 'guest') {
            try {
                await window.db.collection('user_profiles').doc(userId).set(this.userProfile);
            } catch (error) {
                console.error('Error guardando perfil:', error);
            }
        } else {
            localStorage.setItem('nekomori-user-profile', JSON.stringify(this.userProfile));
        }
    }

    // Construir matriz de productos
    async buildProductMatrix() {
        const products = window.products || [];
        
        products.forEach(product => {
            const features = this.extractProductFeatures(product);
            this.productMatrix.set(product.id, features);
        });
        
        console.log(`Matriz de productos construida: ${this.productMatrix.size} productos`);
    }

    // Extraer características del producto
    extractProductFeatures(product) {
        return {
            id: product.id,
            name: product.name.toLowerCase(),
            category: product.category,
            price: product.price,
            priceRange: this.getPriceRange(product.price),
            keywords: this.extractKeywords(product.name + ' ' + product.description),
            popularity: this.calculatePopularity(product),
            rating: this.getProductRating(product.name),
            series: this.extractSeries(product.name),
            brand: this.extractBrand(product.name)
        };
    }

    // Obtener rango de precio
    getPriceRange(price) {
        if (price < 10) return 'low';
        if (price < 25) return 'medium';
        if (price < 50) return 'high';
        return 'premium';
    }

    // Extraer palabras clave
    extractKeywords(text) {
        const stopWords = ['de', 'la', 'el', 'en', 'y', 'a', 'con', 'vol', 'edition'];
        return text.toLowerCase()
            .split(/\s+/)
            .filter(word => word.length > 2 && !stopWords.includes(word))
            .slice(0, 10);
    }

    // Calcular popularidad
    calculatePopularity(product) {
        // Basado en ventas simuladas, reviews, etc.
        const basePopularity = Math.random() * 100;
        
        // Ajustar por categoría
        const categoryBonus = {
            'manga': 10,
            'comics': 5,
            'music': 15
        };
        
        return Math.min(100, basePopularity + (categoryBonus[product.category] || 0));
    }

    // Obtener calificación del producto
    getProductRating(productName) {
        const ratings = {
            'attack on titan': 4.9,
            'demon slayer': 4.8,
            'my hero academia': 4.6,
            'jujutsu kaisen': 4.8,
            'one piece': 4.9,
            'chainsaw man': 4.7,
            'spider-man': 4.5,
            'batman': 4.6,
            'x-men': 4.4,
            'wonder woman': 4.6,
            'bts': 5.0,
            'blackpink': 4.9,
            'twice': 4.7,
            'newjeans': 4.8
        };
        
        const name = productName.toLowerCase();
        for (const [key, rating] of Object.entries(ratings)) {
            if (name.includes(key)) {
                return rating;
            }
        }
        
        return 4.0 + Math.random() * 1.0; // Rating aleatorio entre 4.0 y 5.0
    }

    // Extraer serie
    extractSeries(productName) {
        const series = {
            'attack on titan': 'Attack on Titan',
            'demon slayer': 'Demon Slayer',
            'my hero academia': 'My Hero Academia',
            'jujutsu kaisen': 'Jujutsu Kaisen',
            'one piece': 'One Piece',
            'chainsaw man': 'Chainsaw Man',
            'spider-man': 'Spider-Man',
            'batman': 'Batman',
            'x-men': 'X-Men',
            'wonder woman': 'Wonder Woman',
            'bts': 'BTS',
            'blackpink': 'BLACKPINK',
            'twice': 'TWICE',
            'newjeans': 'NewJeans'
        };
        
        const name = productName.toLowerCase();
        for (const [key, seriesName] of Object.entries(series)) {
            if (name.includes(key)) {
                return seriesName;
            }
        }
        
        return null;
    }

    // Extraer marca/artista
    extractBrand(productName) {
        const brands = {
            'bts': 'BTS',
            'blackpink': 'BLACKPINK',
            'twice': 'TWICE',
            'newjeans': 'NewJeans',
            'marvel': 'Marvel',
            'dc': 'DC Comics'
        };
        
        const name = productName.toLowerCase();
        for (const [key, brand] of Object.entries(brands)) {
            if (name.includes(key)) {
                return brand;
            }
        }
        
        return null;
    }

    // Cargar comportamiento del usuario
    async loadUserBehavior() {
        const userId = window.currentUser?.uid || 'guest';
        
        // Cargar desde localStorage como fallback
        const savedBehavior = localStorage.getItem('nekomori-user-behavior');
        this.userBehavior = savedBehavior ? JSON.parse(savedBehavior) : [];
        
        // Cargar desde Firebase si está disponible
        if (window.db && userId !== 'guest') {
            try {
                const behaviorSnapshot = await window.db.collection('user_behavior')
                    .where('userId', '==', userId)
                    .orderBy('timestamp', 'desc')
                    .limit(100)
                    .get();
                
                const firebaseBehavior = [];
                behaviorSnapshot.forEach(doc => {
                    firebaseBehavior.push({
                        ...doc.data(),
                        timestamp: doc.data().timestamp.toDate()
                    });
                });
                
                if (firebaseBehavior.length > 0) {
                    this.userBehavior = firebaseBehavior;
                }
            } catch (error) {
                console.error('Error cargando comportamiento:', error);
            }
        }
    }

    // Configurar tracking de comportamiento
    setupBehaviorTracking() {
        // Track clicks en productos
        document.addEventListener('click', (e) => {
            const productCard = e.target.closest('.product-card');
            if (productCard) {
                const productId = this.extractProductIdFromCard(productCard);
                if (productId) {
                    this.trackBehavior('view', productId);
                }
            }
        });

        // Track búsquedas
        const searchInput = document.getElementById('header-search-input');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                    this.trackBehavior('search', null, { query: e.target.value.trim() });
                }
            });
        }

        // Track filtros
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-btn')) {
                const category = e.target.getAttribute('data-category');
                if (category) {
                    this.trackBehavior('filter', null, { category });
                }
            }
        });
    }

    // Extraer ID del producto desde la tarjeta
    extractProductIdFromCard(card) {
        // Buscar en botones de acción
        const addToCartBtn = card.querySelector('.add-to-cart');
        if (addToCartBtn) {
            const onclick = addToCartBtn.getAttribute('onclick');
            const match = onclick?.match(/addToCart\((\d+)\)/);
            if (match) {
                return parseInt(match[1]);
            }
        }
        
        return null;
    }

    // Registrar comportamiento
    async trackBehavior(action, productId = null, metadata = {}) {
        const behavior = {
            userId: window.currentUser?.uid || 'guest',
            action: action,
            productId: productId,
            metadata: metadata,
            timestamp: new Date()
        };
        
        this.userBehavior.unshift(behavior);
        
        // Mantener solo los últimos 100 comportamientos
        if (this.userBehavior.length > 100) {
            this.userBehavior = this.userBehavior.slice(0, 100);
        }
        
        // Guardar localmente
        localStorage.setItem('nekomori-user-behavior', JSON.stringify(this.userBehavior));
        
        // Guardar en Firebase
        if (window.db && behavior.userId !== 'guest') {
            try {
                await window.db.collection('user_behavior').add(behavior);
            } catch (error) {
                console.error('Error guardando comportamiento:', error);
            }
        }
        
        // Actualizar perfil basado en comportamiento
        this.updateProfileFromBehavior(behavior);
        
        // Regenerar recomendaciones si es necesario
        if (this.shouldRegenerateRecommendations()) {
            await this.generateRecommendations();
        }
    }

    // Actualizar perfil basado en comportamiento
    updateProfileFromBehavior(behavior) {
        if (behavior.productId) {
            const product = this.productMatrix.get(behavior.productId);
            if (product) {
                // Ajustar preferencias de categoría
                const currentPref = this.userProfile.preferences[product.category] || 0;
                this.userProfile.preferences[product.category] = Math.min(1, currentPref + 0.05);
                
                // Normalizar preferencias
                const total = Object.values(this.userProfile.preferences).reduce((sum, val) => sum + val, 0);
                Object.keys(this.userProfile.preferences).forEach(key => {
                    this.userProfile.preferences[key] /= total;
                });
                
                // Actualizar géneros favoritos
                if (product.series && !this.userProfile.favoriteGenres.includes(product.series)) {
                    this.userProfile.favoriteGenres.push(product.series);
                    if (this.userProfile.favoriteGenres.length > 10) {
                        this.userProfile.favoriteGenres.shift();
                    }
                }
            }
        }
        
        // Actualizar historial de búsqueda
        if (behavior.action === 'search' && behavior.metadata.query) {
            this.userProfile.searchHistory.unshift(behavior.metadata.query);
            if (this.userProfile.searchHistory.length > 20) {
                this.userProfile.searchHistory = this.userProfile.searchHistory.slice(0, 20);
            }
        }
        
        this.userProfile.lastUpdated = new Date();
        this.saveUserProfile();
    }

    // Verificar si regenerar recomendaciones
    shouldRegenerateRecommendations() {
        const behaviorCount = this.userBehavior.length;
        return behaviorCount % 5 === 0; // Cada 5 acciones
    }

    // Generar recomendaciones
    async generateRecommendations() {
        try {
            console.log('Generando recomendaciones...');
            
            const recommendations = [];
            
            // 1. Recomendaciones basadas en contenido
            const contentBased = this.getContentBasedRecommendations();
            recommendations.push(...contentBased);
            
            // 2. Recomendaciones colaborativas (simuladas)
            const collaborative = this.getCollaborativeRecommendations();
            recommendations.push(...collaborative);
            
            // 3. Recomendaciones populares
            const popular = this.getPopularRecommendations();
            recommendations.push(...popular);
            
            // 4. Recomendaciones por categoría preferida
            const categoryBased = this.getCategoryBasedRecommendations();
            recommendations.push(...categoryBased);
            
            // Eliminar duplicados y ordenar por score
            const uniqueRecommendations = this.deduplicateAndScore(recommendations);
            
            // Tomar top 10
            this.recommendations = uniqueRecommendations.slice(0, 10);
            
            console.log(`Generadas ${this.recommendations.length} recomendaciones`);
            
            // Mostrar recomendaciones en la UI
            this.displayRecommendations();
            
        } catch (error) {
            console.error('Error generando recomendaciones:', error);
        }
    }

    // Recomendaciones basadas en contenido
    getContentBasedRecommendations() {
        const recommendations = [];
        const viewedProducts = this.userBehavior
            .filter(b => b.action === 'view' && b.productId)
            .map(b => b.productId);
        
        if (viewedProducts.length === 0) return recommendations;
        
        // Encontrar productos similares a los vistos
        viewedProducts.forEach(productId => {
            const viewedProduct = this.productMatrix.get(productId);
            if (!viewedProduct) return;
            
            this.productMatrix.forEach((product, id) => {
                if (id === productId) return; // No recomendar el mismo producto
                
                const similarity = this.calculateContentSimilarity(viewedProduct, product);
                if (similarity > 0.3) {
                    recommendations.push({
                        productId: id,
                        score: similarity * 0.8,
                        reason: 'Similar a productos que has visto',
                        type: 'content-based'
                    });
                }
            });
        });
        
        return recommendations;
    }

    // Calcular similitud de contenido
    calculateContentSimilarity(product1, product2) {
        let similarity = 0;
        
        // Misma categoría
        if (product1.category === product2.category) {
            similarity += 0.3;
        }
        
        // Misma serie
        if (product1.series && product1.series === product2.series) {
            similarity += 0.4;
        }
        
        // Rango de precio similar
        if (product1.priceRange === product2.priceRange) {
            similarity += 0.1;
        }
        
        // Palabras clave en común
        const commonKeywords = product1.keywords.filter(k => product2.keywords.includes(k));
        similarity += (commonKeywords.length / Math.max(product1.keywords.length, product2.keywords.length)) * 0.2;
        
        return Math.min(1, similarity);
    }

    // Recomendaciones colaborativas (simuladas)
    getCollaborativeRecommendations() {
        const recommendations = [];
        
        // Simular usuarios similares basado en preferencias
        const similarUsers = this.findSimilarUsers();
        
        similarUsers.forEach(user => {
            user.purchases.forEach(productId => {
                const product = this.productMatrix.get(productId);
                if (product) {
                    recommendations.push({
                        productId: productId,
                        score: user.similarity * 0.7,
                        reason: 'Usuarios con gustos similares también compraron esto',
                        type: 'collaborative'
                    });
                }
            });
        });
        
        return recommendations;
    }

    // Encontrar usuarios similares (simulado)
    findSimilarUsers() {
        // Simular usuarios con diferentes perfiles
        const simulatedUsers = [
            {
                preferences: { manga: 0.6, comics: 0.2, music: 0.2 },
                purchases: [1, 2, 3],
                similarity: 0
            },
            {
                preferences: { manga: 0.2, comics: 0.6, music: 0.2 },
                purchases: [7, 8, 9],
                similarity: 0
            },
            {
                preferences: { manga: 0.2, comics: 0.2, music: 0.6 },
                purchases: [11, 12, 13],
                similarity: 0
            }
        ];
        
        // Calcular similitud con el usuario actual
        simulatedUsers.forEach(user => {
            user.similarity = this.calculateUserSimilarity(this.userProfile.preferences, user.preferences);
        });
        
        return simulatedUsers.filter(user => user.similarity > 0.5);
    }

    // Calcular similitud entre usuarios
    calculateUserSimilarity(prefs1, prefs2) {
        let similarity = 0;
        const categories = Object.keys(prefs1);
        
        categories.forEach(category => {
            const diff = Math.abs(prefs1[category] - prefs2[category]);
            similarity += (1 - diff) / categories.length;
        });
        
        return similarity;
    }

    // Recomendaciones populares
    getPopularRecommendations() {
        const recommendations = [];
        
        // Ordenar productos por popularidad y rating
        const sortedProducts = Array.from(this.productMatrix.values())
            .sort((a, b) => (b.popularity * b.rating) - (a.popularity * a.rating))
            .slice(0, 5);
        
        sortedProducts.forEach(product => {
            recommendations.push({
                productId: product.id,
                score: (product.popularity / 100) * (product.rating / 5) * 0.6,
                reason: 'Producto popular y bien calificado',
                type: 'popular'
            });
        });
        
        return recommendations;
    }

    // Recomendaciones por categoría preferida
    getCategoryBasedRecommendations() {
        const recommendations = [];
        
        // Obtener categoría favorita
        const favoriteCategory = Object.entries(this.userProfile.preferences)
            .sort(([,a], [,b]) => b - a)[0][0];
        
        // Recomendar productos de la categoría favorita
        this.productMatrix.forEach((product, id) => {
            if (product.category === favoriteCategory) {
                recommendations.push({
                    productId: id,
                    score: this.userProfile.preferences[favoriteCategory] * (product.rating / 5) * 0.5,
                    reason: `Te gusta ${favoriteCategory}`,
                    type: 'category-based'
                });
            }
        });
        
        return recommendations;
    }

    // Eliminar duplicados y calcular score final
    deduplicateAndScore(recommendations) {
        const productScores = new Map();
        
        recommendations.forEach(rec => {
            const existing = productScores.get(rec.productId);
            if (existing) {
                existing.score = Math.max(existing.score, rec.score);
                existing.reasons.push(rec.reason);
            } else {
                productScores.set(rec.productId, {
                    productId: rec.productId,
                    score: rec.score,
                    reasons: [rec.reason],
                    type: rec.type
                });
            }
        });
        
        return Array.from(productScores.values())
            .sort((a, b) => b.score - a.score);
    }

    // Mostrar recomendaciones en la UI
    displayRecommendations() {
        // Crear sección de recomendaciones si no existe
        let recommendationsSection = document.getElementById('recommendations-section');
        
        if (!recommendationsSection) {
            recommendationsSection = document.createElement('div');
            recommendationsSection.id = 'recommendations-section';
            recommendationsSection.className = 'recommendations-section';
            
            // Insertar después de la sección de productos
            const productsSection = document.getElementById('products');
            if (productsSection) {
                productsSection.insertAdjacentElement('afterend', recommendationsSection);
            }
        }
        
        // Generar HTML de recomendaciones
        const recommendationsHTML = `
            <div class="container">
                <div class="section-header">
                    <h2><i class="fas fa-magic"></i> Recomendado para ti</h2>
                    <p class="section-subtitle">Productos seleccionados especialmente para tus gustos</p>
                </div>
                
                <div class="recommendations-grid">
                    ${this.recommendations.map(rec => this.generateRecommendationCard(rec)).join('')}
                </div>
            </div>
            
            <style>
            .recommendations-section {
                padding: 4rem 0;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            }
            .recommendations-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 2rem;
                margin-top: 2rem;
            }
            .recommendation-card {
                background: white;
                border-radius: 15px;
                padding: 1.5rem;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                transition: transform 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            .recommendation-card:hover {
                transform: translateY(-5px);
            }
            .recommendation-badge {
                position: absolute;
                top: 1rem;
                right: 1rem;
                background: var(--primary-pink);
                color: white;
                padding: 0.25rem 0.75rem;
                border-radius: 20px;
                font-size: 0.8rem;
                font-weight: 600;
            }
            .recommendation-product {
                display: flex;
                align-items: center;
                gap: 1rem;
                margin-bottom: 1rem;
            }
            .recommendation-emoji {
                font-size: 2rem;
                width: 60px;
                height: 60px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: var(--light-pink);
                border-radius: 10px;
            }
            .recommendation-info h4 {
                margin: 0 0 0.5rem 0;
                color: var(--text-dark);
            }
            .recommendation-price {
                color: var(--primary-pink);
                font-weight: 600;
            }
            .recommendation-reason {
                background: var(--light-pink);
                padding: 0.75rem;
                border-radius: 8px;
                font-size: 0.9rem;
                color: var(--text-dark);
                margin-bottom: 1rem;
            }
            .recommendation-actions {
                display: flex;
                gap: 0.5rem;
            }
            .rec-btn {
                flex: 1;
                padding: 0.75rem;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                transition: all 0.3s ease;
            }
            .rec-btn-primary {
                background: var(--primary-pink);
                color: white;
            }
            .rec-btn-secondary {
                background: transparent;
                color: var(--primary-pink);
                border: 2px solid var(--primary-pink);
            }
            </style>
        `;
        
        recommendationsSection.innerHTML = recommendationsHTML;
    }

    // Generar tarjeta de recomendación
    generateRecommendationCard(recommendation) {
        const product = this.productMatrix.get(recommendation.productId);
        if (!product) return '';
        
        const fullProduct = window.products?.find(p => p.id === recommendation.productId);
        if (!fullProduct) return '';
        
        const scorePercentage = Math.round(recommendation.score * 100);
        
        return `
            <div class="recommendation-card">
                <div class="recommendation-badge">${scorePercentage}% match</div>
                
                <div class="recommendation-product">
                    <div class="recommendation-emoji">${fullProduct.image}</div>
                    <div class="recommendation-info">
                        <h4>${fullProduct.name}</h4>
                        <div class="recommendation-price">$${fullProduct.price.toFixed(2)}</div>
                    </div>
                </div>
                
                <div class="recommendation-reason">
                    <i class="fas fa-lightbulb"></i> ${recommendation.reasons[0]}
                </div>
                
                <div class="recommendation-actions">
                    <button class="rec-btn rec-btn-primary" onclick="addToCart(${recommendation.productId})">
                        <i class="fas fa-shopping-cart"></i> Agregar
                    </button>
                    <button class="rec-btn rec-btn-secondary" onclick="viewProduct(${recommendation.productId})">
                        <i class="fas fa-eye"></i> Ver
                    </button>
                </div>
            </div>
        `;
    }

    // Obtener recomendaciones para un producto específico
    getRelatedProducts(productId, limit = 4) {
        const product = this.productMatrix.get(productId);
        if (!product) return [];
        
        const related = [];
        
        this.productMatrix.forEach((otherProduct, otherId) => {
            if (otherId === productId) return;
            
            const similarity = this.calculateContentSimilarity(product, otherProduct);
            if (similarity > 0.2) {
                related.push({
                    productId: otherId,
                    similarity: similarity
                });
            }
        });
        
        return related
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, limit);
    }
}

// Instancia global del motor de recomendaciones
const recommendationEngine = new RecommendationEngine();

// Función para ver producto (placeholder)
window.viewProduct = function(productId) {
    const product = window.products?.find(p => p.id === productId);
    if (product) {
        alert(`Viendo producto: ${product.name}\nPrecio: $${product.price}\nDescripción: ${product.description}`);
        
        // Track view
        recommendationEngine.trackBehavior('view', productId);
    }
};

// Integrar con el sistema existente
function integrateRecommendations() {
    // Interceptar addToCart para tracking
    const originalAddToCart = window.addToCart;
    
    window.addToCart = function(productId) {
        // Track purchase intent
        recommendationEngine.trackBehavior('add_to_cart', productId);
        
        // Llamar función original
        if (originalAddToCart) {
            return originalAddToCart(productId);
        }
    };
    
    // Interceptar filterByCategory para tracking
    const originalFilterByCategory = window.filterByCategory;
    
    window.filterByCategory = function(category) {
        // Track filter usage
        recommendationEngine.trackBehavior('filter', null, { category });
        
        // Llamar función original
        if (originalFilterByCategory) {
            return originalFilterByCategory(category);
        }
    };
}

// Inicializar sistema de recomendaciones
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(async () => {
        await recommendationEngine.initialize();
        integrateRecommendations();
    }, 3000);
});

// Exportar funciones
window.recommendationEngine = recommendationEngine;
window.getRelatedProducts = (productId, limit) => recommendationEngine.getRelatedProducts(productId, limit);

console.log('Sistema de recomendaciones cargado!');