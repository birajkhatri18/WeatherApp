# What's new

## Branch: `feat/settings-and-forecast-details` (based on `main`)

### New features

- **Settings panel.** A new sliders button in the top bar opens a compact settings popover with persisted controls for:
  - Temperature: **°C / °F** (the single temperature control lives in Settings; the duplicate top-bar toggle was removed to keep the nav uncluttered).
  - Wind speed: **km/h / mph / m/s** (independent of temperature units).
  - Pressure: **hPa / inHg**.
  - Clock: **12-hour / 24-hour** — applies to the live city clock, hourly strip, day-detail hourly chips, day sunrise/sunset tiles, Sun & daylight card, and the Day/Night chip tooltip.
  - Theme: **Dark / Light / Auto** — Auto resolves to light during the selected city's local daylight and dark after sunset (using the city's local sunrise/sunset, falling back to Open-Meteo's `is_day`, then the system `prefers-color-scheme` until the forecast loads), and re-checks once a minute so it flips at sunrise/sunset on its own.
  - Settings are stored in the existing `weatherapp:v2` localStorage entry. Older saves are upgraded automatically: metric saves default to km/h + hPa, imperial saves to mph + inHg, with 12-hour clock and the previously saved theme. The pre-paint theme script understands `auto` so there is no theme flash.
- **Clickable 7-day forecast.** Each day card is now a button that expands an inline detail panel below the week:
  - Summary tiles for **rain chance + total precipitation**, **max wind + gusts** (in the chosen wind unit), and **sunrise / sunset** (in the chosen clock format).
  - A horizontally scrollable **hourly strip for that local date** (every hour, local time) with weather icon, temperature, rain chance, and wind speed; tooltips include the condition, time, and wind direction.
  - Clicking the selected day again, its close button, or another day toggles/switches the panel. ARIA `aria-expanded` / `aria-controls` are wired up.
- **Live mini-weather on saved-place chips.** The Saved places bar now shows each saved city's current temperature and condition icon next to its name, fetched in a single batched Open-Meteo request (`getCurrentWeatherBatch`, chunked at 20 places) and cached for 10 minutes. Chips show a small skeleton while loading, are unit-aware, and refresh together with the top-bar refresh button. Mini-weather only requests temperature, weather code, and day/night flag.

### Technical notes

- `src/lib/weather.ts`: added `WindUnit`, `PressureUnit`, `toWindSpeed`, `windSpeedUnit`, `windDecimals`, `toDisplayPressure`, `pressureUnitLabel`, `pressureDecimals`, `hoursForDate()`, daily max wind/gust fields on `DayPoint`, and an optional `timeFormat` argument to `sunState()`.
- `src/lib/format.ts`: `TimeFormat` plus optional 24-hour formatting in `formatHour()`, `formatClockFromWall()`, and `formatCityClock()`, and a new `formatMonthDay()`.
- `src/lib/theme.ts` + `src/hooks/useResolvedTheme.ts`: pure auto-theme resolution and the React hook (minute tick in auto mode, system-theme listener fallback).
- `src/features/SettingsPanel.tsx`: new accessible popover (Escape/outside-click close, `role="dialog"`, `aria-pressed` segmented controls) on a new solid `--popover-bg` surface so it stays readable over bright skies.
- No new runtime dependencies; no PWA/service worker; no existing features removed.

### Tests

- **59 tests pass** (up from 47) across 4 files. Added coverage for 24-hour clock formatting (`formatHour`, `formatClockFromWall`, `formatCityClock`), `formatMonthDay()`, wind/pressure conversions and labels, `hoursForDate()`, daily wind/gust extraction, `sunState()` 24-hour labels, and `resolveTheme()` (explicit themes, city-local daylight with UTC offsets, `is_day` fallback, no-data system fallback).

### Verification

