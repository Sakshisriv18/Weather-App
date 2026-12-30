
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const message = document.getElementById("message");

const weatherResult = document.getElementById("weatherResult");
const hourlySection = document.getElementById("hourlySection");
const hourlyContainer = document.getElementById("hourlyContainer");
const forecastSection = document.getElementById("forecastSection");
const forecastContainer = document.getElementById("forecastContainer");

const historyContainer = document.getElementById("historyContainer");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

let searchHistory = JSON.parse(localStorage.getItem("weatherHistory")) || [];

function getWeatherDetails(code, isDay = 1) {
    const day = Number(isDay) === 1;

    const weatherTypes = {
        0: { description: "Clear Sky", icon: day ? "☀️" : "🌙" },
        1: { description: "Mainly Clear", icon: day ? "🌤️" : "🌙" },
        2: { description: "Partly Cloudy", icon: day ? "⛅" : "☁️" },
        3: { description: "Overcast", icon: "☁️" },
        45: { description: "Foggy", icon: "🌫️" },
        48: { description: "Depositing Rime Fog", icon: "🌫️" },
        51: { description: "Light Drizzle", icon: "🌦️" },
        53: { description: "Moderate Drizzle", icon: "🌦️" },
        55: { description: "Heavy Drizzle", icon: "🌧️" },
        61: { description: "Light Rain", icon: "🌧️" },
        63: { description: "Moderate Rain", icon: "🌧️" },
        65: { description: "Heavy Rain", icon: "🌧️" },
        71: { description: "Light Snow", icon: "🌨️" },
        73: { description: "Moderate Snow", icon: "🌨️" },
        75: { description: "Heavy Snow", icon: "❄️" },
        80: { description: "Rain Showers", icon: "🌦️" },
        81: { description: "Moderate Rain Showers", icon: "🌧️" },
        82: { description: "Heavy Rain Showers", icon: "⛈️" },
        95: { description: "Thunderstorm", icon: "⛈️" },
        96: { description: "Thunderstorm with Hail", icon: "⛈️" },
        99: { description: "Heavy Thunderstorm with Hail", icon: "⛈️" }
    };

    return weatherTypes[code] || {
        description: "Unknown Weather",
        icon: "🌡️"
    };
}

function updateWeatherTheme(code, isDay) {
    document.body.className = "";

    if (Number(isDay) === 0) {
        document.body.classList.add("night-theme");
        return;
    }

    if ([0, 1].includes(Number(code))) {
        document.body.classList.add("sunny-theme");
    } else if ([2, 3].includes(Number(code))) {
        document.body.classList.add("cloudy-theme");
    } else if ([45, 48].includes(Number(code))) {
        document.body.classList.add("foggy-theme");
    } else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(Number(code))) {
        document.body.classList.add("rainy-theme");
    } else if ([71, 73, 75].includes(Number(code))) {
        document.body.classList.add("snowy-theme");
    } else if ([95, 96, 99].includes(Number(code))) {
        document.body.classList.add("stormy-theme");
    } else {
        document.body.classList.add("default-theme");
    }
}

function formatWeatherTime(time) {
    return new Date(time).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function formatForecastDate(dateString) {
    return new Date(dateString + "T12:00:00").toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric"
    });
}

function formatHour(timeString) {
    return new Date(timeString).toLocaleTimeString("en-IN", {
        hour: "numeric",
        hour12: true
    });
}

