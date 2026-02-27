// Your OpenWeatherMap API Key
const API_KEY = '4eae5bd23e83eae087b33b9a276308b8gi';  // Replace with your actual API key
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Function to fetch weather data
function getWeather(city) {
    // Build the complete URL
    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;
    
    // Make API call using Axios
    axios.get(url)
        .then(function(response) {
            // Success! We got the data
            console.log('Weather Data:', response.data);
            displayWeather(response.data);
        })
        .catch(function(error) {
            // Something went wrong
            console.error('Error fetching weather:', error);
            document.getElementById('weather-display').innerHTML = 
                '<p class="loading">Could not fetch weather data. Please try again.</p>';
        });
}

// Function to display weather data
function displayWeather(data) {
    // Extract the data we need
    const cityName = data.name;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    
    // Create HTML to display
    const weatherHTML = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}</h2>
            <img src="${iconUrl}" alt="${description}" class="weather-icon">
            <div class="temperature">${temperature}°C</div>
            <p class="description">${description}</p>
        </div>
    `;
    
    // Put it on the page
    document.getElementById('weather-display').innerHTML = weatherHTML;
}

// Call the function when page loads
getWeather('London');
async function getWeather(city) {
    const API_KEY = "4eae5bd23e83eae087b33b9a276308b8gi";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

    try {
        const response = await axios.get(url);

        // Debugging
        console.log("Weather API response:", response);

        // Pass data to UI handler
        displayWeather(response.data);

    } catch (error) {
        console.error("Error fetching weather data:", error);

        // Handle error UI
        showError("City not found. Please try again.");
    }
}
// Get references to HTML elements
const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");

// Function to handle search logic
function handleSearch() {
    const city = cityInput.value.trim();

    // Validate input
    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    // Clear previous errors (optional)
    document.getElementById("weather-display").innerHTML = "";

    // Call API function
    getWeather(city);
}

// Click event listener
searchBtn.addEventListener("click", handleSearch);

// Enter key support
cityInput.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        handleSearch();
    }
});
// getWeather('London'); // ❌ removed default call

// Show welcome message instead
const weatherDisplay = document.getElementById("weather-display");

weatherDisplay.innerHTML = `
    <div class="welcome-message">
        🌤️ <strong>Welcome!</strong><br>
        Enter a city name above to check the current weather.
    </div>
`;
async function getWeather(city) {
    // Show loading at the start
    showLoading();

    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        const response = await axios.get(url);

        // Loading UI will be replaced by weather data
        displayWeather(response.data);

    } catch (error) {
        console.error("Error:", error);

        if (error.response) {
            // API responded with an error
            if (error.response.status === 404) {
                showError("City not found. Please check the spelling.");
            } else {
                showError("Something went wrong. Please try again later.");
            }
        } else {
            // Network or other error
            showError("Network error. Please check your internet connection.");
        }
    }
}
// In your event listener or shared handler
function handleSearch() {
    const city = cityInput.value;

    // 1 & 2: Empty or only spaces
    if (!city || city.trim() === "") {
        showError("Please enter a city name.");
        return;
    }

    // 3: Minimum length check
    if (city.trim().length < 2) {
        showError("City name must be at least 2 characters.");
        return;
    }

    // Input is valid
    getWeather(city.trim());
}

// Click event
searchBtn.addEventListener("click", handleSearch);

// Enter key support
cityInput.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        handleSearch();
    }
});
async function getWeather(city) {
    showLoading();

    // Disable search button while loading
    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";

    try {
        const response = await axios.get(url);
        displayWeather(response.data);

    } catch (error) {
        showError("Unable to fetch weather data. Please try again.");

    } finally {
        // Re-enable search button
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}
function displayWeather(data) {
    const weatherDisplay = document.getElementById("weather-display");

    // Example existing weather rendering
    weatherDisplay.innerHTML = `
        <div class="weather-card">
            <h2>${data.name}</h2>
            <p>🌡️ ${data.main.temp}°C</p>
            <p>☁️ ${data.weather[0].description}</p>
        </div>
    `;

    // Focus back on input for quick next search
    cityInput.focus();

    // Optional: select existing text for easy overwrite
    cityInput.select();
}