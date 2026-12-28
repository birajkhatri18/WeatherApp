# What's new in this branch

Branch: `polish-and-features` (based on `react-rebuild`)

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
