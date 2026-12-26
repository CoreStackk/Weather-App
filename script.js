
// =====================================
// 1. GET HTML ELEMENTS
// =====================================

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

const cityName = document.getElementById("city-name");
const currentDate = document.getElementById("current-date");

const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weather-icon");
const weatherCondition = document.getElementById("weather-condition");
const feelsLike = document.getElementById("feels-like");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const pressure = document.getElementById("pressure");
const cloudCover = document.getElementById("cloud-cover");

const forecastContainer = document.getElementById("forecast-container");


// =====================================
// 2. WEATHER ICON FUNCTION
// =====================================

function getWeatherInfo(code, isDay = 1) {

    if (code === 0) {
        return {
            icon: isDay ? "☀️" : "🌙",
            condition: "Clear Sky"
        };
    }

    if (code === 1) {
        return {
            icon: isDay ? "🌤️" : "🌙",
            condition: "Mainly Clear"
        };
    }

    if (code === 2) {
        return {
            icon: "⛅",
            condition: "Partly Cloudy"
        };
    }

    if (code === 3) {
        return {
            icon: "☁️",
            condition: "Overcast"
        };
    }

    if ([45, 48].includes(code)) {
        return {
            icon: "🌫️",
            condition: "Foggy"
        };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return {
            icon: "🌦️",
            condition: "Drizzle"
        };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return {
            icon: "🌧️",
            condition: "Rainy"
        };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return {
            icon: "❄️",
            condition: "Snowfall"
        };
    }

    if ([95, 96, 99].includes(code)) {
        return {
            icon: "⛈️",
            condition: "Thunderstorm"
        };
    }

    return {
        icon: "🌤️",
        condition: "Unknown Weather"
    };
}


// =====================================
// 3. GET CITY COORDINATES                  API Call..
// =====================================

async function getCityCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    return data.results[0];
}


// =====================================
// 4. GET LIVE WEATHER DATA
// =====================================

async function getWeather(latitude, longitude) {

    const url = new URL("https://api.open-meteo.com/v1/forecast");

    url.search = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,

        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "is_day",
            "weather_code",
            "wind_speed_10m",
            "pressure_msl",
            "cloud_cover"
        ].join(","),

        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min"
        ].join(","),

        forecast_days: 5,
        timezone: "auto"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}


// =====================================
// 5. DISPLAY CURRENT WEATHER
// =====================================

function displayWeather(data, city) {

    const current = data.current;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    cityName.textContent = city.name;

    if (city.admin1) {
        cityName.textContent += ", " + city.admin1;
    }

    currentDate.textContent = new Date(
        current.time
    ).toLocaleString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: data.timezone
    });

    temperature.textContent =
        Math.round(current.temperature_2m) + "°C";

    weatherIcon.textContent = weather.icon;

    weatherCondition.textContent = weather.condition;

    feelsLike.textContent =
        Math.round(current.apparent_temperature) + "°C";

    humidity.textContent =
        current.relative_humidity_2m + "%";

    windSpeed.textContent =
        current.wind_speed_10m + " km/h";

    pressure.textContent =
        Math.round(current.pressure_msl) + " hPa";

    cloudCover.textContent =
        current.cloud_cover + "%";
}


// =====================================
// 6. DISPLAY 5-DAY FORECAST
// =====================================

function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const dayName = new Date(
            date + "T12:00:00"
        ).toLocaleDateString("en-IN", {
            weekday: "short",
            timeZone: "UTC"
        });

        const maxTemp = Math.round(
            daily.temperature_2m_max[index]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[index]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h4>${dayName}</h4>

            <span class="forecast-icon">
                ${weather.icon}
            </span>

            <h3>${maxTemp}°</h3>

            <p>${minTemp}°</p>
        `;

        forecastContainer.appendChild(card);

    });

}


// =====================================
// 7. SEARCH CITY FUNCTION
// =====================================

async function searchWeather(city) {

    if (!city.trim()) {
        alert("Please enter a city name!");
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        const location = await getCityCoordinates(city);

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        displayWeather(weatherData, location);

        displayForecast(weatherData);

        cityInput.value = "";

    } catch (error) {

        alert(error.message);

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }

}


// =====================================
// 8. SEARCH BUTTON CLICK
// =====================================

searchBtn.addEventListener("click", () => {

    searchWeather(cityInput.value);

});


// =====================================
// 9. ENTER KEY SEARCH
// =====================================

cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        searchWeather(cityInput.value);

    }

});


// =====================================
// 10. DEFAULT CITY WEATHER
// =====================================

window.addEventListener("DOMContentLoaded", () => {

    searchWeather("Ahmedabad");

});
