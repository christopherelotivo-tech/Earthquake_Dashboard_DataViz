# Final Testing & Validation Report

**Project Title:** Philippine Region Earthquake Activity Dashboard (2021–2025)  
**Subject:** ITD112 – Data Visualization Techniques  
**Date:** December 12, 2026  
**Overall Verdict:** **READY FOR FINAL SUBMISSION** (`20/20 PASS`, `0 FAIL`, `0 Console Errors`, `0 TypeScript Errors`, `0 Build Warnings`)

---

## 1. Project Overview

The Philippine Region Earthquake Activity Dashboard (2021–2025) is a frontend-only academic data visualization web application built with React 19, TypeScript 5.7, Tailwind CSS v4, Vite 8, Leaflet + React Leaflet, CARTO Positron, and Papa Parse. It visualizes 2,121 cleaned historical U.S. Geological Survey (USGS) earthquake records (Magnitude 4.5+, UTC 2021–2025) within the Philippine study region (`4°–22°N, 116°–127°E`) across four dynamic KPI cards and five coordinated visualizations:

1. Interactive Geographic Epicenter Map (Leaflet + React Leaflet Canvas + CARTO Positron)
2. Monthly Earthquake Occurrence Line Chart (60 UTC calendar months with Year-to-Month drill-down)
3. Earthquakes by Magnitude Group Bar Chart (zero-based truthful proportional bars)
4. Monthly Earthquake Activity Heatmap (5 × 12 UTC matrix with fixed 6-tier nonlinear teal scale)
5. Magnitude vs. Depth Scatter Plot (HiDPI HTML5 Canvas with downward-increasing depth)

---

## 2. Testing Objectives

- Verify 100% dataset fidelity and byte-level integrity of `public/data/Earthquake_Dataset_2021-2025.csv` (and built `dist/data/Earthquake_Dataset_2021-2025.csv`).
- Confirm all temporal filters, charts, and tooltips operate strictly in UTC regardless of browser timezone.
- Execute real browser interaction tests across all 20 functionality test cases (`TC-01` through `TC-20`), including live CARTO Positron tile loading, offline tile-blocking fallback, CSV HTTP 500 error recovery, Map ↔ Scatter event synchronization, cross-filtering, drill-down, keyboard accessibility, and responsive behavior across five viewport widths.
- Confirm zero TypeScript errors, clean Vite production builds, zero runtime console/page errors, and proper API key hygiene.

---

## 3. Testing Environment

| Dimension | Details |
| --- | --- |
| Operating System | Windows (PowerShell 5.1) |
| Runtime & Package Manager | Node.js `v22.19.0`, npm `10.9.3` |
| Framework & Tooling | React `19.0.0`, TypeScript `5.7.0`, Vite `8.4.2`, Tailwind CSS `4.0.0` |
| Mapping & Parsing | Leaflet `1.9.4`, React Leaflet `5.0.0`, Papa Parse `5.7.1` |
| Live Browser Testing Engine | Isolated headless Chromium (`C:\Program Files\Google\Chrome\Application\chrome.exe`) driven via `playwright-core` installed in an external scratch directory (personal Chrome profile untouched; `package.json` untouched) |
| Timezone Verification | Browser context set to `America/New_York` (UTC−5) during main E2E suite to confirm timezone-independent UTC processing |
| Target URL | `http://localhost:8443/` (Vite dev server) + production bundle (`dist/`) |

---

## 4. Dataset Integrity & UTC Accuracy Results

Validated via `verify_phase6_dataset.mjs` against `public/data/Earthquake_Dataset_2021-2025.csv` and `dist/data/Earthquake_Dataset_2021-2025.csv`:

