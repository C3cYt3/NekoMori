/**
 * NekoMori Spotify Integration
 * Integra Spotify para escuchar música japonesa de los productos
 */

class SpotifyIntegration {
    constructor() {
        // Configuración de Spotify (necesitarás registrarte en https://developer.spotify.com/)
        this.clientId = 'TU_SPOTIFY_CLIENT_ID'; // Reemplazar con tu Client ID
        this.redirectUri = window.location.origin + '/callback'; // URL de callback
        this.scopes = 'user-read-playback-state user-modify-playback-state streaming';
        
        // Mapeo de productos musicales a búsquedas de Spotify
        this.musicProducts = {
            11: { // BTS - Map of the Soul: 7
                artist: 'BTS',
                album: 'Map of the Soul: 7',
                searchQuery: 'BTS Map of the Soul 7'
            },
            12: { // BLACKPINK - The Album
                artist: 'BLACKPINK',
                album: 'THE ALBUM',
                searchQuery: 'BLACKPINK THE ALBUM'
            },
            13: { // TWICE - Formula of Love
                artist: 'TWICE',
                album: 'Formula of Love: O+T=<3',
                searchQuery: 'TWICE Formula of Love'
            },
            14: { // NewJeans - Get Up
                artist: 'NewJeans',
                album: 'Get Up',
                searchQuery: 'NewJeans Get Up'
            }
        };
        
        this.accessToken = null;
        this.init();
    }

    init() {
        // Verificar si hay token en la URL (después del login)
        this.checkForToken();
        
        // Agregar botones de Spotify a productos musicales
        this.addSpotifyButtons();
    }

    checkForToken() {
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        const token = params.get('access_token');
        
        if (token) {
            this.accessToken = token;
            localStorage.setItem('spotify_token', token);
            
            // Limpiar la URL
            window.history.replaceState({}, document.title, window.location.pathname);
            
            console.log('✅ Token de Spotify obtenido');
        } else {
            // Verificar si hay token guardado
            this.accessToken = localStorage.getItem('spotify_token');
        }
    }

    // Método para autenticar con Spotify
    authenticateSpotify() {
        const authUrl = `https://accounts.spotify.com/authorize?` +
            `client_id=${this.clientId}&` +
            `response_type=token&` +
            `redirect_uri=${encodeURIComponent(this.redirectUri)}&` +
            `scope=${encodeURIComponent(this.scopes)}`;
        
        window.location.href = authUrl;
    }