function formatSunTime(timeString) {
    if (!timeString) return "N/A";

    const time = timeString.split("T")[1];

    if (!time) return "N/A";

    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function createSunSection() {
    if (document.getElementById("sunSection")) {
        return;
    }

    const style = document.createElement("style");

    style.textContent = `
        .sun-section {
            margin-top: 35px;
            padding: 27px;
            border: 1px solid var(--border);
            border-radius: 22px;
            background: var(--surface);
            backdrop-filter: blur(20px);
            animation: appear 0.5s ease;
        }

        .sun-heading {
            margin-bottom: 25px;
        }

        .sun-heading p {
            color: var(--muted);
            font-size: 10px;
            letter-spacing: 2px;
        }

        .sun-heading h2 {
            font-family: 'Outfit', sans-serif;
            font-size: 23px;
            font-weight: 500;
            margin-top: 8px;
        }

        .sun-times {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }

        .sun-time-card {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 19px;
            border: 1px solid var(--border);
            border-radius: 16px;
            background: var(--surface-light);
        }

        .sun-time-icon {
            width: 48px;
            height: 48px;
            display: grid;
            place-items: center;
            border-radius: 14px;
            background: rgba(255, 255, 255, 0.07);
            font-size: 25px;
        }

        .sun-time-card p {
            color: var(--muted);
            font-size: 12px;
        }

        .sun-time-card h3 {
            font-family: 'Outfit', sans-serif;
            font-size: 21px;
            margin-top: 5px;
        }

        .day-progress {
            margin-top: 28px;
        }

        .day-progress-top {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 13px;
            color: var(--muted);
            font-size: 12px;
        }

        .day-progress-track {
            position: relative;
            height: 9px;
            border-radius: 20px;
            background: linear-gradient(90deg, #435b9c, #e6a64e, #e5a24e, #435b9c);
        }

        .day-progress-marker {
            position: absolute;
            top: 50%;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 3px solid white;
            background: #f6bd55;
            box-shadow: 0 0 14px rgba(246, 189, 85, 0.7);
            transform: translate(-50%, -50%);
            transition: left 0.4s ease;
        }

        .day-progress-labels {
            display: flex;
            justify-content: space-between;
            margin-top: 12px;
            color: var(--muted);
            font-size: 11px;
        }

        @media (max-width: 500px) {
            .sun-section {
                padding: 18px;
            }

            .sun-times {
                gap: 9px;
            }

            .sun-time-card {
                padding: 12px;
                gap: 8px;
            }

            .sun-time-icon {
                width: 38px;
                height: 38px;
                font-size: 20px;
            }

            .sun-time-card h3 {
                font-size: 17px;
            }
        }
    `;

    document.head.appendChild(style);

    const section = document.createElement("section");
    section.id = "sunSection";
    section.className = "sun-section";
    section.hidden = true;

    section.innerHTML = `
        <div class="sun-heading">
            <p>DAYLIGHT INFORMATION</p>
            <h2>Sunrise & Sunset</h2>
        </div>

        <div class="sun-times">
            <div class="sun-time-card">
                <div class="sun-time-icon">🌅</div>
                <div>
                    <p>Sunrise</p>
                    <h3 id="sunriseTime">--</h3>
                </div>
            </div>

            <div class="sun-time-card">
                <div class="sun-time-icon">🌇</div>
                <div>
                    <p>Sunset</p>
                    <h3 id="sunsetTime">--</h3>
                </div>
            </div>
        </div>

        <div class="day-progress">
            <div class="day-progress-top">
                <span id="dayProgressStatus">Daylight progress</span>
                <span id="dayProgressPercentage">--</span>
            </div>

            <div class="day-progress-track">
                <div class="day-progress-marker" id="dayProgressMarker"></div>
            </div>

            <div class="day-progress-labels">
                <span>Sunrise</span>
                <span>Sunset</span>
            </div>
        </div>
    `;

    weatherResult.insertAdjacentElement("afterend", section);
}

function displaySunTimes(daily, currentTime) {
    createSunSection();

    const section = document.getElementById("sunSection");

    const sunrise = daily.sunrise[0];
    const sunset = daily.sunset[0];

    document.getElementById("sunriseTime").textContent =
        formatSunTime(sunrise);

    document.getElementById("sunsetTime").textContent =
        formatSunTime(sunset);

    function getMinutes(timeString) {
        const time = timeString.split("T")[1];
        const [hours, minutes] = time.split(":").map(Number);

        return hours * 60 + minutes;
    }

    const sunriseMinutes = getMinutes(sunrise);
    const sunsetMinutes = getMinutes(sunset);
    const currentMinutes = getMinutes(currentTime);

    const daylightDuration = sunsetMinutes - sunriseMinutes;

    let progress = 0;
    let status = "Before sunrise";

    if (daylightDuration > 0) {
        if (currentMinutes >= sunsetMinutes) {
            progress = 100;
            status = "Daylight has ended";
        } else if (currentMinutes >= sunriseMinutes) {
            progress = ((currentMinutes - sunriseMinutes) / daylightDuration) * 100;
            status = "Daylight in progress";
        }
    }

    progress = Math.max(0, Math.min(100, progress));

    document.getElementById("dayProgressMarker").style.left =
        progress + "%";

    document.getElementById("dayProgressPercentage").textContent =
        Math.round(progress) + "%";

    document.getElementById("dayProgressStatus").textContent = status;

    section.hidden = false;
}

function displayWeatherMetrics(current) {
    document.getElementById("humidity").textContent =
        current.relative_humidity_2m == null
            ? "N/A"
            : current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        current.wind_speed_10m == null
            ? "N/A"
            : current.wind_speed_10m + " km/h";

    document.getElementById("feelsLike").textContent =
        current.apparent_temperature == null
            ? "N/A"
            : Math.round(current.apparent_temperature) + "°C";

    document.getElementById("uvIndex").textContent =
        current.uv_index == null
            ? "N/A"
            : Number(current.uv_index).toFixed(1);

    document.getElementById("visibility").textContent =
        current.visibility == null
            ? "N/A"
            : (current.visibility / 1000).toFixed(1) + " km";

    document.getElementById("pressure").textContent =
        current.surface_pressure == null
            ? "N/A"
            : Math.round(current.surface_pressure) + " hPa";
}

function displayHourlyForecast(hourly) {
    hourlyContainer.innerHTML = "";

    const now = new Date();

    let startIndex = hourly.time.findIndex(time => {
        return new Date(time).getTime() >= now.getTime();
    });

    if (startIndex === -1) {
        startIndex = 0;
    }

    const endIndex = Math.min(startIndex + 12, hourly.time.length);

    for (let i = startIndex; i < endIndex; i++) {
        const details = getWeatherDetails(hourly.weather_code[i], 1);

        const temperature = Math.round(hourly.temperature_2m[i]);
        const rain = hourly.precipitation_probability[i];

        const card = document.createElement("div");
        card.className = "hourly-card";

        card.innerHTML = `
            <p class="hourly-time">${formatHour(hourly.time[i])}</p>
            <div class="hourly-icon">${details.icon}</div>
            <h3 class="hourly-temperature">${temperature}°C</h3>
            <p class="hourly-rain">
                ${rain == null ? "Rain: N/A" : "💧 " + rain + "%"}
            </p>
        `;

        hourlyContainer.appendChild(card);
    }

    hourlySection.hidden = false;
}

function displayForecast(daily) {
    forecastContainer.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const details = getWeatherDetails(daily.weather_code[i], 1);
        const card = document.createElement("div");
        card.className = "forecast-card";

        const rainChance = daily.precipitation_probability_max[i];

        card.innerHTML = `
            <p class="forecast-day">${formatForecastDate(daily.time[i])}</p>
            <div class="forecast-icon">${details.icon}</div>
            <p class="forecast-condition">${details.description}</p>
            <div class="forecast-temperatures">
                <span class="forecast-max">${Math.round(daily.temperature_2m_max[i])}°</span>
                <span class="forecast-min">${Math.round(daily.temperature_2m_min[i])}°</span>
            </div>
            <p class="forecast-rain">
                ${rainChance == null ? "Rain: N/A" : "Rain: " + rainChance + "%"}
            </p>
        `;

        forecastContainer.appendChild(card);
    }

    forecastSection.hidden = false;
}

