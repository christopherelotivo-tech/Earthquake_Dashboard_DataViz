# Philippine Region Earthquake Activity Dashboard (2021–2025)

An interactive, frontend-only historical seismic data visualization dashboard developed for **ITD112 – Data Visualization Techniques**. The application visualizes **2,121** verified U.S. Geological Survey (USGS) earthquake records (Magnitude 4.5+, UTC 2021–2025) within the Philippine study region (`4°–22°N, 116°–127°E`).

![Philippine Region Earthquake Activity Dashboard — Desktop 1920x1080](docs/screenshots/dashboard-desktop-1920x1080.png)

---

## Project Overview

The **Philippine Region Earthquake Activity Dashboard (2021–2025)** provides students, educators, and researchers with an interactive visual exploration environment for historical seismic activity across and around the Philippine archipelago. Built with React, TypeScript, Tailwind CSS, Leaflet, and HTML5 Canvas, the dashboard prioritizes truthful visual encoding, strict UTC temporal consistency, responsive usability, and smooth interactive exploration without external backend dependencies.

---

## Project Objectives

The dashboard enables users to examine historical seismic patterns across five complementary analytical dimensions:

- **Earthquake Frequency:** Track overall event totals and monthly seismic surges across 60 continuous UTC calendar months (2021–2025).
- **Magnitude Distribution:** Compare earthquake counts across canonical magnitude groups (`Light 4.5–4.9`, `Moderate 5.0–5.9`, `Strong 6.0–6.9`, `Major 7.0+`) on a truthful zero-based scale.
- **Geographic Epicenters:** Explore actual epicenter coordinates across Luzon, Visayas, Mindanao, offshore trenches, and neighboring-country boundary events on an interactive CARTO Positron map.
- **Temporal Patterns:** Identify recurring monthly activity levels and notable spikes (such as the December 2023 surge of 416 UTC events) using both a drill-down line chart and a nonlinear sequential heatmap.
- **Earthquake Focal Depth:** Inspect individual earthquake magnitudes alongside downward-increasing focal depths (0 to 639.5 km) without implying causation.

---

## Dataset Information

- **Source:** United States Geological Survey (USGS) Earthquake Catalog (`public/data/Earthquake_Dataset_2021-2025.csv`)
- **Study Period:** `2021–2025` (60 UTC calendar months)
- **Minimum Magnitude:** `4.5` (range `4.5` to `7.6`)
- **Total Records:** `2,121` unique earthquake events (`0` duplicates, `0` missing values)
- **Original Columns:** `17` preserved source columns
- **Time Standard:** Coordinated Universal Time (`UTC`) derived strictly from `Date_Time_UTC` (original `Date_Time_PHT` timestamps preserved)
- **Geographic Boundaries:** `4°–22° North` latitude and `116°–127° East` longitude
- **Regional Scope:** Includes offshore earthquakes and neighboring-country events within the study bounding box (`Philippines / Philippine Islands region`: 2,062 · `Taiwan`: 53 · `Indonesia`: 6)
- **Dataset Integrity (SHA-256):** `045FFC4E58447DAEE2588E4C077598A05E916CCB8B3D4A65A209671A1526DAD9`

For the full 17-column data dictionary and verified statistical breakdowns, see [`docs/DATASET_INFORMATION.md`](docs/DATASET_INFORMATION.md).

---

## Tools and Technologies

| Category | Technology | Role in Project |
| --- | --- | --- |
| Design & Authoring | **Figma Make** | Initial dashboard visual layout, hierarchy, and color identity |
| AI Development | **Google Antigravity** | Iterative engineering, dataset integration, verification, and documentation |
| Frontend Framework | **React 19** & **TypeScript 5.7** | Component architecture, centralized context state, strict typing |
| Styling & Build | **Tailwind CSS v4** & **Vite 8** | Responsive layout styling, fast HMR, optimized static bundling |
| Interactive Mapping | **Leaflet 1.9**, **React Leaflet 5**, **CARTO Positron** | Interactive geographic map, Canvas epicenter rendering, clean light basemap |
| Data Parsing | **Papa Parse 5.7** | Standards-compliant CSV parsing with strict row validation |
| Graphics & Layout | **HTML5 Canvas**, **SVG**, **CSS Grid** | 2,121-point Canvas map & scatter plot, 1:1 responsive SVG charts, 5×12 heatmap matrix |