- `npm run build` passes; `npm test` passes (59/59).
- Headless-Chrome checks at desktop 1440px and mobile 390px:
  - Settings popover opens/closes, fits within the mobile viewport (including narrow 320–380px widths) without cropping, and there is no horizontal overflow.
  - Switching to m/s, inHg, 24-hour, and Auto updates hero wind, detail tiles, clocks, and the theme live; London daytime Auto resolves to light, Honolulu at 5:36 AM resolves to dark.
  - Expanded day panel shows rain/wind/sun tiles and 24 hourly cells on desktop and mobile without overflow.
  - Saved London + Kathmandu chips show live temperatures (unit-aware; old imperial saves migrate to °F/mph/inHg) and condition icons.
  - Light and dark themes checked visually.

---

## Branch: `feat/day-night-badge` (based on `main`)

### New feature

- **Live Day / Night chip in the hero card.** Next to the live city clock ("8:38 PM · Monday, Dec 28") there is now a small pill with a Sun or Moon icon and **Day** or **Night**, coloured amber for day and indigo for night. It is computed from the city's local clock against that local day's sunrise and sunset, so it flips at the right minute without waiting for the next forecast refresh, and it updates every second with the clock (including across local midnight). If sunrise/sunset are missing or unusable (polar day/night), it falls back to Open-Meteo's `is_day` flag. Hovering the chip shows when the next sunset/sunrise happens.

### Bug fixes

- **"Sun & daylight" card followed yesterday's sunrise/sunset after midnight.** It always used `daily.sunrise[0]` / `daily.sunset[0]`. It now looks up the row matching the city's current local date, and the after-sunset countdown uses tomorrow's actual sunrise when Open-Meteo provides it, instead of assuming today's sunrise time repeats exactly.
- **"Today" values were stuck on the first forecast day.** Hero high/low/rain chance, the UV index's "today" max, and the Precipitation tile's "Today" total/chance now use the city's current local day instead of hardcoded index `0`, so they stay correct if the session passes local midnight before the next refresh.
- **A slow locate request could overwrite a city the user picked.** If geolocation or reverse-geocoding was still in flight and the user searched/selected another city (or started a newer locate), the old response could previously replace the newer choice. Requests are now sequenced; stale responses are ignored and picking a city cancels the pending locate spinner.

### Tests