function saveSearchHistory(city) {
    searchHistory = searchHistory.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    searchHistory.unshift(city);
    searchHistory = searchHistory.slice(0, 6);

    localStorage.setItem("weatherHistory", JSON.stringify(searchHistory));
    displaySearchHistory();
}

function displaySearchHistory() {
    historyContainer.innerHTML = "";

    if (searchHistory.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-history";
        emptyMessage.textContent = "No recent searches yet.";
        historyContainer.appendChild(emptyMessage);
        clearHistoryBtn.hidden = true;
        return;
    }

    clearHistoryBtn.hidden = false;

    searchHistory.forEach(city => {
        const button = document.createElement("button");
        button.className = "history-item";
        button.textContent = city;

        button.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        historyContainer.appendChild(button);
    });
}

async function fetchWeather(latitude, longitude, cityName) {
    message.textContent = "Loading weather...";
    searchBtn.disabled = true;
    locationBtn.disabled = true;

    try {
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day,surface_pressure,visibility,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&temperature_unit=celsius&wind_speed_unit=kmh&timezone=auto&forecast_days=5`;

        const response = await fetch(weatherUrl);

        if (!response.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await response.json();
        const current = weatherData.current;
        const details = getWeatherDetails(current.weather_code, current.is_day);

        document.getElementById("cityName").textContent = cityName;
        document.getElementById("weatherIcon").textContent = details.icon;
        document.getElementById("weatherDescription").textContent = details.description;
        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m);

        document.getElementById("weatherTime").textContent =
            "Weather data time: " + formatWeatherTime(current.time);

        displayWeatherMetrics(current);
        updateWeatherTheme(current.weather_code, current.is_day);

        weatherResult.hidden = false;

        displaySunTimes(weatherData.daily, current.time);
        displayHourlyForecast(weatherData.hourly);
        displayForecast(weatherData.daily);

        message.textContent = "";

    } finally {
        searchBtn.disabled = false;
        locationBtn.disabled = false;
    }
}

async function getWeather(city) {
    if (!city.trim()) {
        message.textContent = "Please enter a city name.";
        return;
    }

    message.textContent = "Searching for city...";
    searchBtn.disabled = true;

    try {
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];

        await fetchWeather(
            location.latitude,
            location.longitude,
            `${location.name}, ${location.country}`
        );

        saveSearchHistory(location.name);

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
        locationBtn.disabled = false;
    }
}

function getMyLocation() {
    if (!navigator.geolocation) {
        message.textContent = "Geolocation is not supported by your browser.";
        return;
    }

    locationBtn.disabled = true;
    message.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(
        async position => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            try {
                await fetchWeather(
                    latitude,
                    longitude,
                    "Your Current Location"
                );
            } catch (error) {
                message.textContent = error.message;
            } finally {
                locationBtn.disabled = false;
                searchBtn.disabled = false;
            }
        },

        error => {
            locationBtn.disabled = false;

            if (error.code === 1) {
                message.textContent = "Location permission denied. Please allow location access.";
            } else if (error.code === 2) {
                message.textContent = "Your location is currently unavailable.";
            } else if (error.code === 3) {
                message.textContent = "Location request timed out. Please try again.";
            } else {
                message.textContent = "Unable to get your location.";
            }
        },

        {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 300000
        }
    );
}

searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value);
});

cityInput.addEventListener("keypress", event => {
    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }
});

locationBtn.addEventListener("click", getMyLocation);

clearHistoryBtn.addEventListener("click", () => {
    searchHistory = [];
    localStorage.removeItem("weatherHistory");
    displaySearchHistory();
});

displaySearchHistory();
