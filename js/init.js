// Initialization script for NekoMori
console.log('Initializing NekoMori...');

// Initialize Firebase when page loads
document.addEventListener('DOMContentLoaded', async function() {
    console.log('DOM loaded, initializing Firebase...');
    
    try {
        // Import Firebase configuration
        const firebaseModule = await import('./firebase-config.js');
        
        // Make Firebase available globally
        window.auth = firebaseModule.auth;
        window.db = firebaseModule.db;
        window.storage = firebaseModule.storage;
        
        console.log('Firebase initialized successfully');
        
        // Initialize authentication state listener
        if (window.checkAuthState) {
            window.checkAuthState();
        }
        
        // Initialize products
        if (window.renderProducts) {
            console.log('Rendering products...');
            window.renderProducts();
        }
        
    } catch (error) {
        console.error('Error initializing Firebase:', error);
    }
});