---

## Dashboard Features

- **Four Dynamic KPI Summary Cards:** Displays *Total Recorded Earthquakes* (`2,121`), *Maximum Magnitude* (`7.6`), *Average Depth* (`50.44 km`), and fixed *Data Coverage* (`2021–2025`), updating dynamically with active filters and formatting cleanly as `—` on empty selections.
- **Five Coordinated Visualizations:**
  1. *Earthquake Epicenter Map:* Leaflet + React Leaflet Canvas map plotting all 2,121 coordinates with magnitude-scaled markers, zoom/pan/reset controls, 8-field tooltips, click details, OSM/CARTO attribution, and an automatic offline archipelago fallback.
  2. *Monthly Earthquake Occurrence Line Chart:* Full-width 1:1 responsive SVG spanning all 60 chronological UTC months with Year-to-Month drill-down and a `← All years (2021–2025)` return button.
  3. *Earthquakes by Magnitude Group Bar Chart:* Zero-based proportional bars with canonical colorblind-safe palette (`#0F766E`, `#0072B2`, `#E69F00`, `#D55E00`), zero-height empty bars, and full-column click targets.
  4. *Monthly Earthquake Activity Heatmap:* 5 × 12 UTC matrix using a fixed 6-tier nonlinear sequential teal scale (`0`, `1–20`, `21–30`, `31–50`, `51–100`, `101+`) resolving skew from the December 2023 surge (416 events).
  5. *Magnitude vs. Depth Scatter Plot:* HiDPI HTML5 Canvas plotting all 2,121 individual events with downward-increasing depth (`0–800 km`), smart left/right tooltip anchoring, and single-tab-stop keyboard cycling.
- **Global AND Filters & Cross-Filtering:** Simultaneous filtering by UTC Year, Magnitude Group, and Depth Group synchronized with bar clicks, line point clicks, and heatmap cell clicks while preserving sibling comparison context and exact tooltip denominators.
- **Synchronized Event Inspection:** Clicking an earthquake on the map or scatter plot highlights and opens details for that event in both views without restricting active dashboard filters.
- **Active Filter Chips & Reset:** Compact removable chips (`[2023 ×]`, `[Dec 2023 (UTC) ×]`, `[Strong ×]`, `[Shallow ×]`), live matching-record counter, and one-click `Reset filters` restoring all 2,121 records, default views, and map extent.
- **Responsive & Accessible Design:** Verified with zero horizontal page overflow across `1920 × 1080`, `1366 × 768`, `1280 × 720`, `768 px` tablet, and `390 px` mobile viewports, with keyboard navigation and ARIA live regions.

For step-by-step usage instructions, see [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md).

---

## Installation and Setup

