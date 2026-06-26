const apiKey = "dc9bc4fccb1ee258d921009ff7a4f6c3";
const baseUrl = "https://api.openweathermap.org/data/2.5/weather";

const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const icon = document.getElementById("icon");
const error = document.getElementById("error");

async function getWeather(city) {
    error.textContent = "";

    try {
        // LocalStorage Cache (10 min)
        const cacheKey = city.toLowerCase();
        const cache = JSON.parse(localStorage.getItem(cacheKey));

        if (cache && Date.now() - cache.time < 600000) {
            showWeather(cache.data);
            return;
        }

        const response = await fetch(
            `${baseUrl}?q=${city}&appid=${apiKey}&units=metric`
        );

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();

        localStorage.setItem(
            cacheKey,
            JSON.stringify({
                data: data,
                time: Date.now()
            })
        );

        showWeather(data);

    } catch (err) {
        error.textContent = err.message;
    }
}

function showWeather(data) {
    cityName.textContent = data.name;
    temp.textContent = `${Math.round(data.main.temp)}°C`;
    condition.textContent = data.weather[0].main;
    humidity.textContent = data.main.humidity;
    wind.textContent = data.wind.speed;

    icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    document.body.className = "";

    const weather = data.weather[0].main.toLowerCase();

    if (weather.includes("clear")) {
        document.body.classList.add("clear");
    }
    else if (weather.includes("cloud")) {
        document.body.classList.add("clouds");
    }
    else if (weather.includes("rain")) {
        document.body.classList.add("rain");
    }
    else if (weather.includes("snow")) {
        document.body.classList.add("snow");
    }
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        error.textContent = "Please enter a city name.";
        return;
    }

    getWeather(city);
});

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

// Geolocation
async function getLocationWeather() {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(async (position) => {
        try {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            const response = await fetch(
                `${baseUrl}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
            );

            const data = await response.json();

            showWeather(data);

        } catch (err) {
            console.log(err);
        }
    });
}

getLocationWeather();
