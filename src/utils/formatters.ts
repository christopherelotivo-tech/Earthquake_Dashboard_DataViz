import { formatUtcTimestampDisplay } from '@/data/earthquakeLoader';
import type { EarthquakeRecord } from '@/types/earthquake';

/** Shared accessible form control styling for dashboard dropdowns and action buttons. */
export const CONTROL_CLASS =
  'min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors hover:border-slate-300 focus-visible:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-600/30 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400';

/** Formats earthquake focal depth in kilometers without misleading trailing zeros. */
export function formatDepth(depthKm: number): string {
  return `${Number(depthKm.toFixed(1))} km`;
}

/** Builds a concise, screen-reader-friendly summary for a single earthquake record. */
export function formatEventText(e: EarthquakeRecord): string {
  return `${e.Earthquake_ID} · ${formatUtcTimestampDisplay(e.Date_Time_UTC)} · Magnitude ${e.Magnitude.toFixed(1)} (${e.Magnitude_Type}) · Depth ${formatDepth(e.Depth_km)} · ${e.Location} · Latitude ${e.Latitude.toFixed(3)}°N · Longitude ${e.Longitude.toFixed(3)}°E`;
}

/**
 * Computes a clean, round zero-based axis ceiling divisible by `tickCount`
 * so SVG/Canvas gridlines always use readable whole numbers.
 */
export function computeNiceAxisMax(maxValue: number, tickCount: number): number {
  const safeMax = Math.max(tickCount, maxValue);
  const rawStep = safeMax / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;
  const niceMultipliers = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const niceMultiplier =
    niceMultipliers.find((m) => m >= residual - 1e-9) ?? 10;
  const step = Math.ceil(niceMultiplier * magnitude);
  return step * tickCount;
}
