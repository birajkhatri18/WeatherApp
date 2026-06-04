// function getLocationWeather() {
//   if (!navigator.geolocation) {
//     loadWeather("Kathmandu");

//     return;
//   }

//   navigator.geolocation.getCurrentPosition(
//     async (position) => {
//       const lat = position.coords.latitude;

//       const lon = position.coords.longitude;

//       const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

//       const response = await fetch(url);

//       const data = await response.json();

//       loadWeather(data.name);
//     },

//     () => {
//       loadWeather("Kathmandu");
//     },
//   );
// }

//testing

// getLocationWeather();
// ============================
// GET CURRENT DEVICE LOCATION
// ============================

async function getLocationWeather() {
  // Browser support check
  if (!navigator.geolocation) {
    alert("Geolocation is not supported on this device.");

    loadWeather("Kathmandu");

    return;
  }

  navigator.geolocation.getCurrentPosition(
    // SUCCESS
    async (position) => {
      try {
        const lat = position.coords.latitude;

        const lon = position.coords.longitude;

        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        const data = await response.json();

        loadWeather(data.name);
      } catch (error) {
        console.log(error);

        alert("Unable to fetch weather data.");

        loadWeather("Kathmandu");
      }
    },

    // ERROR
    (error) => {
      console.log(error);

      // Permission denied
      if (error.code === error.PERMISSION_DENIED) {
        alert("Please turn ON location permission to get current weather.");
      }

      // Location unavailable
      else if (error.code === error.POSITION_UNAVAILABLE) {
        alert("Location service is OFF. Please turn ON device location.");
      }

      // Timeout
      else if (error.code === error.TIMEOUT) {
        alert("Location request timed out. Try again.");
      }

      // Other errors
      else {
        alert("Unable to access your location.");
      }

      // Default city fallback
      loadWeather("Kathmandu");
    },

    // Options
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    },
  );
}

// Run app
window.addEventListener("load", () => {
  getLocationWeather();
});
