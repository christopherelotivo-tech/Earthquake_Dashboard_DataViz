import { memo, useEffect, useMemo, useState } from 'react';
import { Panel } from '@/components/DashboardPrimitives';
import {
  STUDY_YEARS,
  UTC_MONTH_NAMES,
  UTC_MONTH_SHORT_NAMES,
  type UtcYearMonthGroup,
} from '@/types/earthquake';
import {
  getHeatmapTier,
  HEATMAP_TIERS,
  type HeatmapTier,
} from '@/utils/heatmapScale';

interface MonthlyActivityHeatmapProps {
  heatmapYearMonthGroups: UtcYearMonthGroup[];
  selectedYear: 'all' | number;
  selectedMonth: number | null;
  disabled: boolean;
  onToggleYear: (year: number) => void;
  onToggleYearMonth: (year: number, month: number) => void;
}

export const MonthlyActivityHeatmap = memo(function MonthlyActivityHeatmap({
  heatmapYearMonthGroups,
  selectedYear,
  selectedMonth,
  disabled,
  onToggleYear,
  onToggleYearMonth,
}: MonthlyActivityHeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<{
    year: number;
    month: number;
    count: number;
    share: string;
    tier: HeatmapTier;
  } | null>(null);

  useEffect(() => {
    setHoveredCell(null);
  }, [heatmapYearMonthGroups]);

  const { countByYearMonth, matrixTotal } = useMemo(() => {
    const map = new Map<string, number>();
    let sum = 0;
    for (const entry of heatmapYearMonthGroups) {
      map.set(entry.yearMonth, entry.count);
      sum += entry.count;
    }
    return { countByYearMonth: map, matrixTotal: sum };
  }, [heatmapYearMonthGroups]);

  const hasTimeSelection = selectedYear !== 'all' || selectedMonth !== null;
  const activePeriodLabel =
    selectedMonth !== null && selectedYear !== 'all'
      ? `${UTC_MONTH_SHORT_NAMES[selectedMonth - 1]} ${selectedYear}`
      : selectedYear !== 'all'
        ? String(selectedYear)
        : null;

  const subtitle =
    hasTimeSelection && activePeriodLabel && matrixTotal > 0
      ? `Comparing all months (2021–2025) · ${activePeriodLabel} selected (click to clear)`
      : 'Monthly activity by year · darker green means more events · click a box to filter';

  return (
    <Panel
      title="Monthly earthquake activity"
      subtitle={subtitle}
      className="flex h-full flex-col"
    >
      <div className="relative flex flex-1 flex-col justify-between overflow-x-auto px-4 pb-3">
        <div className="min-w-[540px]">
          <div
            className="grid grid-cols-[44px_repeat(12,minmax(0,1fr))] gap-1 text-center text-sm"
            onMouseLeave={() => setHoveredCell(null)}
          >
            <span />
            {UTC_MONTH_SHORT_NAMES.map((m) => (
              <span key={m} className="pb-1 text-xs font-medium text-slate-600">
                {m}
              </span>
            ))}

            {STUDY_YEARS.map((y) => {
              const isYearSelected = selectedYear === y && selectedMonth === null;
              return (
                <div key={y} className="contents">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onToggleYear(y)}
                    aria-pressed={isYearSelected}
                    className={`min-h-10 rounded text-left text-xs font-medium tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 sm:min-h-11 sm:text-sm ${
                      isYearSelected
                        ? 'font-bold text-teal-800 underline underline-offset-2'
                        : selectedYear === y
                          ? 'font-semibold text-[#142D4E]'
                          : 'text-slate-600 hover:text-[#142D4E]'
                    }`}
                    aria-label={
                      isYearSelected
                        ? `Year ${y} (UTC) active. Activate to show all years.`
                        : `Filter year ${y} (UTC)`
                    }
                  >
                    {y}
                  </button>
                  {UTC_MONTH_SHORT_NAMES.map((shortMonth, i) => {
                    const monthNumber = i + 1;
                    const ymKey = `${y}-${String(monthNumber).padStart(2, '0')}`;
                    const count = countByYearMonth.get(ymKey) ?? 0;
                    const tier = getHeatmapTier(count);
                    const isCellSelected =
                      selectedYear === y && selectedMonth === monthNumber;
                    const isRowActive = selectedYear === y && selectedMonth === null;
                    const isDimmed =
                      hasTimeSelection && !isCellSelected && !isRowActive;
                    const fullMonth = UTC_MONTH_NAMES[i];
                    const share =
                      matrixTotal > 0 ? ((count / matrixTotal) * 100).toFixed(1) : '0.0';

                    return (
                      <button
                        type="button"
                        key={shortMonth}
                        disabled={disabled}
                        onMouseEnter={() =>
                          setHoveredCell({
                            year: y,
                            month: monthNumber,
                            count,
                            share,
                            tier,
                          })
                        }
                        onFocus={() =>
                          setHoveredCell({
                            year: y,
                            month: monthNumber,
                            count,
                            share,
                            tier,
                          })
                        }
                        onBlur={() => setHoveredCell(null)}
                        onClick={() => onToggleYearMonth(y, monthNumber)}
                        title={`${fullMonth} ${y} (UTC): ${count.toLocaleString()} earthquakes (${share}% of ${matrixTotal.toLocaleString()} across 2021–2025 · range ${tier.label})`}
                        aria-label={`${fullMonth} ${y} (UTC): ${count.toLocaleString()} recorded earthquakes (${share}% of ${matrixTotal.toLocaleString()} across 2021–2025), range ${tier.label}. ${
                          isCellSelected
                            ? 'Currently selected. Activate to deselect.'
                            : 'Activate to cross-filter to this month.'
                        }`}
                        aria-pressed={isCellSelected}
                        className={`min-h-10 rounded text-[13px] font-semibold tabular-nums transition-all hover:opacity-100 hover:ring-2 hover:ring-teal-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 sm:min-h-11 ${
                          tier.borderClass
                        } ${
                          isCellSelected
                            ? 'ring-2 ring-inset ring-[#142D4E] shadow-xs'
                            : isDimmed
                              ? 'opacity-40'
                              : 'opacity-100'
                        }`}
                        style={{
                          background: tier.background,
                          color: tier.color,
                        }}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-col gap-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
            <div className="min-h-5 leading-5">
              {hoveredCell ? (
                <span role="status" className="font-medium tabular-nums text-[#142D4E]">
                  {UTC_MONTH_NAMES[hoveredCell.month - 1]} {hoveredCell.year} (UTC):{' '}
                  <b>{hoveredCell.count.toLocaleString()}</b>{' '}
                  {hoveredCell.count === 1 ? 'earthquake' : 'earthquakes'} (
                  {hoveredCell.share}% of {matrixTotal.toLocaleString()} · range{' '}
                  {hoveredCell.tier.label})
                </span>
              ) : (
                <span>Earthquake frequency does not directly measure disaster risk.</span>
              )}
            </div>

            <div
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
              aria-label="Nonlinear sequential monthly count legend: 0, 1 to 20, 21 to 30, 31 to 50, 51 to 100, and 101 or more events"
            >
              <span className="text-xs font-medium text-slate-500">
                Events per month (UTC):
              </span>
              <span className="text-[11px] text-slate-500">Fewer</span>
              {HEATMAP_TIERS.map((tier) => (
                <span
                  key={tier.id}
                  className="inline-flex items-center gap-1 text-xs tabular-nums"
                >
                  <span
                    className={`h-3 w-3.5 rounded-xs ${tier.borderClass}`}
                    style={{ background: tier.background }}
                  />
                  <span className="text-slate-700">{tier.label}</span>
                </span>
              ))}
              <span className="text-[11px] text-slate-500">More</span>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
});
