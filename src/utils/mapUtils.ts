import type { LatLngBoundsExpression } from 'leaflet';
import { formatUtcTimestampDisplay } from '@/data/earthquakeLoader';
import {
  GEOGRAPHIC_BOUNDS,
  MAGNITUDE_GROUPS,
  type EarthquakeRecord,
} from '@/types/earthquake';
import { formatDepth } from '@/utils/formatters';

/** Philippine study region bounds (4°–22°N, 116°–127°E). */
export const STUDY_BOUNDS: LatLngBoundsExpression = [
  [GEOGRAPHIC_BOUNDS.minLat, GEOGRAPHIC_BOUNDS.minLon],
  [GEOGRAPHIC_BOUNDS.maxLat, GEOGRAPHIC_BOUNDS.maxLon],
];

export const MAX_PAN_BOUNDS: LatLngBoundsExpression = [
  [-2, 108],
  [28, 135],
];

export const DEFAULT_CENTER: [number, number] = [13.0, 121.5];

export const CARTO_POSITRON_BASE_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

export const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noreferrer">CARTO</a>';

const PLACEHOLDER_CARTO_KEYS = new Set([
  'your_carto_api_key_here',
  'your-carto-api-key-here',
  'your_api_key_here',
  'replace_with_carto_api_key',
  '<your_carto_api_key>',
  'changeme',
]);

/**
 * Resolves a usable CARTO API key from Vite environment variables, treating
 * empty strings and unedited template placeholders as unconfigured.
 */
export function resolveCartoApiKey(rawKey: string | undefined): string | null {
  const trimmed = rawKey?.trim() ?? '';
  if (!trimmed) return null;
  if (PLACEHOLDER_CARTO_KEYS.has(trimmed.toLowerCase())) return null;
  return trimmed;
}

/**
 * Appends the CARTO API key to the CARTO Positron tile URL via the `key` query
 * parameter, consistent with CARTO's updated September 2026 basemap terms.
 */
export function buildCartoPositronTileUrl(apiKey: string): string {
  return `${CARTO_POSITRON_BASE_URL}?key=${encodeURIComponent(apiKey)}`;
}

/** Magnitude-tier styling for Canvas circleMarkers (ascending magnitude draw order). */
export const MARKER_STYLES = [
  { color: MAGNITUDE_GROUPS[0].color, radius: 3.8, fillOpacity: 0.5 }, // Light (4.5–4.9)
  { color: MAGNITUDE_GROUPS[1].color, radius: 5.2, fillOpacity: 0.65 }, // Moderate (5.0–5.9)
  { color: MAGNITUDE_GROUPS[2].color, radius: 7.2, fillOpacity: 0.82 }, // Strong (6.0–6.9)
  { color: MAGNITUDE_GROUPS[3].color, radius: 9.5, fillOpacity: 0.92 }, // Major (7.0+)
] as const;

/** Simplified archipelago polygons rendered only if CARTO tiles cannot load. */
export const FALLBACK_LAND_POLYGONS: [number, number][][] = [
  [
    [18.6, 120.6],
    [18.5, 121.8],
    [17.6, 122.3],
    [16.4, 122.1],
    [15.3, 121.6],
    [14.2, 121.9],
    [13.9, 123.0],
    [13.1, 123.9],
    [12.6, 123.4],
    [13.4, 122.5],
    [13.6, 121.4],
    [14.4, 120.6],
    [15.6, 120.1],
    [16.4, 120.4],
    [17.5, 120.5],
  ],
  [
    [13.5, 120.5],
    [13.5, 121.0],
    [12.7, 121.5],
    [12.2, 121.1],
    [12.6, 120.5],
  ],
  [
    [11.6, 119.9],
    [10.5, 119.5],
    [9.4, 118.6],
    [8.4, 117.3],
    [10.0, 118.7],
    [11.5, 119.5],
  ],
  [
    [11.8, 122.0],
    [11.6, 122.7],
    [10.5, 123.2],
    [10.4, 122.2],
    [11.0, 121.9],
  ],
  [
    [11.0, 123.2],
    [10.7, 123.6],
    [9.1, 123.4],
    [9.4, 122.8],
    [10.1, 122.7],
  ],
  [
    [12.6, 124.4],
    [12.4, 125.3],
    [11.2, 125.7],
    [10.7, 125.0],
    [11.3, 124.4],
  ],
  [
    [11.3, 124.4],
    [10.7, 125.0],
    [9.9, 125.2],
    [10.0, 124.7],
    [10.7, 124.3],
  ],
  [
    [9.8, 125.4],
    [9.3, 126.1],
    [8.3, 126.6],
    [7.2, 126.4],
    [6.1, 125.7],
    [5.8, 125.0],
    [6.2, 124.0],
    [7.3, 124.0],
    [7.5, 123.1],
    [6.8, 122.1],
    [7.1, 121.9],
    [8.0, 122.4],
    [8.5, 123.4],
    [8.5, 124.4],
    [9.1, 124.9],
  ],
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Builds the standardized individual-event hover tooltip displaying all 8
 * required attributes (ID, Location, UTC timestamp, Magnitude, Magnitude Type,
 * Depth km, Magnitude Category, Depth Category).
 */
export function buildMarkerTooltipHtml(event: EarthquakeRecord): string {
  return [
    `<div class="space-y-0.5 text-xs leading-snug text-slate-700">`,
    `<div class="flex items-start justify-between gap-2">`,
    `<span class="font-semibold text-[#142D4E]">${escapeHtml(event.Location)}</span>`,
    `<span class="shrink-0 font-mono text-[10px] font-medium text-teal-700">${escapeHtml(event.Earthquake_ID)}</span>`,
    `</div>`,
    `<div class="text-[11px] text-slate-500">${escapeHtml(formatUtcTimestampDisplay(event.Date_Time_UTC))}</div>`,
    `<div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 tabular-nums">`,
    `<span class="font-semibold text-slate-900">M ${event.Magnitude.toFixed(1)} (${escapeHtml(event.Magnitude_Type)})</span>`,
    `<span>·</span>`,
    `<span>Depth ${escapeHtml(formatDepth(event.Depth_km))}</span>`,
    `</div>`,
    `<div class="text-[11px] text-slate-600">${escapeHtml(event.Magnitude_Category)} · ${escapeHtml(event.Depth_Category)}</div>`,
    `</div>`,
  ].join('');
}
