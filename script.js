document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('city-input');
    const searchBtn = document.getElementById('search-btn');
    const errorMessage = document.getElementById('error-message');
    const weatherCard = document.getElementById('weather-card');
    const loader = document.getElementById('loader');
    const appBackground = document.getElementById('app-background');

    // DOM Elements for weather data
    const elCityName = document.getElementById('city-name');
    const elDateTime = document.getElementById('date-time');
    const elIconMain = document.getElementById('weather-icon-main');
    const elTemperature = document.getElementById('temperature');
    const elDescription = document.getElementById('weather-description');
    const elHumidity = document.getElementById('humidity');
    const elWindSpeed = document.getElementById('wind-speed');
    const elFeelsLike = document.getElementById('feels-like');
    const elRainChance = document.getElementById('rain-chance');
    const elAqi = document.getElementById('aqi');
    const elUvIndex = document.getElementById('uv-index');
    const elCountryFlag = document.getElementById('country-flag');

    // WMO Weather interpretation codes
    const weatherCodes = {
        0: { desc: 'Clear sky', iconDay: 'fa-sun', iconNight: 'fa-moon', bgClassDay: 'bg-day-clear', bgClassNight: 'bg-night-clear' },
        1: { desc: 'Mainly clear', iconDay: 'fa-cloud-sun', iconNight: 'fa-cloud-moon', bgClassDay: 'bg-day-clear', bgClassNight: 'bg-night-clear' },
        2: { desc: 'Partly cloudy', iconDay: 'fa-cloud-sun', iconNight: 'fa-cloud-moon', bgClassDay: 'bg-day-clouds', bgClassNight: 'bg-night-clouds' },
        3: { desc: 'Overcast', iconDay: 'fa-cloud', iconNight: 'fa-cloud', bgClassDay: 'bg-day-clouds', bgClassNight: 'bg-night-clouds' },
        45: { desc: 'Fog', iconDay: 'fa-smog', iconNight: 'fa-smog', bgClassDay: 'bg-day-clouds', bgClassNight: 'bg-night-clouds' },
        48: { desc: 'Depositing rime fog', iconDay: 'fa-smog', iconNight: 'fa-smog', bgClassDay: 'bg-day-clouds', bgClassNight: 'bg-night-clouds' },
        51: { desc: 'Light drizzle', iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        53: { desc: 'Moderate drizzle', iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        55: { desc: 'Dense drizzle', iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        61: { desc: 'Slight rain', iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        63: { desc: 'Moderate rain', iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        65: { desc: 'Heavy rain', iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        71: { desc: 'Slight snow fall', iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', bgClassDay: 'bg-snow theme-dark-text', bgClassNight: 'bg-snow theme-dark-text' },
        73: { desc: 'Moderate snow fall', iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', bgClassDay: 'bg-snow theme-dark-text', bgClassNight: 'bg-snow theme-dark-text' },
        75: { desc: 'Heavy snow fall', iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', bgClassDay: 'bg-snow theme-dark-text', bgClassNight: 'bg-snow theme-dark-text' },
        77: { desc: 'Snow grains', iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', bgClassDay: 'bg-snow theme-dark-text', bgClassNight: 'bg-snow theme-dark-text' },
        80: { desc: 'Slight rain showers', iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        81: { desc: 'Moderate rain showers', iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        82: { desc: 'Violent rain showers', iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', bgClassDay: 'bg-rain', bgClassNight: 'bg-rain' },
        85: { desc: 'Slight snow showers', iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', bgClassDay: 'bg-snow theme-dark-text', bgClassNight: 'bg-snow theme-dark-text' },
        86: { desc: 'Heavy snow showers', iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', bgClassDay: 'bg-snow theme-dark-text', bgClassNight: 'bg-snow theme-dark-text' },
        95: { desc: 'Thunderstorm', iconDay: 'fa-bolt', iconNight: 'fa-bolt', bgClassDay: 'bg-night-clouds', bgClassNight: 'bg-night-clouds' },
        96: { desc: 'Thunderstorm with slight hail', iconDay: 'fa-bolt', iconNight: 'fa-bolt', bgClassDay: 'bg-night-clouds', bgClassNight: 'bg-night-clouds' },
        99: { desc: 'Thunderstorm with heavy hail', iconDay: 'fa-bolt', iconNight: 'fa-bolt', bgClassDay: 'bg-night-clouds', bgClassNight: 'bg-night-clouds' },
    };

    // Set initial background
    appBackground.className = 'bg-transition bg-default';

    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    async function handleSearch(defaultQuery) {
        const query = typeof defaultQuery === 'string' ? defaultQuery : cityInput.value.trim();
        if (!query) return;

        showLoader();
        errorMessage.classList.add('d-none');
        weatherCard.classList.add('d-none');
        weatherCard.classList.remove('slide-up', 'fade-in');

        try {
            // 1. Geocoding API to get lat/lon
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error("City not found. Please try again.");
            }

            const { latitude, longitude, name, timezone, country, country_code } = geoData.results[0];

            // 2. Weather & AQI APIs in parallel
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=precipitation_probability_max,uv_index_max&timezone=auto`;
            const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=european_aqi`;
            
            const [weatherRes, aqiRes] = await Promise.all([
                fetch(weatherUrl),
                fetch(aqiUrl)
            ]);

            const weatherData = await weatherRes.json();
            const aqiData = await aqiRes.json();

            if (weatherData.error) {
                throw new Error("Failed to fetch weather data.");
            }

            // Update UI
            updateUI(name, country, country_code, timezone, weatherData, aqiData);

        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.classList.remove('d-none');
        } finally {
            hideLoader();
        }
    }

    function updateUI(city, country, country_code, timezone, weatherData, aqiData) {
        const current = weatherData.current;
        const daily = weatherData.daily;
        
        // City and Date/Time based on local timezone
        elCityName.textContent = `${city}, ${country}`;
        
        if (country_code) {
            elCountryFlag.src = `https://flagcdn.com/w80/${country_code.toLowerCase()}.png`;
            elCountryFlag.classList.remove('d-none');
        } else {
            elCountryFlag.classList.add('d-none');
        }
        
        // Format time dynamically based on the location's timezone
        const options = { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: timezone };
        try {
            const timeString = new Intl.DateTimeFormat('en-US', options).format(new Date());
            elDateTime.textContent = timeString;
        } catch(e) {
            // fallback if timezone string is invalid
            elDateTime.textContent = new Date().toLocaleString('en-US', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
        }

        // Weather Details
        elTemperature.textContent = `${Math.round(current.temperature_2m)}°C`;
        elHumidity.textContent = `${current.relative_humidity_2m}%`;
        elWindSpeed.textContent = `${current.wind_speed_10m} km/h`;
        elFeelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
        
        // Advanced Metrics
        const rainChance = (daily && daily.precipitation_probability_max && daily.precipitation_probability_max.length > 0) ? daily.precipitation_probability_max[0] : 0;
        elRainChance.textContent = `${rainChance}%`;
        
        const uvIndex = (daily && daily.uv_index_max && daily.uv_index_max.length > 0) ? Math.round(daily.uv_index_max[0]) : '--';
        elUvIndex.textContent = uvIndex;

        const aqiValue = (aqiData.current && aqiData.current.european_aqi) ? aqiData.current.european_aqi : '--';
        elAqi.textContent = aqiValue;

        // Weather Code Interpretation
        const code = current.weather_code;
        const isDay = current.is_day; // 1 if day, 0 if night
        
        const weatherInfo = weatherCodes[code] || weatherCodes[0];
        elDescription.textContent = weatherInfo.desc;

        // Reset icon classes
        elIconMain.className = 'fas fa-3x weather-icon-animate ' + (isDay ? weatherInfo.iconDay : weatherInfo.iconNight);

        // Update Background
        // Also update text color and glass styles dynamically via bgClass
        document.body.className = ''; // remove text-dark modifier from body if present
        
        const bgClass = isDay ? weatherInfo.bgClassDay : weatherInfo.bgClassNight;
        appBackground.className = `bg-transition ${bgClass}`;

        // Some backgrounds need dark text
        if (bgClass.includes('theme-dark-text')) {
            document.body.classList.add('theme-dark-text');
        }

        // Show Card with animation
        weatherCard.classList.remove('d-none');
        // Trigger reflow to restart animation
        void weatherCard.offsetWidth; 
        weatherCard.classList.add('slide-up', 'fade-in');
    }

    function showLoader() {
        loader.classList.remove('d-none');
    }

    function hideLoader() {
        loader.classList.add('d-none');
    }

    // Load default city on startup
    handleSearch("Jaipur");
});