| Validation Metric | Expected | Actual | Method | Status |
| --- | --- | --- | --- | --- |
| File Size (`public/data/` & `dist/data/`) | `526,223` bytes | `526,223` bytes | Programmatic testing | **PASS** |
| SHA-256 Checksum (`public` & `dist`) | `045FFC4E58447DAEE2588E4C077598A05E916CCB8B3D4A65A209671A1526DAD9` | Exact match (both files) | Programmatic testing | **PASS** |
| Total Records / Original Columns | `2,121` records · `17` columns | `2,121` records · `17` columns | Programmatic testing | **PASS** |
| Unique Earthquake IDs / Duplicate IDs | `2,121` unique · `0` duplicates | `2,121` unique · `0` duplicates | Programmatic testing | **PASS** |
| Missing Value Cells | `0` | `0` | Programmatic testing | **PASS** |
| Magnitude Range (Min / Max) | `4.5` / `7.6` | `4.5` / `7.6` | Programmatic testing | **PASS** |
| Average Depth | `~50.44 km` | `50.4405 km` (displayed `50.44 km`) | Programmatic testing | **PASS** |
| Out-of-Bounds Records (`4°–22°N, 116°–127°E`) | `0` | `0` (`2,062 PH`, `53 Taiwan`, `6 Indonesia`) | Programmatic testing | **PASS** |
| UTC Annual Counts (2021–2025) | `293 / 392 / 690 / 378 / 368` | `293 / 392 / 690 / 378 / 368` | Programmatic testing | **PASS** |
| Magnitude Breakdown | Light `1,690` · Mod `394` · Strong `32` · Major `5` | Light `1,690` · Mod `394` · Strong `32` · Major `5` | Programmatic testing | **PASS** |
| Depth Breakdown | Shallow `1,638` · Int `471` · Deep `12` | Shallow `1,638` · Int `471` · Deep `12` | Programmatic testing | **PASS** |
| UTC Calendar Months & Dec 2023 Peak | `60` months · Dec 2023 = `416` | `60` months · Dec 2023 = `416` | Programmatic testing | **PASS** |
| Original PHT Timestamps Preserved | All `2,121` records | `true` (`2,121 / 2,121`) | Programmatic testing | **PASS** |
| Browser Timezone Independence | Identical results in non-UTC TZ | Verified in `America/New_York` (`2,121`, `690`, `416`) | Actual browser interaction | **PASS** |

---

## 5. Visualization Validation Results

| Visualization | Key Checks Executed | Method | Status |
| --- | --- | --- | --- |
| **1. Geographic Epicenter Map** | Live CARTO Positron tiles (`30/30` HTTP `200`, `0` failed, API key never printed), `© OpenStreetMap contributors © CARTO` attribution, integer zoom 5 with zero tile seams, all `2,121` Canvas markers (incl. Taiwan/Indonesia/offshore), zoom/pan/reset, 8-field hover tooltip, Canvas marker click sync, offline archipelago fallback when CARTO route blocked. | Actual browser interaction + visual screenshot review | **PASS** |
| **2. Monthly Occurrence Line Chart** | 1:1 CSS-pixel responsive SVG (`853×210` at 1920px, `604×210` at 1366px), all `60` chronological UTC months, Dec 2023 spike (`416`), 12-month drill-down on 2023, `← All years (2021–2025)` return button, point hover tooltips with exact percentage denominator, zero-count month preservation. | Actual browser interaction + visual screenshot review | **PASS** |
| **3. Magnitude Group Bar Chart** | 1:1 CSS-pixel responsive SVG (`853×205` at 1920px, `604×205` at 1366px), exact counts (`1,690 / 394 / 32 / 5`), truthful proportional bar heights (`126.75 / 29.55 / 2.40 / 0.38 px`), strictly `0` positive-height bars on empty state, full-column hit targets, bar cross-filtering + comparison context preservation + toggle deselect. | Actual browser interaction + visual screenshot review | **PASS** |
| **4. Monthly Activity Heatmap** | All `60` UTC year-month cells (`2021–2025 × Jan–Dec`), exact integer counts matching line chart, fixed 6-tier nonlinear teal scale (`0`, `1–20`, `21–30`, `31–50`, `51–100`, `101+`), cell click cross-filtering & toggle deselect, zero hover layout shift after two-line footer fix. | Actual browser interaction + visual screenshot review | **PASS** |
| **5. Magnitude vs. Depth Scatter Plot** | HiDPI Canvas plotting all `2,121` individual events, downward depth (`0–800 km`, `Depth (km ↓)`), M `7.6` and `639.503 km` unclipped, smart left-side tooltip anchor for `M >= 6.2`, keyboard `Enter`/`Escape` inspection, bidirectional Map ↔ Scatter highlight sync, empty-state overlay. | Actual browser interaction + visual screenshot review | **PASS** |

