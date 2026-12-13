# Dataset Information — Philippine Region Earthquake Records (2021–2025)

## 1. Source & Integrity Summary

| Attribute | Value |
| --- | --- |
| **Dataset File** | `public/data/Earthquake_Dataset_2021-2025.csv` |
| **Original Data Source** | United States Geological Survey (USGS) Earthquake Catalog |
| **File Size** | `526,223` bytes (UTF-8 with BOM, CRLF) |
| **SHA-256 Checksum** | `045FFC4E58447DAEE2588E4C077598A05E916CCB8B3D4A65A209671A1526DAD9` |
| **Total Records** | `2,121` |
| **Unique Earthquake IDs** | `2,121` (`0` duplicates) |
| **Original Columns** | `17` |
| **Missing Value Cells** | `0` |
| **Historical Study Period** | January 1, 2021 – December 31, 2025 (UTC) |
| **Magnitude Threshold** | Magnitude `4.5+` (observed range: `4.5` to `7.6`) |
| **Focal Depth Range** | `4.1 km` to `639.503 km` (mean: `50.44 km`) |
| **Geographic Study Bounds** | `4°–22° North` latitude, `116°–127° East` longitude (`0` out-of-bounds records) |

All 2,121 original records and 17 source columns are loaded directly from the cleaned CSV file without deletion, alteration, or synthetic data generation.

---

## 2. Original 17-Column Schema

| # | Column Name | Type | Description |
| --- | --- | --- | --- |
| 1 | `Earthquake_ID` | String | Unique USGS event identifier (e.g., `us7000lff4`) |
| 2 | `Date_Time_PHT` | String | Event timestamp in Philippine Time (`UTC+08:00`), preserved for reference |
| 3 | `Date_Time_UTC` | String | Authoritative event timestamp in Coordinated Universal Time (`UTC+00:00`) |
| 4 | `Date` | String | Calendar date from original cleaned CSV (PHT-aligned; preserved unmodified) |
| 5 | `Year` | Number | Calendar year from original cleaned CSV (PHT-aligned; preserved unmodified) |
| 6 | `Month` | Number | Calendar month number (`1–12`, PHT-aligned; preserved unmodified) |
| 7 | `Month_Name` | String | Calendar month name (PHT-aligned; preserved unmodified) |
| 8 | `Day_of_Week` | String | Weekday name (PHT-aligned; preserved unmodified) |
| 9 | `Latitude` | Number | Epicenter latitude in decimal degrees North (`4°–22°N`) |
| 10 | `Longitude` | Number | Epicenter longitude in decimal degrees East (`116°–127°E`) |
| 11 | `Depth_km` | Number | Earthquake focal depth in kilometers |
| 12 | `Magnitude` | Number | Earthquake magnitude value (`4.5`–`7.6`) |
| 13 | `Magnitude_Type` | String | Specific USGS magnitude scale reported for the event (`mb`, `mww`, `mwr`, etc.) |
| 14 | `Location` | String | USGS descriptive place string (distance and bearing from nearest settlement) |
| 15 | `Location_Label` | String | Standardized regional label (`Philippines / Philippine Islands region`, `Taiwan`, `Indonesia`) |
| 16 | `Magnitude_Category` | String | Magnitude grouping label (`Light (4.5–4.9)`, `Moderate (5.0–5.9)`, `Strong (6.0–6.9)`, `Major (7.0–7.9)`) |
| 17 | `Depth_Category` | String | Focal depth grouping label (`Shallow (<70 km)`, `Intermediate (70–300 km)`, `Deep (>300 km)`) |

---

## 3. UTC Analytical Processing Standard

During dataset audit, it was verified that the original CSV's `Date`, `Year`, `Month`, `Month_Name`, and `Day_of_Week` columns reflect Philippine Time (`Date_Time_PHT`) rather than `Date_Time_UTC` (creating 762 date, 31 month, and 2 year-boundary shifts relative to UTC).

To guarantee strict UTC consistency across all filters, KPIs, and visualizations regardless of the user's browser timezone:

- All 17 original CSV columns remain preserved unmodified in memory.
- `src/data/earthquakeLoader.ts` parses `Date_Time_UTC` directly via timezone-independent string parsing (never converting through the browser's local timezone) to derive five analytical fields:
  - `utcDate` (`YYYY-MM-DD`)
  - `utcYear` (`2021`–`2025`)
  - `utcMonth` (`1`–`12`)
  - `utcMonthName` (`January`–`December`)
  - `utcYearMonth` (`YYYY-MM`)
- Every time-based filter, annual summary, monthly line chart point, and heatmap cell uses these UTC-derived fields exclusively.

---

## 4. Verified Unfiltered Distributions

### UTC Annual Distribution
| UTC Year | Recorded Earthquakes |
| --- | ---: |
| `2021` | `293` |
| `2022` | `392` |
| `2023` | `690` *(includes December 2023 surge: `416` events)* |
| `2024` | `378` |
| `2025` | `368` |
| **Total** | **`2,121`** |

### Magnitude Category Distribution
| Category | Magnitude Range | Color Token | Recorded Earthquakes | Share |
| --- | --- | --- | ---: | ---: |
| **Light** | `4.5–4.9` | `#0F766E` | `1,690` | `79.7%` |
| **Moderate** | `5.0–5.9` | `#0072B2` | `394` | `18.6%` |
| **Strong** | `6.0–6.9` | `#E69F00` | `32` | `1.5%` |
| **Major** | `7.0+` | `#D55E00` | `5` | `0.2%` |
| **Total** | **`4.5–7.6`** | — | **`2,121`** | **`100.0%`** |

### Focal Depth Category Distribution
| Category | Depth Range | Recorded Earthquakes | Share |
| --- | --- | ---: | ---: |
| **Shallow** | `<70 km` | `1,638` | `77.2%` |
| **Intermediate** | `70–300 km` | `471` | `22.2%` |
| **Deep** | `>300 km` | `12` | `0.6%` |
| **Total** | **`4.1–639.503 km`** | **`2,121`** | **`100.0%`** |

### Regional Geographic Scope (`4°–22°N, 116°–127°E`)
| Location Label | Recorded Earthquakes |
| --- | ---: |
| `Philippines / Philippine Islands region` | `2,062` |
| `Taiwan` | `53` |
| `Indonesia` | `6` |
| **Total** | **`2,121`** |

Neighboring-country and offshore earthquakes inside the `4°–22°N, 116°–127°E` bounding box are intentionally retained because seismic activity along tectonic boundaries spans the broader Philippine region rather than strict terrestrial borders.

---

## 5. Academic Scope & Disclaimers

- Magnitude values preserve their original USGS `Magnitude_Type` (`mb`, `mww`, `mwr`, etc.) and are not uniformly labeled as `Mw`.
- Notable verified extreme events in the dataset include the strongest event (`us7000lff4`, `M 7.6 mww`, shallow, December 2, 2023 UTC) and the deepest event (`us7000myfa`, `M 7.1 mww`, `639.503 km` depth, July 11, 2024 UTC).
- This dataset is used exclusively for academic and educational visualization in **ITD112 – Data Visualization Techniques** and does not represent real-time monitoring, official seismic hazard mapping, disaster risk scoring, or earthquake forecasting.
