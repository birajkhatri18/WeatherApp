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

  // Check browser support
  if (!navigator.geolocation) {

    alert("Geolocation is not supported by this browser.");

    loadWeather("Kathmandu");

    return;
  }

  // Optional loading text
  cityName.innerText = "Getting your location...";

  // Ask user for permission
  navigator.geolocation.getCurrentPosition(

    // SUCCESS
    async (position) => {

      try {

        const lat = position.coords.latitude;

        const lon = position.coords.longitude;

        // OpenWeather API URL
        const url =
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        const data = await response.json();

        console.log(data);

        // Load weather using city name
        loadWeather(data.name);

      }

      catch (error) {

        console.log(error);

        loadWeather("Kathmandu");
      }
    },

    // ERROR / PERMISSION DENIED
    (error) => {

      console.log(error);

      if (error.code === 1) {

        alert("Location permission denied.");
      }

      else {

        alert("Unable to get location.");
      }

      // Fallback city
      loadWeather("Kathmandu");
    },

    // OPTIONS
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    }
  );
}

// Run Automatically
getLocationWeather();