---

## 6. Functionality Test Cases (TC-01 through TC-20)

| Test ID | Test Scenario | Expected Result | Actual Result | Verification Method | Status |
| --- | --- | --- | --- | --- | --- |
| **TC-01** | Load default dashboard | `2,121` records, M `7.6`, avg depth `50.44 km`, `2021–2025` | Title verified; Total `2,121`, Max `7.6`, Avg `50.44 km`, Coverage `2021–2025`; CARTO HTTP `200` tiles loaded; OSM & CARTO attribution visible; proportional bars `126.75 / 29.55 / 2.40 / 0.38 px` | Actual browser interaction (Chromium, `America/New_York` TZ) | **PASS** |
| **TC-02** | Select UTC Year 2023 | `690` records | Total `690`, Max `7.6`, Avg `52.37 km` | Actual browser interaction | **PASS** |
| **TC-03** | Select Major magnitude | `5` records | Total `5`, Max `7.6`, Avg `165.56 km` | Actual browser interaction | **PASS** |
| **TC-04** | Select Deep depth | `12` records | Total `12`, Max `7.1`, Avg `559.02 km` | Actual browser interaction | **PASS** |
| **TC-05** | Select 2023 + Moderate + Intermediate | `17` records | Total `17`, Max `5.7`, Avg `81.60 km` | Actual browser interaction | **PASS** |
| **TC-06** | Select December 2023 heatmap cell | `416` records | Click Dec 2023 cell → Total `416`, Year dropdown synced to `2023`; clicking cell again deselected → Total `2,121` | Actual browser interaction | **PASS** |
| **TC-07** | Select Strong magnitude bar | `32` records | Click Strong bar → Total `32`, Magnitude dropdown synced to `strong`, all 4 comparison bars preserved; second click deselected → Total `2,121` | Actual browser interaction | **PASS** |
| **TC-08** | Drill down to 2023 | `12` chronological UTC months | Year 2023 rendered `12` UTC month points + `← All years (2021–2025)` button; clicking Dec 2023 filtered to `416`; return button restored `60` months | Actual browser interaction | **PASS** |
| **TC-09** | Select 2022 + Deep | `0` records & proper empty state | Total `0`, Max `—`, Avg `—`, Coverage `2021–2025`; `0` positive-height bar rects; exact empty-state message rendered in banner & scatter overlay | Actual browser interaction | **PASS** |
| **TC-10** | Remove Intermediate from 2023 + Moderate + Intermediate | `143` records | Clicking `×` on Intermediate chip updated Total from `17` → `143` while preserving `2023 + Moderate` | Actual browser interaction | **PASS** |
| **TC-11** | Reset all filters | Restore `2,121` records & default view | Restored Total `2,121`, Max `7.6`, Avg `50.44 km`, all dropdowns `"all"`, active chips cleared, map bounds reset | Actual browser interaction | **PASS** |
| **TC-12** | Select earthquake on map | Corresponding scatter point highlighted | Clicked rendered vermilion Canvas marker (`267` pixels) for `us7000lff4` → Map `EventDetail` opened and Scatter Plot highlighted & synced `us7000lff4` | Actual browser interaction | **PASS** |
| **TC-13** | Select earthquake on scatter plot | Corresponding map marker highlighted | Selected `us7000lff4` (M `7.6`, `mww`) on Scatter Canvas → Map `EventDetail` & marker highlight synced; dataset stayed unfiltered (`2,121`); `Escape` dismissed both | Actual browser interaction | **PASS** |
| **TC-14** | Inspect chart & event tooltips | Accurate values, categories, UTC timestamps | Verified live Map 8-field hover tooltip (`us7000lff4`, `M 7.6 (mww)`, UTC, categories), Bar tooltip (`1,690 / 79.7%`), Line tooltip (`December 2023 / 416`), Heatmap readout (`December 2023 / 416 / 101+`) | Actual browser interaction | **PASS** |
| **TC-15** | Test map zoom, pan, and reset | Controls work correctly | Zoom in, Zoom out, drag pan (`translate3d(0px, 3px, 0px)` → `translate3d(-1px, 46px, 0px)`), and Reset map view all operated smoothly | Actual browser interaction | **PASS** |
| **TC-16** | Block external CARTO tile requests | Offline reference map appears without losing earthquake data | Aborted `basemaps.cartocdn.com` via Playwright route → offline amber notice visible, offline archipelago land rendered (`12,119` land px, `27,656` marker px), all `2,121` records intact | Actual browser interaction | **PASS** |
| **TC-17** | Simulate CSV-loading failure | Accessible error message & retry action | Simulated HTTP `500` on `/data/Earthquake_Dataset_2021-2025.csv` → accessible `[role="alert"]` rendered (`Unable to load earthquake dataset`); clicking `Retry loading` recovered all `2,121` records | Actual browser interaction | **PASS** |
| **TC-18** | Test keyboard navigation | Accessible controls & visible focus indicators | Verified sequential `Tab` order (`Year` → `Magnitude group` → `Depth group` → `Reset filters`) and Scatter Canvas `Enter`/`Escape` keyboard inspection | Actual browser interaction | **PASS** |
| **TC-19** | Test responsive layouts | No overlapping or unintentionally clipped components | Verified `0 px` horizontal overflow and `0` overlapping section cards across `1920×1080`, `1366×768`, `1280×720`, `768 px`, and `390 px` | Actual browser interaction | **PASS** |
| **TC-20** | Execute production build | Successful build with no TypeScript errors | `npx tsc --noEmit` exited `0` (`0` errors); `npm run build` succeeded in `1.12 s` (`0` warnings; `dist/data/Earthquake_Dataset_2021-2025.csv` SHA-256 matched) | Programmatic / CLI verification | **PASS** |