    // Buscar música en Spotify
    async searchSpotify(query) {
        if (!this.accessToken) {
            throw new Error('No hay token de Spotify');
        }

        const response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=album,track&limit=5`, {
            headers: {
                'Authorization': `Bearer ${this.accessToken}`
            }
        });

        if (!response.ok) {
            if (response.status === 401) {
                // Token expirado
                localStorage.removeItem('spotify_token');
                this.accessToken = null;
                throw new Error('Token expirado');
            }
            throw new Error(`Error de Spotify: ${response.status}`);
        }

        return await response.json();
    }

    // Agregar botones de Spotify a productos musicales
    addSpotifyButtons() {
        // Buscar todas las tarjetas de productos musicales
        const musicCards = document.querySelectorAll('.product-card[data-category="music"]');
        
        musicCards.forEach(card => {
            const productId = this.getProductIdFromCard(card);
            if (this.musicProducts[productId]) {
                this.addSpotifyButtonToCard(card, productId);
            }
        });
    }

    getProductIdFromCard(card) {
        // Extraer ID del producto desde el botón de agregar al carrito
        const addToCartBtn = card.querySelector('.add-to-cart');
        if (addToCartBtn && addToCartBtn.onclick) {
            const onclickStr = addToCartBtn.onclick.toString();
            const match = onclickStr.match(/addToCart\((\d+)\)/);
            return match ? parseInt(match[1]) : null;
        }
        return null;
    }

    addSpotifyButtonToCard(card, productId) {
        const productActions = card.querySelector('.product-actions');
        if (!productActions) return;

        // Crear botón de Spotify
        const spotifyBtn = document.createElement('button');
        spotifyBtn.className = 'spotify-btn';
        spotifyBtn.innerHTML = '<i class="fab fa-spotify"></i> Escuchar en Spotify';
        spotifyBtn.onclick = (e) => {
            e.preventDefault();
            this.showSpotifyModal(productId);
        };

        // Insertar el botón antes del botón de agregar al carrito
        const addToCartBtn = productActions.querySelector('.add-to-cart');
        productActions.insertBefore(spotifyBtn, addToCartBtn);
    }

    async showSpotifyModal(productId) {
        const product = this.musicProducts[productId];
        if (!product) return;

        // Crear modal
        const modal = document.createElement('div');
        modal.className = 'spotify-modal';
        modal.innerHTML = `
            <div class="spotify-modal-content">
                <div class="spotify-modal-header">
                    <h3>🎵 Escuchar en Spotify</h3>
                    <button class="spotify-modal-close">&times;</button>
                </div>
                <div class="spotify-modal-body">
                    <div class="spotify-product-info">
                        <h4>${product.artist} - ${product.album}</h4>
                        <div class="spotify-loading">
                            <i class="fas fa-spinner fa-spin"></i>
                            Buscando en Spotify...
                        </div>
                    </div>
                    <div class="spotify-results" id="spotify-results-${productId}">
                        <!-- Los resultados aparecerán aquí -->
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Eventos del modal
        modal.querySelector('.spotify-modal-close').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });

        // Buscar en Spotify
        try {
            if (!this.accessToken) {
                this.showSpotifyAuthPrompt(modal, productId);
                return;
            }

            const results = await this.searchSpotify(product.searchQuery);
            this.displaySpotifyResults(modal, results, productId);
        } catch (error) {
            console.error('Error buscando en Spotify:', error);
            
            if (error.message === 'Token expirado') {
                this.showSpotifyAuthPrompt(modal, productId);
            } else {
                this.showSpotifyError(modal, error.message);
            }
        }
    }

    showSpotifyAuthPrompt(modal, productId) {
        const resultsDiv = modal.querySelector(`#spotify-results-${productId}`);
        resultsDiv.innerHTML = `
            <div class="spotify-auth-prompt">
                <div class="spotify-icon">
                    <i class="fab fa-spotify" style="font-size: 3em; color: #1DB954;"></i>
                </div>
                <h4>Conectar con Spotify</h4>
                <p>Para escuchar música necesitas conectar tu cuenta de Spotify</p>
                <button class="spotify-auth-btn" onclick="window.spotifyAPI.authenticateSpotify()">
                    <i class="fab fa-spotify"></i> Conectar con Spotify
                </button>
                <p class="spotify-note">
                    <small>* Necesitas una cuenta de Spotify (gratuita o premium)</small>
                </p>
            </div>
        `;
        
        modal.querySelector('.spotify-loading').style.display = 'none';
    }

    displaySpotifyResults(modal, results, productId) {
        const resultsDiv = modal.querySelector(`#spotify-results-${productId}`);
        modal.querySelector('.spotify-loading').style.display = 'none';

        if (!results.albums.items.length && !results.tracks.items.length) {
            resultsDiv.innerHTML = `
                <div class="spotify-no-results">
                    <i class="fas fa-search" style="font-size: 2em; opacity: 0.5;"></i>
                    <p>No se encontraron resultados en Spotify</p>
                </div>
            `;
            return;
        }

        let html = '';

        // Mostrar álbumes
        if (results.albums.items.length > 0) {
            html += '<div class="spotify-section"><h5>Álbumes</h5>';
            results.albums.items.forEach(album => {
                html += `
                    <div class="spotify-item">
                        <img src="${album.images[0]?.url || 'images/no-image.png'}" alt="${album.name}">
                        <div class="spotify-item-info">
                            <div class="spotify-item-name">${album.name}</div>
                            <div class="spotify-item-artist">${album.artists[0].name}</div>
                        </div>
                        <a href="${album.external_urls.spotify}" target="_blank" class="spotify-play-btn">
                            <i class="fab fa-spotify"></i> Abrir
                        </a>
                    </div>
                `;
            });
            html += '</div>';
        }

        // Mostrar canciones
        if (results.tracks.items.length > 0) {
            html += '<div class="spotify-section"><h5>Canciones</h5>';
            results.tracks.items.forEach(track => {
                html += `
                    <div class="spotify-item">
                        <img src="${track.album.images[0]?.url || 'images/no-image.png'}" alt="${track.name}">
                        <div class="spotify-item-info">
                            <div class="spotify-item-name">${track.name}</div>
                            <div class="spotify-item-artist">${track.artists[0].name}</div>
                        </div>
                        <a href="${track.external_urls.spotify}" target="_blank" class="spotify-play-btn">
                            <i class="fab fa-spotify"></i> Escuchar
                        </a>
                    </div>
                `;
            });
            html += '</div>';
        }

        resultsDiv.innerHTML = html;
    }

    showSpotifyError(modal, errorMessage) {
        const resultsDiv = modal.querySelector('.spotify-results');
        modal.querySelector('.spotify-loading').style.display = 'none';
        
        resultsDiv.innerHTML = `
            <div class="spotify-error">
                <i class="fas fa-exclamation-triangle" style="font-size: 2em; color: #f44336;"></i>
                <p>Error al conectar con Spotify</p>
                <small>${errorMessage}</small>
            </div>
        `;
    }

    // Método para obtener recomendaciones de música japonesa
    async getJapaneseMusicRecommendations() {
        if (!this.accessToken) return [];

        try {
            const genres = ['j-pop', 'j-rock', 'anime'];
            const recommendations = [];

            for (const genre of genres) {
                const results = await this.searchSpotify(`genre:${genre}`);
                if (results.tracks.items.length > 0) {
                    recommendations.push(...results.tracks.items.slice(0, 2));
                }
            }

            return recommendations;
        } catch (error) {
            console.error('Error obteniendo recomendaciones:', error);
            return [];
        }
    }
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.spotifyAPI = new SpotifyIntegration();
});

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SpotifyIntegration;
}