const forecastContainer = document.getElementById("forecastContainer");

const hourlyForecast = document.getElementById("hourlyForecast");

async function loadForecast(city) {
  const data = await getForecast(city);

  showHourlyForecast(data);

  showDailyForecast(data);
}

//Daily forecast

function showDailyForecast(data) {
  forecastContainer.innerHTML = "";

  const daily = data.list.filter((item) => item.dt_txt.includes("12:00:00"));

  daily.forEach((day) => {
    const date = new Date(day.dt_txt);

    forecastContainer.innerHTML += `

<div class="col-md-2">

<div class="glass p-3 text-center h-100">

<h6>
${date.toLocaleDateString("en-US", { weekday: "short" })}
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

//Hourly forecast

function showHourlyForecast(data) {
  hourlyForecast.innerHTML = "";

  const hours = data.list.slice(0, 8);

  hours.forEach((hour) => {
    const date = new Date(hour.dt_txt);

    hourlyForecast.innerHTML += `

<div
class="glass p-3 text-center"
style="min-width:120px;">

<h6>
${date.getHours()}:00
</h6>

<img
src="https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png"
width="50">

<p>${Math.round(hour.main.temp)}°C</p>

</div>

`;
  });
}
