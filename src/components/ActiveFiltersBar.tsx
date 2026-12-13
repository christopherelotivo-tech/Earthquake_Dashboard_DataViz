import { memo } from 'react';
import {
  DEPTH_GROUPS,
  MAGNITUDE_GROUPS,
  UTC_MONTH_NAMES,
  UTC_MONTH_SHORT_NAMES,
  type EarthquakeFilters,
} from '@/types/earthquake';

interface ActiveFiltersBarProps {
  filters: EarthquakeFilters;
  hasActiveFilters: boolean;
  filteredCount: number;
  totalCount: number;
  isLoading: boolean;
  hasError: boolean;
  onRemoveYear: () => void;
  onRemoveMonth: () => void;
  onRemoveMagnitude: () => void;
  onRemoveDepth: () => void;
}

const CHIP_CLASS =
  'inline-flex min-h-7 items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#142D4E] transition-colors hover:border-slate-400 hover:bg-slate-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142D4E]/40';

export const ActiveFiltersBar = memo(function ActiveFiltersBar({
  filters,
  hasActiveFilters,
  filteredCount,
  totalCount,
  isLoading,
  hasError,
  onRemoveYear,
  onRemoveMonth,
  onRemoveMagnitude,
  onRemoveDepth,
}: ActiveFiltersBarProps) {
  if (isLoading || hasError) return null;

  const activeMagDef =
    filters.magnitude !== 'all'
      ? (MAGNITUDE_GROUPS.find((g) => g.key === filters.magnitude) ?? null)
      : null;

  const activeDepthDef =
    filters.depth !== 'all'
      ? (DEPTH_GROUPS.find((d) => d.key === filters.depth) ?? null)
      : null;

  return (
    <div
      aria-label="Active filters summary"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-100 pt-2.5 text-xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span className="font-semibold text-slate-600">Active Filters:</span>

        {!hasActiveFilters ? (
          <span className="text-slate-500">
            None — showing all{' '}
            <span className="font-medium tabular-nums text-slate-700">
              {totalCount.toLocaleString()}
            </span>{' '}
            earthquake records
          </span>
        ) : (
          <>
            {filters.year !== 'all' && (
              <button
                type="button"
                onClick={onRemoveYear}
                aria-label={`Remove year ${filters.year} filter`}
                className={CHIP_CLASS}
              >
                <span className="tabular-nums">{filters.year}</span>
                <span aria-hidden="true" className="text-sm leading-none text-slate-600">
                  ×
                </span>
              </button>
            )}

            {filters.month !== null && (
              <button
                type="button"
                onClick={onRemoveMonth}
                aria-label={`Remove ${UTC_MONTH_NAMES[filters.month - 1]} ${
                  filters.year === 'all' ? '' : `${filters.year} `
                }UTC month filter`}
                className={CHIP_CLASS}
              >
                <span>
                  {UTC_MONTH_SHORT_NAMES[filters.month - 1]}
                  {filters.year !== 'all' ? ` ${filters.year}` : ''} (UTC)
                </span>
                <span aria-hidden="true" className="text-sm leading-none text-slate-600">
                  ×
                </span>
              </button>
            )}

            {activeMagDef && (
              <button
                type="button"
                onClick={onRemoveMagnitude}
                aria-label={`Remove ${activeMagDef.label} magnitude filter`}
                className={CHIP_CLASS}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: activeMagDef.color }}
                />
                <span>{activeMagDef.label}</span>
                <span aria-hidden="true" className="text-sm leading-none text-slate-600">
                  ×
                </span>
              </button>
            )}

            {activeDepthDef && (
              <button
                type="button"
                onClick={onRemoveDepth}
                aria-label={`Remove ${activeDepthDef.label} depth filter`}
                className={CHIP_CLASS}
              >
                <span>{activeDepthDef.label}</span>
                <span aria-hidden="true" className="text-sm leading-none text-slate-600">
                  ×
                </span>
              </button>
            )}
          </>
        )}
      </div>

      <p
        role="status"
        aria-live="polite"
        className="shrink-0 text-xs font-medium tabular-nums text-slate-600"
      >
        {hasActiveFilters ? (
          <>
            Matching records:{' '}
            <b className="text-[#142D4E]">{filteredCount.toLocaleString()}</b> of{' '}
            {totalCount.toLocaleString()}
          </>
        ) : (
          <>
            All <b className="text-[#142D4E]">{totalCount.toLocaleString()}</b> earthquake
            records displayed
          </>
        )}
      </p>
    </div>
  );
});
