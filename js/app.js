const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");
const loader = document.getElementById("loader");
const clearInputBtn = document.getElementById("clearInputBtn");
let cityClock;

async function loadWeather(city) {
  try {
    loader.classList.remove("d-none");

    const data = await getWeather(city);
    document.getElementById("errorBox").classList.add("d-none");
    setBackground(data.weather[0].main, data.timezone);

    cityName.innerText = `${data.name}, ${data.sys.country}`;

    temp.innerText = `${Math.round(data.main.temp)}°C`;

    condition.innerText = data.weather[0].main;

    //humidity.innerText = `${data.main.humidity}%`;

    const humidityValue = data.main.humidity;
    humidity.innerText = `${humidityValue}%`;
    document.getElementById("humidityCircle").style.background =
      `conic-gradient(
     #38bdf8
     ${humidityValue * 3.6}deg,
   rgba(255,255,255,.15)
     0deg
     )`;

    wind.innerText = `${data.wind.speed} m/s`;
    document.getElementById("pressure").innerText = `${data.main.pressure} hPa`;
    document.getElementById("visibility").innerText =
      `${(data.visibility / 1000).toFixed(1)} km`;

    const windValue = Math.round(data.wind.speed);

    wind.innerText = `${windValue} m/s`;

    const windPercent = Math.min(windValue * 5, 100);

    document.getElementById("windCircle").style.background = `conic-gradient(
   #10b981
     ${windPercent * 3.6}deg,
  rgba(255,255,255,.15)
    0deg
    )`;

    //local time

    function startCityClock(timezoneOffset) {
      clearInterval(cityClock);

      function updateClock() {
        const now = new Date();

        const utc = now.getTime() + now.getTimezoneOffset() * 60000;

        const cityTime = new Date(utc + timezoneOffset * 1000);

        document.getElementById("localTime").innerText =
          cityTime.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          });
      }

      updateClock();

      cityClock = setInterval(updateClock, 1000);
    }
    startCityClock(data.timezone);

    //sunset and rise
    function formatSunTime(timestamp, timezoneOffset) {
      const utcTime = new Date(timestamp * 1000);

      const cityTime = new Date(utcTime.getTime() + timezoneOffset * 1000);

      return cityTime.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      });
    }

    document.getElementById("sunrise").innerText = formatSunTime(
      data.sys.sunrise,
      data.timezone,
    );

    document.getElementById("sunset").innerText = formatSunTime(
      data.sys.sunset,
      data.timezone,
    );
    //aqi
    loadAQI(data.coord.lat, data.coord.lon);

    // loading skeleton
    document.getElementById("skeleton").classList.remove("d-none");

    document.getElementById("skeleton").classList.add("d-none");

    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    saveRecentSearch(city);
  } catch (error) {
    const errorBox = document.getElementById("errorBox");

    errorBox.innerHTML = `

<h4>
<i class="bi bi-exclamation-triangle-fill"></i>
City Not Found
</h4>

<p>
Please check the spelling and try again.
</p>

`;

    errorBox.classList.remove("d-none");
  } finally {
    loader.classList.add("d-none");
  }
  loadForecast(city);
}

searchBtn.addEventListener("click", () => {
  loadWeather(cityInput.value);
});

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    loadWeather(cityInput.value);
  }
});

loadWeather("Kathmandu");

// ADD favorite city

