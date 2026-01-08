/**
 * NekoMori Weather API Integration
 * Integra información del clima en la tienda NekoMori
 */

class WeatherAPI {
    constructor() {
        this.apiKey = 'ef2e35a559f5c5efb83aa643517b7682'; // Tu API key
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        this.currentWeather = null;
        this.init();
    }

    async init() {
        console.log('🌤️ Inicializando Weather API...');
        
        try {
            // Crear widget inmediatamente en modo fallback
            this.createWeatherWidget(true);
            
            // Intentar obtener datos reales del clima
            await this.getCurrentLocationWeather();
            
            // Actualizar widget con datos reales
            this.updateWeatherWidget();
            
            // Iniciar actualizaciones periódicas
            this.startWeatherUpdates();
            
            console.log('✅ Weather API inicializado correctamente');
        } catch (error) {
            console.log('⚠️ Weather API inicializado en modo fallback:', error.message);
            // El widget ya está creado en modo fallback
        }
    }

    async getCurrentLocationWeather() {
        try {
            // Primero intentamos obtener la ubicación del usuario
            const position = await this.getUserLocation();
            const { latitude, longitude } = position.coords;
            
            // Obtenemos el clima actual
            const weatherData = await this.fetchWeatherByCoords(latitude, longitude);
            this.currentWeather = weatherData;
            
            return weatherData;
        } catch (error) {
            // Si falla, usamos una ubicación por defecto (Tokyo, Japón - tema de la tienda)
            console.log('Usando ubicación por defecto: Tokyo, Japón');
            const weatherData = await this.fetchWeatherByCity('Tokyo', 'JP');
            this.currentWeather = weatherData;
            return weatherData;
        }
    }

    getUserLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocalización no soportada'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                { timeout: 10000, enableHighAccuracy: false }
            );
        });
    }

    async fetchWeatherByCoords(lat, lon) {
        const url = `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=es`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        return await response.json();
    }

    async fetchWeatherByCity(city, country = '') {
        const location = country ? `${city},${country}` : city;
        const url = `${this.baseUrl}/weather?q=${location}&appid=${this.apiKey}&units=metric&lang=es`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        return await response.json();
    }

    async fetchWeatherForecast(lat, lon) {
        const url = `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=es`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        return await response.json();
    }

    createWeatherWidget(fallbackMode = false) {
        console.log('🌤️ Creando widget del clima...');
        
        // Verificar si ya existe el widget
        let weatherWidget = document.getElementById('weather-widget');
        
        if (!weatherWidget) {
            // Crear el widget si no existe
            weatherWidget = document.createElement('div');
            weatherWidget.className = 'weather-widget';
            weatherWidget.id = 'weather-widget';
            
            // Insertar el widget en el header
            const userActions = document.querySelector('.user-actions');
            if (userActions) {
                userActions.insertBefore(weatherWidget, userActions.firstChild);
                console.log('✅ Widget del clima insertado en el header');
            } else {
                console.error('❌ No se encontró .user-actions para insertar el widget');
                return;
            }
        }

        if (fallbackMode || !this.currentWeather) {
            weatherWidget.innerHTML = `
                <div class="weather-info">
                    <i class="fas fa-cloud-sun weather-icon" style="color: #FFB6C1; font-size: 20px;"></i>
                    <div class="weather-details">
                        <span class="weather-temp">--°C</span>
                        <span class="weather-location">Cargando clima...</span>
                    </div>
                </div>
            `;
            console.log('🌤️ Widget en modo fallback');
        } else {
            this.updateWeatherWidget();
            console.log('🌤️ Widget actualizado con datos reales');
        }

        // Agregar evento click
        weatherWidget.addEventListener('click', () => {
            console.log('🌤️ Click en widget del clima');
            this.showWeatherModal();
        });
    }

    updateWeatherWidget() {
        const widget = document.getElementById('weather-widget');
        if (!widget) {
            console.error('❌ Widget del clima no encontrado para actualizar');
            return;
        }
        
        if (!this.currentWeather) {
            console.warn('⚠️ No hay datos del clima para actualizar');
            return;
        }

        const weather = this.currentWeather;
        const temp = Math.round(weather.main.temp);
        const description = weather.weather[0].description;
        const location = weather.name;
        const iconCode = weather.weather[0].icon;

        widget.innerHTML = `
            <div class="weather-info" title="${description}">
                <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" 
                     alt="${description}" 
                     class="weather-icon-img"
                     style="width: 32px; height: 32px;">
                <div class="weather-details">
                    <span class="weather-temp">${temp}°C</span>
                    <span class="weather-location">${location}</span>
                </div>
            </div>
        `;

        console.log(`🌤️ Widget actualizado: ${temp}°C en ${location}`);
    }

    async showWeatherModal() {
        if (!this.currentWeather) return;

        const weather = this.currentWeather;
        
        // Obtener pronóstico de 5 días
        let forecast = null;
        try {
            forecast = await this.fetchWeatherForecast(weather.coord.lat, weather.coord.lon);
        } catch (error) {
            console.log('No se pudo obtener el pronóstico');
        }

        const modal = document.createElement('div');
        modal.className = 'weather-modal';
        modal.innerHTML = `
            <div class="weather-modal-content">
                <div class="weather-modal-header">
                    <h3>Clima en ${weather.name} ☀️</h3>
                    <button class="weather-modal-close">&times;</button>
                </div>
                <div class="weather-modal-body">
                    <div class="current-weather">
                        <div class="weather-main">
                            <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png" 
                                 alt="${weather.weather[0].description}">
                            <div class="weather-info-detailed">
                                <div class="temp-main">${Math.round(weather.main.temp)}°C</div>
                                <div class="weather-desc">${weather.weather[0].description}</div>
                                <div class="feels-like">Sensación térmica: ${Math.round(weather.main.feels_like)}°C</div>
                            </div>
                        </div>
                        <div class="weather-details-grid">
                            <div class="weather-detail">
                                <i class="fas fa-eye"></i>
                                <span>Visibilidad</span>
                                <span>${(weather.visibility / 1000).toFixed(1)} km</span>
                            </div>
                            <div class="weather-detail">
                                <i class="fas fa-tint"></i>
                                <span>Humedad</span>
                                <span>${weather.main.humidity}%</span>
                            </div>
                            <div class="weather-detail">
                                <i class="fas fa-wind"></i>
                                <span>Viento</span>
                                <span>${weather.wind.speed} m/s</span>
                            </div>
                            <div class="weather-detail">
                                <i class="fas fa-thermometer-half"></i>
                                <span>Presión</span>
                                <span>${weather.main.pressure} hPa</span>
                            </div>
                        </div>
                    </div>
                    ${forecast ? this.generateForecastHTML(forecast) : ''}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Eventos del modal
        modal.querySelector('.weather-modal-close').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    generateForecastHTML(forecast) {
        const dailyForecasts = this.processForecastData(forecast);
        
        return `
            <div class="weather-forecast">
                <h4>Pronóstico de 5 días</h4>
                <div class="forecast-grid">
                    ${dailyForecasts.map(day => `
                        <div class="forecast-day">
                            <div class="forecast-date">${day.date}</div>
                            <img src="https://openweathermap.org/img/wn/${day.icon}@2x.png" 
                                 alt="${day.description}">
                            <div class="forecast-temps">
                                <span class="temp-max">${day.tempMax}°</span>
                                <span class="temp-min">${day.tempMin}°</span>
                            </div>
                            <div class="forecast-desc">${day.description}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    processForecastData(forecast) {
        const dailyData = {};
        
        forecast.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateKey = date.toDateString();
            
            if (!dailyData[dateKey]) {
                dailyData[dateKey] = {
                    date: date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }),
                    temps: [],
                    icon: item.weather[0].icon,
                    description: item.weather[0].description
                };
            }
            
            dailyData[dateKey].temps.push(item.main.temp);
        });

        return Object.values(dailyData).slice(0, 5).map(day => ({
            ...day,
            tempMax: Math.round(Math.max(...day.temps)),
            tempMin: Math.round(Math.min(...day.temps))
        }));
    }

    startWeatherUpdates() {
        // Actualizar cada 10 minutos
        setInterval(() => {
            this.getCurrentLocationWeather().then(() => {
                this.updateWeatherWidget();
            }).catch(error => {
                console.log('Error actualizando clima:', error);
            });
        }, 600000); // 10 minutos
    }

    // Método para obtener recomendaciones basadas en el clima
    getWeatherBasedRecommendations() {
        if (!this.currentWeather) return [];

        const temp = this.currentWeather.main.temp;
        const weatherMain = this.currentWeather.weather[0].main.toLowerCase();
        
        let recommendations = [];

        if (temp < 10) {
            recommendations.push({
                message: "¡Hace frío! ☃️ Perfecto para leer manga en casa con una bebida caliente",
                products: ["manga"] // Recomendar manga cuando hace frío
            });
        } else if (temp > 25) {
            recommendations.push({
                message: "¡Día soleado! ☀️ Ideal para escuchar música japonesa al aire libre",
                products: ["music"] // Recomendar música cuando hace calor
            });
        }

        if (weatherMain.includes('rain')) {
            recommendations.push({
                message: "Día lluvioso 🌧️ Perfecto para quedarse en casa leyendo comics",
                products: ["comics", "manga"]
            });
        }

        return recommendations;
    }
}

// Inicializar la API de clima cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.weatherAPI = new WeatherAPI();
});

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WeatherAPI;
}