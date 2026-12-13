import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Panel } from '@/components/DashboardPrimitives';
import {
  UTC_MONTH_NAMES,
  UTC_MONTH_SHORT_NAMES,
  type UtcYearMonthGroup,
} from '@/types/earthquake';
import { computeNiceAxisMax } from '@/utils/formatters';

interface MonthlyOccurrenceChartProps {
  periods: UtcYearMonthGroup[];
  selectedYear: 'all' | number;
  selectedMonth: number | null;
  disabled: boolean;
  onToggleYearMonth: (year: number, month: number) => void;
  onResetToAllYears: () => void;
}

export const MonthlyOccurrenceChart = memo(function MonthlyOccurrenceChart({
  periods,
  selectedYear,
  selectedMonth,
  disabled,
  onToggleYearMonth,
  onResetToAllYears,
}: MonthlyOccurrenceChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 640, height: 210 });
  const [hovered, setHovered] = useState<{
    group: UtcYearMonthGroup;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    setHovered(null);
  }, [periods]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { maxY, peakMonth, zeroMonths, seriesTotal } = useMemo(() => {
    const rawMax = Math.max(0, ...periods.map((p) => p.count));
    const total = periods.reduce((sum, p) => sum + p.count, 0);
    const peak = periods.reduce<UtcYearMonthGroup | null>(
      (best, curr) => (!best || curr.count > best.count ? curr : best),
      null,
    );
    const zeros = periods.filter((p) => p.count === 0).length;
    return {
      maxY: computeNiceAxisMax(Math.max(4, rawMax), 4),
      peakMonth: peak,
      zeroMonths: zeros,
      seriesTotal: total,
    };
  }, [periods]);

  // 1:1 CSS-pixel SVG geometry fills full card width with crisp native typography
  const width = Math.max(300, size.width);
  const height = Math.max(185, size.height);
  const padLeft = 58;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 42;
  const plotW = Math.max(80, width - padLeft - padRight);
  const plotH = Math.max(80, height - padTop - padBottom);
  const baselineY = padTop + plotH;

  const xForIndex = (index: number) =>
    padLeft + (index * plotW) / Math.max(1, periods.length - 1);
  const yForCount = (count: number) => baselineY - (count / maxY) * plotH;

  const selectedIndex =
    selectedMonth !== null
      ? periods.findIndex((p) => p.year === selectedYear && p.month === selectedMonth)
      : -1;

  const scopeLabel = selectedYear === 'all' ? '2021–2025' : String(selectedYear);

  const periodBadgeLabel =
    selectedYear === 'all'
      ? '2021–2025 (60 mo)'
      : selectedMonth !== null
        ? `${UTC_MONTH_SHORT_NAMES[selectedMonth - 1]} ${selectedYear} (UTC)`
        : `${selectedYear} (12 mo)`;

  const subtitle =
    selectedYear === 'all'
      ? 'Complete 2021–2025 UTC trend · click a point to inspect a month'
      : selectedMonth !== null
        ? `Comparing all 12 UTC months of ${selectedYear} · ${UTC_MONTH_NAMES[selectedMonth - 1]} active (click to deselect)`
        : `Drilled into ${selectedYear} (12 UTC months) · click a month to filter`;

  const ariaSummary =
    peakMonth && seriesTotal > 0
      ? `Monthly UTC earthquake occurrence across ${periods.length} calendar months totaling ${seriesTotal.toLocaleString()} events. Peak month: ${peakMonth.monthName} ${peakMonth.year} with ${peakMonth.count.toLocaleString()} events.${zeroMonths > 0 ? ` ${zeroMonths} zero-count months.` : ''}`
      : `Monthly UTC earthquake occurrence across ${periods.length} calendar months totaling 0 events.`;

  const isCompactWidth = width < 420;

  return (
    <Panel
      title="Monthly earthquake occurrence"
      subtitle={subtitle}
      extra={
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {selectedYear !== 'all' && (
            <button
              type="button"
              disabled={disabled}
              onClick={onResetToAllYears}
              aria-label="Return to full 2021–2025 study period view"
              className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              ← All years (2021–2025)
            </button>
          )}
          <span className="rounded bg-teal-50 px-2 py-1 text-xs font-medium tabular-nums text-teal-800">
            {periodBadgeLabel}
          </span>
        </div>
      }
    >
      <div className="relative overflow-hidden px-4 pb-2.5">
        <div ref={containerRef} className="h-[210px] w-full">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            width={width}
            height={height}
            className="block h-full w-full"
            role="img"
            aria-label={ariaSummary}
            onMouseLeave={() => setHovered(null)}
          >
            <text
              transform={`translate(14 ${padTop + plotH / 2}) rotate(-90)`}
              textAnchor="middle"
              fontSize="12"
              fontWeight="500"
              fill="#475569"
            >
              Number of Earthquakes
            </text>
            <defs>
              <linearGradient id="monthlyArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f766e" stopOpacity=".16" />
                <stop offset="100%" stopColor="#0f766e" stopOpacity=".01" />
              </linearGradient>
            </defs>

            {[0, 1, 2, 3, 4].map((n) => {
              const y = padTop + (n * plotH) / 4;
              return (
                <g key={n}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={padLeft + plotW}
                    y2={y}
                    stroke="#e8edf1"
                    strokeDasharray="3 4"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="#64748b"
                  >
                    {Math.round((maxY * (4 - n)) / 4).toLocaleString()}
                  </text>
                </g>
              );
            })}

            <line
              x1={padLeft}
              y1={baselineY}
              x2={padLeft + plotW}
              y2={baselineY}
              stroke="#cbd5e1"
              strokeWidth="1"
            />

            {periods.length > 0 && (
              <>
                <path
                  d={`M${padLeft},${baselineY} ${periods
                    .map((p, i) => `L${xForIndex(i)},${yForCount(p.count)}`)
                    .join(' ')} L${padLeft + plotW},${baselineY}Z`}
                  fill="url(#monthlyArea)"
                />
                <polyline
                  points={periods
                    .map((p, i) => `${xForIndex(i)},${yForCount(p.count)}`)
                    .join(' ')}
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  opacity={selectedMonth !== null ? 0.65 : 1}
                />
              </>
            )}

            {selectedIndex >= 0 && (
              <line
                x1={xForIndex(selectedIndex)}
                y1={padTop}
                x2={xForIndex(selectedIndex)}
                y2={baselineY}
                stroke="#142D4E"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                opacity="0.7"
                pointerEvents="none"
              />
            )}

            {hovered && (
              <line
                x1={hovered.x}
                y1={padTop}
                x2={hovered.x}
                y2={baselineY}
                stroke="#0f766e"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                opacity="0.6"
                pointerEvents="none"
              />
            )}

            {periods.map((p, i) => {
              const cx = xForIndex(i);
              const cy = yForCount(p.count);
              const isSelected = selectedYear === p.year && selectedMonth === p.month;
              const isHovered = hovered?.group.yearMonth === p.yearMonth;
              const share =
                seriesTotal > 0 ? ((p.count / seriesTotal) * 100).toFixed(1) : '0.0';
              return (
                <g key={p.yearMonth}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 6 : isHovered ? 5.2 : selectedYear === 'all' ? 3.2 : 4.2}
                    fill={isSelected ? '#142D4E' : '#0f766e'}
                    opacity={
                      selectedMonth !== null && !isSelected && !isHovered ? 0.45 : 1
                    }
                    stroke="#ffffff"
                    strokeWidth={isHovered || isSelected ? 1.8 : 0.75}
                    className={disabled ? 'cursor-default' : 'cursor-pointer'}
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-pressed={isSelected}
                    aria-label={`${p.monthName} ${p.year} (UTC): ${p.count.toLocaleString()} recorded earthquakes (${share}% of ${seriesTotal.toLocaleString()} in ${scopeLabel}). ${
                      isSelected
                        ? 'Currently selected. Activate to deselect month.'
                        : 'Activate to filter to this month.'
                    }`}
                    onMouseEnter={() => setHovered({ group: p, x: cx, y: cy })}
                    onFocus={() => setHovered({ group: p, x: cx, y: cy })}
                    onBlur={() => setHovered(null)}
                    onClick={() => {
                      if (!disabled) onToggleYearMonth(p.year, p.month);
                    }}
                    onKeyDown={(e) => {
                      if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onToggleYearMonth(p.year, p.month);
                      }
                    }}
                  >
                    <title>{`${p.monthName} ${p.year} (UTC): ${p.count.toLocaleString()} earthquakes (${share}% of ${seriesTotal.toLocaleString()} in ${scopeLabel})`}</title>
                  </circle>
                </g>
              );
            })}

            {periods
              .filter((p) =>
                selectedYear === 'all'
                  ? p.month === 1
                  : isCompactWidth
                    ? p.month % 2 === 1
                    : true,
              )
              .map((p) => {
                const idx = periods.indexOf(p);
                const isSelectedLabel =
                  selectedYear === p.year && selectedMonth === p.month;
                return (
                  <text
                    key={p.yearMonth}
                    x={xForIndex(idx)}
                    y={baselineY + 18}
                    textAnchor="middle"
                    fontSize="12"
                    fill={isSelectedLabel ? '#142D4E' : '#475569'}
                    fontWeight={isSelectedLabel ? '700' : '500'}
                  >
                    {selectedYear === 'all' ? p.year : p.shortMonthName}
                  </text>
                );
              })}

            <text
              x={padLeft + plotW / 2}
              y={height - 4}
              textAnchor="middle"
              fontSize="12"
              fontWeight="500"
              fill="#475569"
            >
              {selectedYear === 'all'
                ? 'Month and Year (UTC · 2021–2025)'
                : `Calendar Month (UTC · ${selectedYear})`}
            </text>
          </svg>
        </div>

        {hovered && (
          <div
            role="tooltip"
            className="pointer-events-none absolute top-1 right-4 z-10 max-w-[min(265px,calc(100%-2rem))] rounded-md border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs shadow-md"
          >
            <div className="font-semibold text-[#142D4E]">
              {hovered.group.monthName} {hovered.group.year} (UTC)
            </div>
            <div className="tabular-nums text-slate-700">
              <b>{hovered.group.count.toLocaleString()}</b>{' '}
              {hovered.group.count === 1 ? 'earthquake' : 'earthquakes'}
              <span className="ml-1 text-slate-500">
                (
                {seriesTotal > 0
                  ? `${((hovered.group.count / seriesTotal) * 100).toFixed(1)}% of ${seriesTotal.toLocaleString()} in ${scopeLabel}`
                  : '0.0%'}
                )
              </span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-teal-700">
              {selectedYear === hovered.group.year &&
              selectedMonth === hovered.group.month
                ? 'Active filter · click to deselect'
                : 'Click to filter this UTC month'}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
});