function addFavorite(city) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  if (!favorites.includes(city)) {
    favorites.push(city);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    renderFavorites();
  }
}
document.getElementById("favoriteBtn").addEventListener("click", () => {
  const city = cityName.innerText.split(",")[0];
  if (city) {
    addFavorite(city);
  }
});
function removeFavorite(city) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  favorites = favorites.filter((item) => item !== city);

  localStorage.setItem("favorites", JSON.stringify(favorites));

  renderFavorites();
}
function selectFavoriteCity(city) {
  // Show selected city in input
  cityInput.value = city;

  // Show clear button
  clearInputBtn.style.opacity = "1";
  clearInputBtn.style.visibility = "visible";

  // Load weather
  loadWeather(city);

  // Smooth scroll to top
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function renderFavorites() {
  const container = document.getElementById("favoriteCities");

  container.innerHTML = "";

  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  favorites.forEach((city) => {
    container.innerHTML += `

      <div class="city-chip">
       <button
       class="btn theme-btn"
       onclick="selectFavoriteCity('${city}')">

       ${city}

      </button>

        <span
        class="remove-btn"
        onclick="removeFavorite('${city}')">

          <i class="bi bi-x"></i>

        </span>

      </div>

    `;
  });
}
renderFavorites();

//  Aqi(air quality index) call
async function loadAQI(lat, lon) {
  const data = await getAQI(lat, lon);

  const aqi = data.list[0].main.aqi;

  const value = document.getElementById("aqiValue");

  const status = document.getElementById("aqiStatus");

  const levels = {
    1: "Good",
    2: "Fair",
    3: "Moderate",
    4: "Poor",
    5: "Very Poor",
  };

  value.innerText = aqi;
  status.innerText = levels[aqi];
}

function setBackground(weatherCondition, timezoneOffset) {
  document.body.classList.remove("sunny", "cloudy", "rainy", "snow", "night");

  // Get current UTC time
  const now = new Date();

  const utc = now.getTime() + now.getTimezoneOffset() * 60000;

  // Convert to city local time
  const cityTime = new Date(utc + timezoneOffset * 1000);

  // Get city hour
  const hour = cityTime.getHours();

  // NIGHT TIME
  // 6 PM to 5 AM
  if (hour >= 18 || hour < 5) {
    document.body.classList.add("night");
    return;
  }

  // DAY WEATHER BACKGROUNDS
  const condition = weatherCondition.toLowerCase();

  if (condition.includes("clear")) {
    document.body.classList.add("sunny");
  } else if (condition.includes("cloud")) {
    document.body.classList.add("cloudy");
  } else if (condition.includes("rain")) {
    document.body.classList.add("rainy");
  } else if (condition.includes("snow")) {
    document.body.classList.add("snow");
  } else {
    document.body.classList.add("sunny");
  }
}

//clear search city name
clearInputBtn.addEventListener("click", () => {
  cityInput.value = "";

  cityInput.focus();

  clearInputBtn.style.opacity = "0";

  clearInputBtn.style.visibility = "hidden";
});
// shows only when user inputs
cityInput.addEventListener("input", () => {
  // Show/Hide clear button
  if (cityInput.value.trim()) {
    clearInputBtn.style.opacity = "1";

    clearInputBtn.style.visibility = "visible";
  } else {
    clearInputBtn.style.opacity = "0";

    clearInputBtn.style.visibility = "hidden";
  }
  // Hide error while typing
  const errorBox = document.getElementById("errorBox");

  if (!errorBox.classList.contains("d-none")) {
    errorBox.classList.add("error-hide");

    setTimeout(() => {
      errorBox.classList.add("d-none");

      errorBox.classList.remove("error-hide");
    }, 300);
  }
});

//search dropdrown
// Save Recent Search
function saveRecentSearch(city) {
  let searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

  searches = searches.filter(
    (item) => item.toLowerCase() !== city.toLowerCase(),
  );

  searches.unshift(city);

  searches = searches.slice(0, 5);

  localStorage.setItem("recentSearches", JSON.stringify(searches));
}
// Select City From Dropdown
function selectRecentCity(city) {
  cityInput.value = city;

  clearInputBtn.style.opacity = "1";
  clearInputBtn.style.visibility = "visible";

  loadWeather(city);

  document.getElementById("searchDropdown").style.display = "none";
}
function renderSearchDropdown() {
  const dropdown = document.getElementById("searchDropdown");

  const keyword = cityInput.value.toLowerCase();

  let searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

  searches = searches.filter((city) => city.toLowerCase().includes(keyword));

  if (searches.length === 0) {
    dropdown.style.display = "none";

    return;
  }

  dropdown.innerHTML = "";

  searches.forEach((city) => {
    dropdown.innerHTML += `

        <div class="search-item">

            <span
            class="search-city"
            onclick="selectRecentCity('${city}')">

                ${city}

            </span>

            <button
            class="search-delete"
            onclick="event.stopPropagation(); removeRecentSearch('${city}')">

                <i class="bi bi-x"></i>

            </button>

        </div>

        `;
  });

  dropdown.style.display = "block";
}
//select city
function removeRecentSearch(city) {
  let searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

  searches = searches.filter((item) => item !== city);

  localStorage.setItem("recentSearches", JSON.stringify(searches));

  renderSearchDropdown();
}
//show in input
cityInput.addEventListener("focus", renderSearchDropdown);

cityInput.addEventListener("input", renderSearchDropdown);
//hide when clicking
document.addEventListener("click", (e) => {
  const dropdown = document.getElementById("searchDropdown");

  if (!e.target.closest(".search-wrapper")) {
    dropdown.style.display = "none";
  }
});

// Hide error box on click
document.addEventListener("click", (e) => {
  const errorBox = document.getElementById("errorBox");

  if (!errorBox.classList.contains("d-none")) {
    if (!e.target.closest("#errorBox")) {
      errorBox.classList.add("error-hide");

      setTimeout(() => {
        errorBox.classList.add("d-none");

        errorBox.classList.remove("error-hide");
      }, 300);
    }
  }
});
