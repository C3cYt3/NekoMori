// Welcome Message for NekoMori! - Simple greeting
console.log('👋 Loading welcome message...');

// Simple welcome function
function showWelcomeMessage() {
    // Wait a bit for the page to load
    setTimeout(() => {
        if (window.showMessage) {
            window.showMessage('¡Bienvenido a NekoMori! ૮₍ ´• ˕ •` ₎ა', 'success');
        } else {
            console.log('🎉 ¡Bienvenido a NekoMori! ૮₍ ´• ˕ •` ₎ა');
        }
    }, 1500);
}

// Show welcome when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showWelcomeMessage);
} else {
    showWelcomeMessage();
}

console.log('✅ Welcome message script loaded');