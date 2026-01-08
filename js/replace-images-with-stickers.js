// Reemplazar imágenes con stickers kawaii - NekoMori!
console.log('🎨 Reemplazando imágenes con stickers kawaii...');

// Stickers kawaii por categoría
const stickersByCategory = {
    manga: [
        '📚✨', '🌸📖', '⭐📚', '🎌📖', '🌟📚', '💫📖', 
        '🎋📚', '🌺📖', '✨📚', '🎪📖', '🎭📚', '🎨📖'
    ],
    comics: [
        '🦸‍♂️💥', '⚡🦸', '🌟💥', '🎯⚡', '💥🌟', '🦸‍♀️✨',
        '⭐💥', '🎪⚡', '🌈🦸', '💫⚡', '🎭💥', '🎨🦸'
    ],
    music: [
        '🎵💖', '🎶✨', '🎤🌟', '🎧💫', '🎼🌸', '🎵🌺',
        '🎶💝', '🎤🎀', '🎧🌈', '🎼💖', '🎵🦋', '🎶🌟'
    ]
};

// Función para obtener sticker aleatorio por categoría
function getStickerForCategory(category, index = 0) {
    const stickers = stickersByCategory[category] || stickersByCategory.manga;
    return stickers[index % stickers.length];
}

// Función para reemplazar todas las imágenes
function replaceAllImagesWithStickers() {
    console.log('🎨 Iniciando reemplazo de imágenes...');
    
    const productCards = document.querySelectorAll('.product-card');
    let replacedCount = 0;
    
    productCards.forEach((card, index) => {
        const productImage = card.querySelector('.product-image');
        const img = card.querySelector('img');
        const category = card.getAttribute('data-category') || 'manga';
        
        if (productImage && img) {
            // Obtener sticker para esta categoría
            const sticker = getStickerForCategory(category, index);
            
            // Crear nuevo div con sticker
            const stickerDiv = document.createElement('div');
            stickerDiv.className = 'product-sticker';
            stickerDiv.innerHTML = sticker;
            
            // Aplicar estilos al sticker
            stickerDiv.style.cssText = `
                font-size: 4rem;
                text-align: center;
                padding: 40px 20px;
                background: linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%);
                border-radius: 15px;
                border: 3px dashed #ffb6c1;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 120px;
                transition: all 0.3s ease;
                cursor: pointer;
                position: relative;
                overflow: hidden;
            `;
            
            // Agregar efecto hover
            stickerDiv.addEventListener('mouseenter', function() {
                this.style.transform = 'scale(1.1) rotate(5deg)';
                this.style.boxShadow = '0 10px 25px rgba(255, 182, 193, 0.4)';
                this.style.background = 'linear-gradient(135deg, #ffb6c1 0%, #ffc0cb 100%)';
            });
            
            stickerDiv.addEventListener('mouseleave', function() {
                this.style.transform = 'scale(1) rotate(0deg)';
                this.style.boxShadow = 'none';
                this.style.background = 'linear-gradient(135deg, #ffeef8 0%, #f0f8ff 100%)';
            });
            
            // Reemplazar la imagen con el sticker
            productImage.innerHTML = '';
            productImage.appendChild(stickerDiv);
            
            replacedCount++;
            
            const productName = card.querySelector('h3')?.textContent || `Producto ${index}`;
            console.log(`✨ Reemplazado: ${productName} -> ${sticker}`);
        }
    });
    
    console.log(`🎉 Reemplazo completado: ${replacedCount} imágenes convertidas a stickers`);
    
    // Mostrar mensaje de confirmación
    if (window.showMessage) {
        window.showMessage(`✨ ${replacedCount} imágenes convertidas a stickers kawaii! ૮₍ ´• ˕ •` ₎ა`, 'success');
    }
    
    return replacedCount;
}

// Función para agregar estilos CSS adicionales
function addStickerStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .product-sticker {
            animation: gentleBounce 3s ease-in-out infinite;
        }
        
        .product-sticker:hover {
            animation: happyBounce 0.6s ease-in-out;
        }
        
        @keyframes gentleBounce {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-3px) rotate(1deg); }
        }
        
        @keyframes happyBounce {
            0%, 100% { transform: scale(1) rotate(0deg); }
            25% { transform: scale(1.05) rotate(-2deg); }
            50% { transform: scale(1.1) rotate(2deg); }
            75% { transform: scale(1.05) rotate(-1deg); }
        }
        
        .product-card:hover .product-sticker {
            filter: brightness(1.1) saturate(1.2);
        }
        
        /* Efectos adicionales kawaii */
        .product-sticker::before {
            content: '';
            position: absolute;
            top: -5px;
            right: -5px;
            width: 20px;
            height: 20px;
            background: radial-gradient(circle, #ff69b4, transparent);
            border-radius: 50%;
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        
        .product-sticker:hover::before {
            opacity: 0.6;
            animation: sparkle 1s ease-in-out infinite;
        }
        
        @keyframes sparkle {
            0%, 100% { transform: scale(0) rotate(0deg); opacity: 0; }
            50% { transform: scale(1) rotate(180deg); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    console.log('✨ Estilos kawaii agregados');
}

// Función de inicialización
function initStickerReplacement() {
    console.log('🎨 Inicializando reemplazo de stickers...');
    
    // Agregar estilos
    addStickerStyles();
    
    // Reemplazar imágenes
    replaceAllImagesWithStickers();
    
    // Función global para re-ejecutar
    window.replaceImagesWithStickers = replaceAllImagesWithStickers;
    
    console.log('✅ Sistema de stickers inicializado');
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStickerReplacement);
} else {
    initStickerReplacement();
}

// También ejecutar después de un delay para asegurar que funcione
setTimeout(initStickerReplacement, 1000);

console.log('✅ Script de stickers kawaii cargado');
console.log('💡 Usa replaceImagesWithStickers() para re-ejecutar el reemplazo');