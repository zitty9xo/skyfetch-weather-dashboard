// WeatherApp Constructor Function
function WeatherApp(apiKey) {
    // Store the API key
    this.apiKey = apiKey;
    
    // Store the API URLs
    this.apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
    this.forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';
    
    // Get references to DOM elements
    this.searchBtn = document.getElementById('search-btn');
    this.cityInput = document.getElementById('city-input');
    this.weatherDisplay = document.getElementById('weather-display');
    
    // Initialize the app
    this.init();
}
// Create init method on prototype
WeatherApp.prototype.init = function () {
    // Add click event listener to search button
    // Use .bind(this) to maintain context
    this.searchBtn.addEventListener(
        'click',
        this.handleSearch.bind(this)
    );

    // Add keypress event listener to input
    // Listen for Enter key
    this.cityInput.addEventListener(
        'keypress',
        function (event) {
            if (event.key === 'Enter') {
                this.handleSearch();
            }
        }.bind(this)
    );

    // Display welcome message
    this.showWelcome();
};
this.searchBtn.addEventListener('click', this.handleSearch.bind(this));
// Create showWelcome method
WeatherApp.prototype.showWelcome = function () {
    // Create welcome HTML
    const welcomeHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">🌤️</div>
            <h2>Welcome to WeatherApp</h2>
            <p>
                Enter a city name above and press <strong>Search</strong> or hit
                <strong>Enter</strong> to see the current weather.
            </p>
        </div>
    `;

    // Display in weather display area
    this.weatherDisplay.innerHTML = welcomeHTML;
};
// Create handleSearch method
WeatherApp.prototype.handleSearch = function () {
    // Get city from input
    const city = this.cityInput.value.trim();

    // Validate input
    if (!city) {
        this.showError('Please enter a city name.');
        return;
    }

    if (city.length < 2) {
        this.showError('City name must be at least 2 characters long.');
        return;
    }

    // Call getWeather method
    this.getWeather(city);

    // Clear input (optional)
    this.cityInput.value = '';
};
// Create getWeather method (async)
WeatherApp.prototype.getWeather = async function (city) {
    // Show loading state
    this.showLoading();

    // Disable search button
    this.searchBtn.disabled = true;
    this.searchBtn.textContent = 'Searching...';

    // Build API URL
    const url = `${this.apiUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;

    try {
        // Make API call
        const response = await axios.get(url);

        // Display weather data
        this.displayWeather(response.data);

    } catch (error) {
        console.error('Error:', error);

        // Handle API errors
        if (error.response && error.response.status === 404) {
            this.showError('City not found. Please check the spelling.');
        } else {
            this.showError('Something went wrong. Please try again later.');
        }

    } finally {
        // Re-enable search button
        this.searchBtn.disabled = false;
        this.searchBtn.textContent = 'Search';
    }
};
// Create displayWeather method
WeatherApp.prototype.displayWeather = function (data) {
    // Extract data from response
    const cityName = data.name;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    // Create weather HTML
    const weatherHTML = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}</h2>
            <img 
                class="weather-icon"
                src="${iconUrl}"
                alt="${description}"
            />
            <div class="temperature">${temperature}°C</div>
            <p class="description">${description}</p>
        </div>
    `;

    // Display in weather display area
    this.weatherDisplay.innerHTML = weatherHTML;

    // Focus back on input for next search
    this.cityInput.focus();
};
// Create showLoading method
WeatherApp.prototype.showLoading = function () {
    const loadingHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <p class="loading-text">Loading weather data...</p>
        </div>
    `;

    // Display loading state
    this.weatherDisplay.innerHTML = loadingHTML;
};
// Create showError method
WeatherApp.prototype.showError = function (message) {
    const errorHTML = `
        <div class="error-message">
            <div class="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>${message}</p>
        </div>
    `;
    
    // Display error
    this.weatherDisplay.innerHTML = errorHTML;

    // Focus back on input so user can try again
    this.cityInput.focus();
};
// Create single instance of WeatherApp
const app = new WeatherApp('4eae5bd23e83eae087b33b9a276308b8gi');
// Create getForecast method (async)
WeatherApp.prototype.getForecast = async function (city) {
    // Build forecast API URL
    const url = `${this.forecastUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;
    
    try {
        // Fetch forecast data
        const response = await axios.get(url);
        
        // Return the data
        return response.data;
        
    } catch (error) {
        console.error('Error fetching forecast:', error);
        
        // Throw error to be handled by caller
        throw error;
    }
};
// Modify getWeather method
WeatherApp.prototype.getWeather = async function (city) {
    this.showLoading();
    this.searchBtn.disabled = true;
    this.searchBtn.textContent = 'Searching...';

    // Build current weather URL
    const currentWeatherUrl = `${this.apiUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;

    try {
        // Fetch current weather and forecast in parallel
        const [currentWeather, forecastData] = await Promise.all([
            axios.get(currentWeatherUrl),
            this.getForecast(city)
        ]);

        // Display current weather
        this.displayWeather(currentWeather.data);

        // Display forecast
        this.displayForecast(forecastData);

    } catch (error) {
        console.error('Error:', error);

        if (error.response && error.response.status === 404) {
            this.showError('City not found. Please check spelling.');
        } else {
            this.showError('Something went wrong. Please try again.');
        }

    } finally {
        this.searchBtn.disabled = false;
        this.searchBtn.textContent = 'Search';
    }
};
// Create processForecastData method
WeatherApp.prototype.processForecastData = function (data) {
    // Filter forecast list to get one entry per day at 12:00:00
    const dailyForecasts = data.list.filter(function (item) {
        // Each item has dt_txt like "2024-01-20 12:00:00"
        return item.dt_txt.includes('12:00:00');
    });

    // Take only first 5 days
    return dailyForecasts.slice(0, 5);
};
// Create displayForecast method
WeatherApp.prototype.displayForecast = function (data) {
    // Process the forecast data
    const dailyForecasts = this.processForecastData(data);

    // Create HTML for each forecast day
    const forecastHTML = dailyForecasts
        .map(function (day) {
            // Extract data
            const date = new Date(day.dt * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const temp = Math.round(day.main.temp);
            const description = day.weather[0].description;
            const icon = day.weather[0].icon;
            const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

            return `
                <div class="forecast-card">
                    <div class="forecast-day">${dayName}</div>
                    <img
                        class="forecast-icon"
                        src="${iconUrl}"
                        alt="${description}"
                    />
                    <div class="forecast-temp">${temp}°C</div>
                    <div class="forecast-desc">${description}</div>
                </div>
            `;
        })
        .join('');

    // Create forecast section HTML
    const forecastSection = `
        <div class="forecast-section">
            <h3 class="forecast-title">5-Day Forecast</h3>
            <div class="forecast-container">
                ${forecastHTML}
            </div>
        </div>
    `;

    // Append to weather display (do not replace current weather)
    this.weatherDisplay.innerHTML += forecastSection;
};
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