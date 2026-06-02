function getLocationWeather() {
  if (!navigator.geolocation) {
    loadWeather("Kathmandu");

    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;

      const lon = position.coords.longitude;

      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

      const response = await fetch(url);

      const data = await response.json();

      loadWeather(data.name);
    },

    () => {
      loadWeather("Kathmandu");
    },
  );
}

getLocationWeather();
