# NekoMori - Tienda Online Encantadora ♡

Una tienda online especializada en manga, comics y música japonesa con un diseño cute core inspirado en las sakuras de Japón.

## 🌸 Características

- **Diseño Cute Core**: Colores pasteles inspirados en sakuras japonesas
- **Productos Auténticos**: Manga, comics y revistas de música japonesa
- **Autenticación Completa**: Login con Google, email y teléfono usando Firebase
- **Seguimiento en Tiempo Real**: API de geolocalización para rastrear pedidos
- **Responsive Design**: Optimizado para móviles y desktop
- **Animaciones Suaves**: Efectos de sakura cayendo y transiciones elegantes

## 🛍️ Productos Disponibles

### Manga
- Attack on Titan Vol. 34 (Final) - $12.99
- Demon Slayer Vol. 23 - $11.99
- My Hero Academia Vol. 37 - $10.99
- Jujutsu Kaisen Vol. 24 - $11.99
- One Piece Vol. 107 - $12.99
- Chainsaw Man Vol. 13 - $13.99
- Tokyo Revengers Vol. 31 - $11.99
- Spy x Family Vol. 12 - $10.99

### Comics
- Spider-Man #1 (2024) - $4.99
- Batman #142 - $4.99
- X-Men #30 - $4.99
- Wonder Woman #5 - $4.99
- The Flash #6 - $4.99
- Deadpool #2 - $4.99
- Captain Marvel #4 - $4.99
- Guardians of the Galaxy #10 - $4.99

### Música y Revistas
- BLACKPINK - Born Pink (Edición Japonesa) - $24.99
- BTS - Proof (Japanese Edition) - $29.99
- Revista Zipper - Edición Harajuku - $18.99
- TWICE - Formula of Love (JP Ver.) - $22.99
- Revista KERA - Gothic Lolita Bible - $21.99
- NewJeans - Get Up (Japanese Release) - $19.99
- Revista FRUiTS - Street Fashion - $16.99
- aespa - MY WORLD (JP Edition) - $23.99

## 🔧 Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Firebase (Authentication, Firestore)
- **APIs**: 
  - Firebase Authentication (Google, Email, Phone)
  - IP Geolocation API para seguimiento de pedidos
- **Diseño**: CSS Grid, Flexbox, Animaciones CSS
- **Fuentes**: Google Fonts (Nunito)

## 🚀 Configuración del Proyecto

### Firebase Configuration
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyBIqbPJyFn3xuPkbbyu2CI-N0j4uIpMEbM",
    authDomain: "nekomori-4bfc2.firebaseapp.com",
    projectId: "nekomori-4bfc2",
    storageBucket: "nekomori-4bfc2.firebasestorage.app",
    messagingSenderId: "523757878326",
    appId: "1:523757878326:web:cb57be506416527d6f2c97",
    measurementId: "G-V83HC9HB6E"
};
```

### API de Geolocalización
- **API Key**: `7fc49f41bed941feb93655105a4d74ec`
- **Endpoint**: `https://api.ipgeolocation.io/ipgeo?apiKey=API_KEY`

## 📱 Redes Sociales

- **Instagram**: [@n3komori](https://www.instagram.com/n3komori/)
- **Facebook**: [n3KoM0ri](https://www.facebook.com/share/1DCC3S5guJ/)
- **TikTok**: [@n3kom0ri](https://www.tiktok.com/@n3kom0ri)

## 🌐 Deployment

El proyecto está configurado para ser desplegado en GitHub Pages:
- **Repositorio**: C3cYt3/NekoMori
- **URL**: https://c3cyt3.github.io/NekoMori/

## 📁 Estructura del Proyecto

```
NekoMori/
├── index.html              # Página principal
├── css/
│   └── styles.css         # Estilos principales
├── js/
│   ├── firebase-config.js # Configuración de Firebase
│   ├── products.js        # Gestión de productos
│   ├── cart.js           # Carrito de compras
│   ├── auth.js           # Autenticación
│   ├── tracking.js       # Seguimiento de pedidos
│   └── main.js           # Funcionalidad principal
├── images/
│   └── favicon.ico       # Icono del sitio
└── README.md             # Documentación
```

## ✨ Características Especiales

### Diseño Cute Core
- Colores pasteles inspirados en sakuras
- Símbolos encantadores en toda la interfaz
- Animaciones suaves de pétalos cayendo y personajes flotantes
- Tipografía amigable y legible
- Iconos de Font Awesome para redes sociales

### Funcionalidades Avanzadas
- **Carrito Persistente**: Los productos se guardan en localStorage
- **Seguimiento GPS**: Simulación realista de envíos desde Japón
- **Autenticación Múltiple**: Google, email y teléfono
- **Responsive Design**: Optimizado para todos los dispositivos
- **Búsqueda Inteligente**: Filtrado por categorías y texto

### Experiencia de Usuario
- Mensajes de confirmación encantadores
- Efectos visuales suaves
- Navegación intuitiva
- Carga rápida y optimizada

## 🎯 Objetivos del Proyecto

Este proyecto fue desarrollado como parte de una evaluación académica con los siguientes objetivos:

1. **Demostrar competencias en desarrollo web frontend**
2. **Integrar APIs externas de manera efectiva**
3. **Crear una experiencia de usuario atractiva y funcional**
4. **Implementar buenas prácticas de desarrollo**
5. **Mostrar creatividad en el diseño y la temática**

## 📝 Notas de Desarrollo

- Todos los precios son reales y consistentes con el mercado actual
- Los productos listados son existentes y verificables
- La API de geolocalización proporciona datos reales de ubicación
- El sistema de seguimiento simula tiempos de envío realistas desde Japón
- El diseño es completamente responsive y accesible

## 🎨 Paleta de Colores

- **Primary Pink**: #FFB6C1 (Sakura principal)
- **Secondary Pink**: #FFC0CB (Sakura secundario)
- **Light Pink**: #FFE4E6 (Fondo suave)
- **Sakura Pink**: #FFCCCB (Pétalos)
- **Pastel Purple**: #E6E6FA (Acentos)
- **Pastel Blue**: #E0F6FF (Gradientes)

---

Desarrollado con ♡ para crear la mejor experiencia encantadora de compras online ♡