---

## 7. Responsive Layout Verification Summary

| Viewport | `scrollWidth / innerWidth` | Horizontal Overflow | Card Overlaps | Map Size (px) | Line & Bar SVG Sizes (px) | Map Legend Rows | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **1920 × 1080** | `1920 / 1920` | `0 px` | `0` | `905 × 443` | `853 × 210` · `853 × 205` | `1` | **PASS** |
| **1366 × 768** | `1366 / 1366` | `0 px` | `0` | `640 × 443` | `604 × 210` · `604 × 205` | `1` | **PASS** |
| **1280 × 720** | `1280 / 1280` | `0 px` | `0` | `596 × 443` | `562 × 210` · `562 × 205` | `1` | **PASS** |
| **768 px (Tablet)** | `768 / 768` | `0 px` | `0` | `692 × 388` | `694 × 210` · `694 × 205` | `1` | **PASS** |
| **390 px (Mobile)** | `390 / 390` | `0 px` | `0` | `322 × 318` | `324 × 210` · `324 × 205` | `3` (clean wrap) | **PASS** |

---

## 8. Security & Technical Validation

- **Console & Network Cleanliness:** `0` runtime console errors, `0` uncaught page errors, `0` failed non-simulated network requests during full browser test execution.
- **CARTO API Key Security:** `.env.local` is excluded from Git via `.env*` in `.gitignore` while `.env.example` (placeholder only) is explicitly allowed via `!.env.example`. Actual API key value is never printed in logs, source files, or reports. Because Vite statically embeds `VITE_*` variables into client bundles and tile query strings, **HTTP Referrer / Allowed Origin restrictions** and **Basemaps-only scope** should be enforced in the CARTO Workspace prior to public deployment.
- **Dependencies:** All packages in `package.json` are actively used (`0` unused dependencies; `playwright-core` was isolated outside the project workspace).

