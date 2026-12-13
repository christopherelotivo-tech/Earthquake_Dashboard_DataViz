export interface HeatmapTier {
  id: string;
  label: string;
  min: number;
  max: number | null;
  background: string;
  color: string;
  borderClass: string;
}

/**
 * Fixed nonlinear sequential teal color scale designed to resolve the skew
 * caused by the December 2023 surge (416 UTC events) while keeping consistent,
 * directly comparable thresholds across filter selections.
 */
export const HEATMAP_TIERS: readonly HeatmapTier[] = [
  {
    id: 'zero',
    label: '0',
    min: 0,
    max: 0,
    background: '#F1F5F9',
    color: '#475569',
    borderClass: 'border border-slate-200/90',
  },
  {
    id: 'low',
    label: '1–20',
    min: 1,
    max: 20,
    background: '#D5EAE6',
    color: '#102F2B',
    borderClass: 'border border-transparent',
  },
  {
    id: 'typical',
    label: '21–30',
    min: 21,
    max: 30,
    background: '#9ED2CC',
    color: '#102F2B',
    borderClass: 'border border-transparent',
  },
  {
    id: 'active',
    label: '31–50',
    min: 31,
    max: 50,
    background: '#56ABA1',
    color: '#072421',
    borderClass: 'border border-transparent',
  },
  {
    id: 'elevated',
    label: '51–100',
    min: 51,
    max: 100,
    background: '#0F766E',
    color: '#FFFFFF',
    borderClass: 'border border-transparent',
  },
  {
    id: 'surge',
    label: '101+',
    min: 101,
    max: null,
    background: '#0B4F4A',
    color: '#FFFFFF',
    borderClass: 'border border-transparent',
  },
] as const;

export function getHeatmapTier(count: number): HeatmapTier {
  if (count <= 0) return HEATMAP_TIERS[0];
  if (count <= 20) return HEATMAP_TIERS[1];
  if (count <= 30) return HEATMAP_TIERS[2];
  if (count <= 50) return HEATMAP_TIERS[3];
  if (count <= 100) return HEATMAP_TIERS[4];
  return HEATMAP_TIERS[5];
}
