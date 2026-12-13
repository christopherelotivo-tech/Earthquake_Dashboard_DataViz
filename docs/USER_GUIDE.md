# User Guide — Philippine Region Earthquake Activity Dashboard (2021–2025)

This guide explains how to explore, filter, cross-filter, and interpret the **Philippine Region Earthquake Activity Dashboard (2021–2025)**. All dates and time periods are presented in **Coordinated Universal Time (UTC)**.

---

## 1. Reading the Four KPI Summary Cards

Located directly beneath the filter bar, the four KPI cards summarize the currently displayed earthquake selection:

| KPI Card | Meaning | Unfiltered Baseline | Empty Selection (`0` matches) |
| --- | --- | --- | --- |
| **Total recorded earthquakes** | Count of unique USGS earthquake records matching active filters | `2,121` | `0` |
| **Maximum magnitude** | Highest recorded magnitude in the active selection (mixed USGS types: `mb`, `mww`, `mwr`) | `7.6` | `—` |
| **Average depth** | Arithmetic mean focal depth (in km) of matching records | `50.44 km` | `—` |
| **Data coverage** | Fixed historical study window of the dataset (always `2021–2025`) | `2021–2025` | `2021–2025` |

---

## 2. Using the Global Dropdown Filters

The **Explore the data** bar provides three synchronized dropdown controls evaluated using simultaneous **AND** logic:

1. **Year (UTC):** Choose `All Years (2021–2025)` or an individual UTC year (`2021`, `2022`, `2023`, `2024`, `2025`).
2. **Magnitude group:** Choose `All Magnitudes` or a canonical USGS category:
   - `Light (4.5–4.9)`
   - `Moderate (5.0–5.9)`
   - `Strong (6.0–6.9)`
   - `Major (7.0+)`
3. **Depth group:** Choose `All Depths` or a depth band:
   - `Shallow: 0 to <70 km`
   - `Intermediate: 70–300 km`
   - `Deep: >300 km`

Every dropdown change updates the KPI cards and all five visualizations immediately without reloading the CSV dataset.

---

## 3. Exploring the Geographic Epicenter Map

The **Earthquake epicenter map** plots exact latitude and longitude coordinates across the Philippine study region (`4°–22°N, 116°–127°E`), including offshore events and neighboring-country boundary records in southern Taiwan and northern Indonesia.

- **Zoom & Pan:** Use the `+` and `−` buttons in the top-left corner, your mouse scroll wheel, or click-and-drag to pan.
- **Reset Map View:** Click the globe icon (`Reset map view`) beneath the `−` button to refit the full Philippine study region.
- **Magnitude Legend Toggles:** Click any magnitude pill beneath the map (`Light`, `Moderate`, `Strong`, `Major`) to cross-filter the dashboard; click again to deselect.
- **Hover Tooltip:** Hover over any circular marker to inspect its 8 standardized fields (Location, USGS Earthquake ID, UTC timestamp, Magnitude & Magnitude Type, Depth in km, Magnitude Category, and Depth Category).
- **Click Event Details:** Click a marker to highlight it above dense clusters and open its pinned detail card. Clicking a marker does **not** filter out other earthquakes, and it automatically highlights the same event on the scatter plot. Click `×` or press `Escape` to dismiss.
- **Offline Reference Mode:** If CARTO basemap tiles cannot be reached, the map automatically displays an offline Philippine archipelago outline while keeping all earthquake markers interactive.

> *Reminder: Historical earthquake epicenters show past recorded locations only and do not constitute an official seismic hazard or disaster risk map.*

---

## 4. Cross-Filtering with the Magnitude Group Bar Chart

The **Earthquakes by magnitude group** chart shows event counts on a zero-based axis using truthful proportional bar heights.

- **Select a Category:** Click anywhere inside a category's column (including small counts such as `Major: 5`) or press `Enter`/`Space` when focused.
- **Comparison Context:** While a category is active, all four bars remain visible (with unselected bars dimmed) so you can compare counts across categories and switch directly to another group. Tooltips clearly state the comparison denominator.
- **Deselect:** Click the selected bar a second time or click the `Clear category ×` button in the panel header.

---

## 5. Exploring Trends & Year-to-Month Drill-Down (Line Chart)

The **Monthly earthquake occurrence** line chart defaults to the complete 60-month UTC timeline (`2021–2025`), preserving zero-count months and frequency spikes (such as December 2023 with `416` events).

- **Drill Down to a Year:** Select a year from the Year dropdown or click a year row label in the heatmap. The line chart switches to that year's **12 chronological UTC months** (`Jan` through `Dec`) and displays a `← All years (2021–2025)` button in the top-right header.
- **Select a Specific Month:** Click any point along the line chart to filter the map, magnitude distribution, scatter plot, and KPI cards to that exact UTC month while keeping the year's 12-month trend visible for comparison.
- **Return to Full View:** Click the active point again to clear the month, or click `← All years (2021–2025)` to return to the full 60-month study period.

---

## 6. Cross-Filtering with the Monthly Activity Heatmap

The **Monthly earthquake activity** heatmap arranges all 60 UTC months across rows (`2021–2025`) and columns (`Jan–Dec`) using a fixed 6-tier nonlinear teal scale (`0`, `1–20`, `21–30`, `31–50`, `51–100`, `101+`).

- **Hover / Focus Readout:** Hover over or tab to any cell to view the exact UTC month, event count, percentage share, and color tier in the bottom status strip.
- **Filter by Specific Month:** Click any cell (for example, **Dec 2023** with `416` events) to highlight it, synchronize the Year dropdown, and update the KPIs, map, bar chart, line chart, and scatter plot. Click the same cell again to deselect.
- **Filter by Whole Year:** Click any year label on the left (`2021`–`2025`) to filter to that entire UTC year; click it again to clear.

---

## 7. Inspecting Events on the Magnitude vs. Depth Scatter Plot

The **Magnitude vs. depth** scatter plot renders every individual matching earthquake on an HTML5 Canvas with focal depth increasing downward (`0` to `800 km`).

- **Hover Inspection:** Move your pointer over any point to view its 8-field tooltip. For higher-magnitude events (`M 6.2+`, such as `M 7.6`), the tooltip automatically anchors to the left so it never obscures the plotted point.
- **Click & Map Sync:** Click any point to highlight it with axis crosshairs and pin its detail card — the corresponding epicenter marker on the geographic map automatically highlights (and pans into view if offscreen).
- **Keyboard Inspection:** Tab to the scatter plot canvas and press `Enter` or `Space` to cycle between the strongest and deepest earthquakes in the current selection; press `Escape` to dismiss.

> *Note: Plotting magnitude against depth illustrates historical distribution only; no causal relationship between magnitude and depth is implied.*

---

## 8. Managing Active Filter Chips & Resetting

- **Remove Individual Filters:** Whenever one or more filters are active, removable chips appear under **Active Filters** (e.g., `[2023 ×]`, `[Dec 2023 (UTC) ×]`, `[● Moderate ×]`, `[Intermediate ×]`). Click `×` on any chip to remove only that filter while keeping the remaining filters active.
- **Empty Selections:** If a combination matches zero earthquakes (such as `2022` + `Deep`), the dashboard displays a clear empty-state message with a quick `Reset filters` button and avoids invalid statistics (`NaN` or `Infinity`).
- **Reset Entire Dashboard:** Click **Reset filters** in the filter bar at any time to clear all dropdowns, chart cross-filters, active chips, and selected map/scatter events, refit the geographic map, and restore all **2,121** records.