- **47 tests pass** (up from 41). Added coverage for `localDayIndex()`, `isDaylight()`, `currentDayPeriod()` (sunrise/sunset takes precedence over `is_day`, local-midnight rollover with Nepal's +5:45 offset, missing-times fallback), and `sunState()` using the next day's sunrise for the after-sunset countdown.

### Verification

- `npm run build` passes; `npm test` passes (47/47).
- Headless-Chrome checks at desktop 1440px and mobile 390px, dark and light themes, no console errors or warnings:
  - London at 1:45 PM → **Day** chip, tooltip "Daytime in local time · sunset at 3:59 PM"; Sun card matches.
  - Kathmandu at 7:29 PM and Honolulu at 3:45 AM → **Night** chip with sunrise tooltip; Sun card matches.
  - Mobile layout wraps the chip cleanly under the clock; light-theme contrast checked.

---

## Branch: `polish-and-features` (based on `react-rebuild`)

A bug-fix and polish pass over the React rebuild, plus a handful of small features that fit the existing glass/bento design. No new runtime dependencies were added (Vitest is a dev dependency for tests).

---

## Bug fixes

- **Geolocation could hang the boot screen or the locate spinner forever.** Browser permission prompts can sit unanswered even when a native `timeout` is passed. `getBrowserPosition()` now races the request against its own timer and always settles with a clear message ("Location permission was denied.", "Finding your location timed out.", etc.). Both the silent boot check and the locate button use it.
- **Search could show and open cities from a previous query.** With `keepPreviousData`, the old result list stayed visible while the next query loaded, so clicking quickly could select the wrong city. Results are now only shown when they belong to the current debounced query and are not placeholder data; while loading, the dropdown shows skeletons instead.
- **Hourly chart jumped back to midnight after the forecast window** instead of staying on the last available hour. `currentHourIndex()` now clamps to the last hour (and safely handles an empty hourly array).
- **Hourly area fill stopped short of the right edge.** The gradient fill now spans the full scroll canvas instead of ending under the last column's centre.
- **Hourly scroll arrows were always active.** Previous/next buttons are now disabled at the ends and update on scroll and window resize; the strip is also keyboard-focusable as a labelled region.
- **Sky wind field stuck after touch input.** Touch/pen pointers never fire `pointerleave`, so clouds kept parting after a tap. The engine now releases the pointer on `pointerup`/`pointercancel` (and when the tab is hidden), for mouse and touch alike.
- **Hero card re-rendered every second.** The live city clock now lives in its own tiny `CityClock` component, so only the clock paragraph updates on each tick.
- **Light-theme glass was too transparent over bright/dark skies.** Glass and strong-glass backgrounds were made a little more opaque for better text contrast.
- **Detail-card grid and loading skeleton no longer match mismatched layouts.** Both now use a balanced 4-column grid on tablet/desktop, and the skeleton shows all 8 tiles.
- **Minor wording/duplication:** humidity no longer repeats the dew point now that dew point has its own tile; relative "updated" time is safe against clock skew.

---

## New features & polish

- **Share button** on the hero card: opens the native share sheet on touch devices and copies the city link on desktop (with a legacy copy fallback). The copied URL reflects the current `?city=`/`?country=` params.
- **Refresh button** in the top bar: manually refetches the forecast and invalidates air quality, with a spinner, disabled state and an error toast if the request fails.
- **Offline banner** via a new `useOnline()` hook: shows a glass notice when connectivity drops and clears itself on reconnect. The last loaded weather stays visible.
- **Dew point tile**: dedicated card with comfort label ("Dry and crisp", "Comfortable", "A little muggy", "Muggy") and °C/°F conversion.
- **Precipitation tile**: current precipitation rate, today's total and today's max chance of precipitation, with a meter. Converts between mm and inches when switching units (previously precipitation wasn't shown in detail cards).
- **Live "Updated X ago" caption** in the footer, refreshed every 30 seconds.
- **`/` keyboard shortcut** focuses the search box from anywhere outside a text field; a subtle `/` key hint appears in the input and `aria-keyshortcuts` is set.
- **Saved places bar** restyled into its own glass pill bar with a "Saved" label, accessible group role, and active/removal styling.
- **Accessibility touches**: `aria-current` on the active saved place, clearer labelled icon buttons for share/refresh, focusable hourly region, and `role="img"` sun arc (existing).

---

## Tests

- Added **Vitest** (`npm test`, `vitest run`) and a dev dependency — the only `package.json` addition beyond the new script.
- **41 unit tests** across 3 files:
  - `src/lib/__tests__/weather.test.ts` — WMO code mapping, scene/preset selection, unit conversions (temp, speed, distance, precipitation), dew point/humidity/pressure/visibility/cloud labels, wind compass directions, European AQI & UV bands, hour extraction with UTC offsets (including Nepal's +5:45), clamping, `nextHours()`, `currentExtras()`, and `sunState()` phases/countdowns.
  - `src/lib/__tests__/format.test.ts` — wall-clock parsing/formatting, city local time rollover, durations, relative time labels, clamping, flag emoji conversion.
  - `src/lib/__tests__/url.test.ts` — `?city=`/`?country=` parsing/writing, preserving unrelated params, omitting params for current-location places, and swallowing history failures.

---

## Docs & housekeeping

- `README.md` updated: new features, detail tiles, share/refresh/offline/shortcut notes, `npm test` script, `useOnline.ts` and `lib/__tests__/` in the project structure.
- `new.md` (this file) documents the branch changes.
- `package.json` / `package-lock.json` updated for Vitest and the `test` script.

---

## Verification

- `npm run build` (TypeScript + Vite) passes.
- `npm test` passes: 3 files, 41 tests.
- Headless-Chrome checks on the production preview (`?city=Honolulu&country=US`, `?city=Kathmandu&country=NP`) at desktop 1440px and mobile 390px, dark and light themes, with no console errors or warnings:
  - 8 detail tiles render with correct labels and converted values.
  - Hourly next/previous buttons scroll smoothly and disable correctly at each end.
  - `/` focuses the search combobox; typing "Pokhara" shows matching options.
  - Share copies the link and shows a success toast; favorite adds the saved bar and toast.
  - Refresh disables while fetching and finishes without an error state.
  - Offline event shows the banner; online event hides it.
- Unit/format/URL edge cases covered by the Vitest suite.