### Prerequisites
- **Node.js** `v20+` (verified on `v22.19.0`) and **npm** `v10+` — download from [nodejs.org](https://nodejs.org/).
- A **CARTO Basemaps API key** (required under CARTO's September 2026 basemap terms for live CARTO Positron tiles; if omitted, the dashboard gracefully renders its offline geographic reference map).

### Local Setup Steps

1. **Install Node.js** and verify installation:
   ```bash
   node -v
   npm -v
   ```
2. **Open the project directory:**
   ```bash
   cd Earthquake_Dashboard_DataViz
   ```
3. **Install dependencies:**
   ```bash
   npm ci
   ```
   *(Or run `npm install` if installing without an existing lockfile.)*
4. **Create `.env.local` from `.env.example`:**
   ```bash
   # Windows PowerShell
   Copy-Item .env.example .env.local

   # macOS / Linux
   cp .env.example .env.local
   ```
5. **Configure `VITE_CARTO_API_KEY`** inside `.env.local`:
   ```dotenv
   VITE_CARTO_API_KEY=your_actual_carto_api_key
   ```
   > **Security Note:** `.env.local` is excluded from Git via `.gitignore` and must never be committed or included in public submissions. Because this is a frontend-only Vite app, `VITE_*` variables are embedded into client-side JavaScript and visible in browser network requests. Restrict your CARTO API key to **Basemaps only** and configure **HTTP Referrer / Allowed Origin restrictions** in your CARTO Workspace.
6. **Start the local development server:**
   ```bash
   npm run dev
   ```
7. **Open the local URL** displayed in the terminal (default: `http://localhost:8443/`).

---

## Production Build

Build the optimized static production bundle into `dist/`:

```bash
npm run build
```

Preview the compiled production build locally:

```bash
npm run preview
```

Type-check the codebase without emitting files:

```bash
npx tsc --noEmit
```

---

## Deployment Readiness (Optional Static Hosting)

The application is a pure static frontend bundle compatible with **Vercel** or **Netlify** (no server or database required):

| Setting | Value |
| --- | --- |
| Framework Preset | `Vite` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Required Environment Variable | `VITE_CARTO_API_KEY` (set in hosting dashboard; never committed to Git) |

### Recommended Pre-Deployment & Post-Deployment Checklist
1. In your CARTO Workspace, restrict `VITE_CARTO_API_KEY` to **Basemaps-only** access and allowlist your exact production domain (`https://<your-domain>/*`).
2. Add `VITE_CARTO_API_KEY` in Vercel (**Project Settings → Environment Variables**) or Netlify (**Site Configuration → Environment Variables**).
3. After deploying, verify:
   - `/data/Earthquake_Dataset_2021-2025.csv` loads with HTTP `200` and displays `2,121` events (`7.6`, `50.44 km`, `2021–2025`).
   - CARTO Positron map tiles return HTTP `200` with `© OpenStreetMap contributors © CARTO` attribution.
   - Zero DevTools Console errors occur and filters/cross-filters/reset operate smoothly.

---

## Testing Results

Comprehensive programmatic and live headless Chromium browser testing was completed during Phases 6 and 7:

- **Functionality Tests (`TC-01`–`TC-20`):** `20 / 20 PASS` (19 live Chromium browser interaction tests + `TC-20` TypeScript & production build)
- **Responsive Viewports:** `5 / 5 PASS` (`1920×1080`, `1366×768`, `1280×720`, `768 px`, `390 px` — `0 px` horizontal overflow, `0` card overlaps)
- **CARTO Positron Basemap:** `30 / 30` HTTP `200` tile responses verified; offline fallback verified via route blocking
- **Error Resilience:** CSV HTTP `500` error alert and one-click `Retry loading` recovery verified
- **Runtime Cleanliness:** `0` browser console errors, `0` uncaught page errors, `0` TypeScript errors, `0` Vite build warnings
- **Production Preview Smoke Test:** Verified directly against `npm run preview` (`dist/`) in Chromium

See the full test matrix and validation evidence in [`docs/FINAL_TESTING_REPORT.md`](docs/FINAL_TESTING_REPORT.md).

---

## Limitations

- **Historical Data Only:** Displays cleaned historical USGS records from 2021–2025; it does not provide live or real-time earthquake monitoring.
- **No Prediction or Risk Classification:** The dashboard does not predict future earthquakes, model seismic hazard, or produce official disaster risk classifications. Earthquake frequency does not directly measure disaster risk.
- **Basemap Connectivity:** An active internet connection and valid `VITE_CARTO_API_KEY` are required for live CARTO Positron tiles. When offline or unconfigured, an automatic offline Philippine archipelago reference overlay remains active so all 2,121 records stay explorable.
- **Frontend-Only Architecture:** All CSV loading and filtering run client-side in the browser with no backend server, database, or user authentication.

---

## Documentation & Screenshots

- [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) — Step-by-step interactive usage guide
- [`docs/DATASET_INFORMATION.md`](docs/DATASET_INFORMATION.md) — 17-column schema, UTC rules, and verified baseline distributions
- [`docs/FINAL_TESTING_REPORT.md`](docs/FINAL_TESTING_REPORT.md) — Full 20-case testing and validation documentation
- [`docs/screenshots/`](docs/screenshots/) — Final presentation screenshots (desktop 1920×1080, laptop 1366×768, Year 2023 drill-down, December 2023 cross-filter, synchronized map/scatter event detail, and 390 px mobile view)

---

## Data Attribution

- **Earthquake Data:** U.S. Geological Survey (USGS) Earthquake Hazards Program — [USGS Earthquake Catalog](https://earthquake.usgs.gov/earthquakes/search/)
- **Map Data & Basemap:** Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors · Basemap tiles © [CARTO](https://carto.com/attributions) (CARTO Positron)
- **Academic Context:** Developed for **ITD112 – Data Visualization Techniques** for academic and educational purposes only.
