# Weather

A modern weather dashboard with a living, interactive sky. Built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **TanStack Query**, **Zustand**, and **Motion** — powered by free, keyless weather data from Open-Meteo.

Search any city for current conditions, a true 24-hour forecast, a 7-day outlook, air quality, sunrise/sunset, and more. The whole interface sits on a Canvas 2D sky that reacts to the weather and to your pointer.

---

## Features

### Interactive Canvas 2D sky

- Layered parallax clouds that drift and part around the cursor
- Click or tap the sky to puff a cloud
- Weather presets that cross-fade with the forecast: clear, partly cloudy, overcast, fog, rain, snow, and thunderstorm (day and night variants)
- Sun, moon, twinkling stars, shooting stars, fog banks, rain streaks, swaying snowflakes, and double-pulse lightning
- Performance guards: capped device pixel ratio, reduced particle counts on low-core devices, animation paused while the tab is hidden
- Respects `prefers-reduced-motion` with a single static, fully painted sky frame

### Weather dashboard

- **Current conditions** — large animated temperature, condition label, feels-like, today's high/low, animated SVG weather icon, and a live local clock with a **Day / Night** chip derived from the city's local time and sunrise/sunset
- **Sun & daylight** — SVG sun-path arc with sunrise/sunset times, progress, and a countdown to the next event
- **Air quality** — European AQI ring gauge, band label, advice, and PM2.5 / PM10 / NO₂ / O₃ readings
- **Hourly forecast** — 24 hours starting now, with weather icons, temperatures plotted on a smooth curve, and precipitation probability
- **7-day forecast** — weekday cards with icons, conditions, a week-relative high/low range bar, and rain chance; click any day to expand rain total/chance, max wind and gusts, sunrise/sunset, and an hourly breakdown for that local date
- **Detail tiles** — humidity, dew point, wind speed with direction and gusts, pressure, visibility, UV index, cloud cover, and precipitation (current rate + today's total and chance), each with a comfort label and meter where useful
- **Settings panel** — persisted preferences for temperature (°C/°F), wind speed (km/h, mph, m/s), pressure (hPa/inHg), 12/24-hour clock, and theme (Dark, Light, or Auto: light during the selected city's local daylight, dark after sunset)
- **Instant unit switching** — temperature, wind, pressure, and clock format convert client-side with no network request
- **Dark / light / auto theme** — persisted and applied before first paint to avoid flashing
- **Condition-aware accents** — the highlight color shifts with the current weather scene
- **Saved places & recents** — star any city, see a saved-places bar at the top with live temperature and condition mini-weather on each chip, switch between saved cities with one click, and revisit recent searches
- **Smart search** — debounced autocomplete with flags, region names, keyboard navigation, Enter-to-open, and a `/` shortcut to focus the search box
- **Geolocation** — a locate button (and a silent first-visit attempt) with friendly, toast-based errors and a timeout guard so prompts can never hang the app
- **Share & refresh** — share a city's link (native share sheet on touch devices, copy-link elsewhere) and refresh weather + air quality on demand
- **Offline aware** — an offline banner appears when connectivity drops, and the last loaded weather stays on screen
- **Shareable links** — the address bar always reflects the city on screen
- **Polished states** — bento-shaped loading skeletons, an error panel with retry, a live "updated X ago" caption, and glass toast notifications

---

## Shareable city links

Open the app with a `?city=` query parameter to jump straight to a city:

```text
https://your-deployment.example/?city=Kathmandu&country=NP
https://your-deployment.example/?city=London
```

- `city` is the city name; optional `country` is an ISO 3166-1 alpha-2 code that disambiguates places with the same name.
- Switching cities updates the URL in place with `history.replaceState` (no extra history entries), so copying the address always shares what you are looking at.
- On load, the city is resolved in this order:
  1. The `?city=` parameter (if it can't be found, a toast explains and the next source is used)
  2. The last visited city (saved locally)
  3. Browser geolocation (silent, short timeout)
  4. Kathmandu as the default
- When the active city came from "use my current location", the `city`/`country` parameters are omitted so the link stays generic.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4, custom glassmorphism tokens and keyframes in `src/index.css` |
| Data fetching | TanStack Query v5 |
| Client state | Zustand (persisted to `localStorage` under `weatherapp:v2`) |
| Animation | Motion (React) + CSS animations for SVG weather icons |
| Icons | Lucide React |
| Sky rendering | Hand-written Canvas 2D engine (no canvas libraries) |
| Fonts | Outfit (display) and Inter (text) via Google Fonts |

### Data sources

No API keys or environment variables are needed.

- **Forecast** — [Open-Meteo](https://open-meteo.com/) forecast API (current, hourly, daily)
- **Air quality** — Open-Meteo air quality API (European AQI and pollutants)
- **City search** — Open-Meteo geocoding API
- **Reverse geocoding** (for "My location") — [BigDataCloud](https://www.bigdatacloud.net/) client-side reverse geocode API

Air quality uses the European AQI scale: Good (≤20), Fair (≤40), Moderate (≤60), Poor (≤80), Very poor (≤100), Extremely poor (>100).

---

## Getting started

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev        # start the Vite dev server
npm run build      # type-check and create a production build in dist/
npm run preview    # serve the production build locally
npm run typecheck  # TypeScript only
npm test           # run the unit tests (Vitest)
```

---

## Project structure

```text
WeatherApp/
├── index.html                 # Vite entry, fonts, pre-paint theme script
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx               # React root, QueryClient, MotionConfig
│   ├── App.tsx                # boot resolver, sky/accent wiring, dashboard layout
│   ├── index.css              # theme tokens, glass surfaces, keyframes
│   ├── lib/
│   │   ├── api.ts             # Open-Meteo + reverse geocoding requests
│   │   ├── types.ts           # Place / forecast / air quality types
│   │   ├── weather.ts         # WMO code mapping, units, bands, sun state
│   │   ├── format.ts          # clocks, dates, flags, wall-time helpers
│   │   ├── theme.ts           # dark/light/auto theme resolution
│   │   ├── url.ts             # ?city= read / resolve / write
│   │   ├── geolocate.ts       # browser geolocation helpers with timeout guard
│   │   ├── motion.ts          # shared Motion variants
│   │   └── __tests__/         # Vitest unit tests for weather/format/theme/url helpers
│   ├── store/
│   │   └── useAppStore.ts     # persisted units, clock, theme, place, favorites, recents
│   ├── hooks/
│   │   ├── useWeather.ts      # forecast, air quality, saved-place mini weather, debounced city search
│   │   ├── useResolvedTheme.ts # live resolved theme (handles auto daylight)
│   │   ├── useNow.ts          # ticking clock hook
│   │   ├── useOnline.ts       # online/offline listener
│   │   └── ...
│   ├── sky/
│   │   ├── presets.ts         # sky palettes and per-scene settings
│   │   ├── sprites.ts         # pre-rendered cloud, moon, and fog sprites
│   │   ├── engine.ts          # Canvas 2D simulation + renderer
│   │   └── SkyScene.tsx       # React wrapper for the engine
│   ├── components/            # GlassCard, AnimatedNumber, WeatherIcon, Toast, Skeletons…
│   └── features/              # TopBar, SearchBox, SettingsPanel, HeroCard, HourlyStrip, DailyStrip…
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Notes

- Hourly and daily times come back from Open-Meteo as local wall-clock strings for the selected city; the app formats them with `timeZone: "UTC"` on shifted dates so labels always match the city's local clock rather than the visitor's.
- Forecast and air quality queries are cached for 10 and 15 minutes respectively and refetch in the background; unit switching never triggers a network request.
- Saved-place mini-weather is fetched in one batched Open-Meteo request (chunked at 20 places) and cached for 10 minutes.
- In **Auto** theme, "day" and "night" follow the selected city's local sunrise and sunset (not the visitor's clock); the app falls back to the system color scheme until the forecast loads.
- Reduced-motion users get static SVG weather icons, no card tilt, instant numbers, and a single static sky frame.
- No PWA / service worker is included by design.

---

## Credits

Weather, air quality, and geocoding data by [Open-Meteo](https://open-meteo.com/). Reverse geocoding by [BigDataCloud](https://www.bigdatacloud.net/).
