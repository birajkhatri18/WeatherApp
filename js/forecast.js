const forecastContainer = document.getElementById("forecastContainer");

const hourlyForecast = document.getElementById("hourlyForecast");

// Load Forecast
async function loadForecast(city) {
  const data = await getForecast(city);

  showHourlyForecast(data);

  showDailyForecast(data);
}

// Daily Forecast
function showDailyForecast(data) {
  forecastContainer.innerHTML = "";

  const daily = data.list.filter((item) => item.dt_txt.includes("12:00:00"));

  daily.forEach((day) => {
    // Convert UTC -> searched city time
    const utcTime = new Date(day.dt * 1000);

    const cityTime = new Date(utcTime.getTime() + data.city.timezone * 1000);

    forecastContainer.innerHTML += `

<div class="col-md-2">

<div class="glass p-3 text-center h-100">

<h6>
${cityTime.toLocaleDateString("en-US", {
  weekday: "short",
})}
</h6>

<img
src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

<h5>${Math.round(day.main.temp)}°C</h5>

<p>${day.weather[0].main}</p>

</div>

</div>

`;
  });
}

// Hourly Forecast
function showHourlyForecast(data) {
  hourlyForecast.innerHTML = "";

  // First 8 items = 24 hours
  const hours = data.list.slice(0, 8);

  hours.forEach((hour) => {
    // Convert UTC -> searched city local time
    const utcTime = new Date(hour.dt * 1000);

    const cityTime = new Date(utcTime.getTime() + data.city.timezone * 1000);

    const formattedTime = cityTime.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
      timeZone: "UTC",
    });

    hourlyForecast.innerHTML += `

<div
class="glass p-3 text-center"
style="min-width:120px; border-radius:20px; flex-shrink:0;">

<h6>
${formattedTime}
</h6>

<img
src="https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png"
width="50">

<p>${Math.round(hour.main.temp)}°C</p>

</div>

`;
  });
}
