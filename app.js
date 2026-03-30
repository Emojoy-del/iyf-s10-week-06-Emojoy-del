const API_KEY = "48287a12c13ea4566cd61b7d2d3eb56b";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const HISTORY_KEY = "weather_search_history";

console.log("Weather app initialized. API_KEY loaded:", API_KEY);

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const weatherDisplay = document.getElementById("weather-display");
const recentSearches = document.getElementById("recent-searches");
const searchHistoryList = document.getElementById("search-history");

const cityName = document.getElementById("city-name");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");

async function getWeather(city) {
    const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    try {
        showLoading();
        hideError();
        console.log("Fetching weather URL:", url);

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found. Please check the spelling and try again.");
            }
            if (response.status === 401) {
                throw new Error("Invalid API key. Verify your OpenWeatherMap API key.");
            }
            throw new Error(data?.message || "Unable to fetch weather data. Try again later.");
        }

        displayWeather(data);
        saveToHistory(data.name);
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

function displayWeather(data) {
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    description.textContent = data.weather[0].description;
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    wind.textContent = `${Math.round(data.wind.speed)} m/s`;
    pressure.textContent = `${data.main.pressure} hPa`;

    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].description;

    weatherDisplay.classList.remove("hidden");
}

function showLoading() {
    loading.classList.remove("hidden");
    weatherDisplay.classList.add("hidden");
}

function hideLoading() {
    loading.classList.add("hidden");
}

function showError(message) {
    error.textContent = message;
    error.classList.remove("hidden");
    weatherDisplay.classList.add("hidden");
}

function hideError() {
    error.classList.add("hidden");
    error.textContent = "";
}

function saveToHistory(city) {
    const history = loadHistoryData();
    const normalizedCity = city.trim();
    const existingIndex = history.findIndex((item) => item.toLowerCase() === normalizedCity.toLowerCase());

    if (existingIndex !== -1) {
        history.splice(existingIndex, 1);
    }

    history.unshift(normalizedCity);
    const trimmedHistory = history.slice(0, 5);

    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
    } catch (err) {
        console.warn("Unable to save search history:", err);
    }

    renderHistory(trimmedHistory);
}

function loadHistoryData() {
    try {
        const saved = localStorage.getItem(HISTORY_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (err) {
        return [];
    }
}

function renderHistory(history) {
    searchHistoryList.innerHTML = "";

    if (!history.length) {
        recentSearches.classList.add("hidden");
        return;
    }

    recentSearches.classList.remove("hidden");

    history.forEach((city) => {
        const li = document.createElement("li");
        li.textContent = city;
        li.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });
        searchHistoryList.appendChild(li);
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    }
});

function loadHistory() {
    const history = loadHistoryData();
    renderHistory(history);
}

loadHistory();