---

## 9. Issues Encountered & Corrective Actions

Real Chromium screenshot review and E2E interaction testing uncovered six concrete issues, all resolved and re-verified:

1. **Letterboxed SVG Plotting Areas (Line & Bar Charts):** Fixed narrow `viewBox` widths left ~`180 px` of blank side whitespace and shrank axis text. *Fix:* Replaced static `viewBox` with `ResizeObserver`-driven 1:1 CSS-pixel responsive SVGs (`MonthlyOccurrenceChart.tsx`, `MagnitudeGroupBarChart.tsx`) spanning full card width with truthful proportional bar heights.
2. **React 19 StrictMode Impure Ref Mutation (`EarthquakeDataContext.tsx`):** Mutating `implicitYearFromMonthRef` inside a `setFilters` updater broke double-invoked StrictMode toggle logic. *Fix:* Replaced ref with pure `FilterSelectionState` React state.
3. **Heatmap Hover Layout Shift (`MonthlyActivityHeatmap.tsx`):** `justify-between` combined with a wrapping hover readout shifted the heatmap grid vertically on hover/focus, interrupting cell clicks. *Fix:* Replaced with a fixed two-line footer and top-anchored flex column (`0 px` hover shift).
4. **Map Fractional-Zoom Tile Seam & Zoom-4 Framing (`EpicenterMap.tsx`):** `zoomSnap={0.25}` produced faint raster seams; initial `10 px` bounds padding with `zoomSnap={1}` dropped zoom from 5 to 4. *Fix:* Configured `zoomSnap={1}` + `padding: [4, 4]` + `lg:min-h-[445px]`, locking crisp integer zoom 5 with full archipelago framing and zero tile seams.
5. **Orphan Legend & Header Wrapping at `1366 × 768` (`App.tsx`, `DashboardPrimitives.tsx`, `MagnitudeDepthScatterPlot.tsx`):** Tightened map legend spacing to stay on a single row down to `768 px` and kept `Panel` headers non-wrapping so `USGS · UTC` stays flush right.
6. **ID Case & KPI Copy-Paste Spacing (`EpicenterMap.tsx`, `App.tsx`):** Removed CSS `uppercase` on `Earthquake_ID` in `EventDetail` so IDs consistently match canonical lowercase CSV IDs (`us7000lff4`), and inserted a space between KPI value and `km` unit (`50.44 km`).

---

## 10. Remaining Limitations

- Automated browser verification ran via isolated headless Chromium (Playwright) because Chrome remote debugging (`DevToolsActivePort`) was inactive in the user's personal Chrome profile; no personal Chrome settings were modified.
- A brief manual check on the actual classroom presentation projector/laptop is recommended before live presentation to confirm display scaling and network access to CARTO tiles on the venue Wi-Fi (the offline archipelago fallback remains active automatically if venue Wi-Fi blocks CARTO).

---

## 11. Overall Testing Conclusion

All **20/20** functionality test cases, **5/5** responsive viewport checks, live CARTO Positron tile loading (`30/30` HTTP `200`), offline tile fallback, CSV error recovery, dataset integrity checks (`2,121` records, identical SHA-256), TypeScript checks (`0` errors), and production builds (`1.12 s`, `0` warnings) **PASSED**.

**Final Verdict: READY FOR FINAL SUBMISSION**
