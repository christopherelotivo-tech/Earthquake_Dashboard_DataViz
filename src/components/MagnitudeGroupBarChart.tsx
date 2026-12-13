import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Panel } from '@/components/DashboardPrimitives';
import {
  MAGNITUDE_GROUPS,
  type CategoryGroup,
  type MagnitudeGroupKey,
} from '@/types/earthquake';
import { computeNiceAxisMax } from '@/utils/formatters';

interface MagnitudeGroupBarChartProps {
  magnitudeGroups: CategoryGroup<MagnitudeGroupKey>[];
  selectedMagnitude: 'all' | MagnitudeGroupKey;
  disabled: boolean;
  onToggleMagnitude: (key: MagnitudeGroupKey) => void;
}

export const MagnitudeGroupBarChart = memo(function MagnitudeGroupBarChart({
  magnitudeGroups,
  selectedMagnitude,
  disabled,
  onToggleMagnitude,
}: MagnitudeGroupBarChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 640, height: 205 });
  const [hoveredKey, setHoveredKey] = useState<MagnitudeGroupKey | null>(null);

  useEffect(() => {
    setHoveredKey(null);
  }, [magnitudeGroups]);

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

  const { maxY, contextTotal } = useMemo(() => {
    const rawMax = Math.max(0, ...magnitudeGroups.map((g) => g.count));
    const total = magnitudeGroups.reduce((sum, g) => sum + g.count, 0);
    return {
      maxY: computeNiceAxisMax(Math.max(3, rawMax), 3),
      contextTotal: total,
    };
  }, [magnitudeGroups]);

  const hoveredItem = useMemo(() => {
    if (!hoveredKey) return null;
    const idx = MAGNITUDE_GROUPS.findIndex((g) => g.key === hoveredKey);
    if (idx === -1) return null;
    return {
      def: MAGNITUDE_GROUPS[idx],
      count: magnitudeGroups[idx]?.count ?? 0,
    };
  }, [hoveredKey, magnitudeGroups]);

  const selectedDef =
    selectedMagnitude !== 'all'
      ? (MAGNITUDE_GROUPS.find((g) => g.key === selectedMagnitude) ?? null)
      : null;

  const isComparisonContext = Boolean(selectedDef && contextTotal > 0);

  const subtitle =
    isComparisonContext && selectedDef
      ? `Comparing all magnitude groups · ${selectedDef.label} active (click bar to deselect)`
      : 'Zero-based count · click a bar to cross-filter';

  const ariaSummary = magnitudeGroups
    .map(
      (g, i) =>
        `${MAGNITUDE_GROUPS[i].label} (${MAGNITUDE_GROUPS[i].rangeLabel}): ${g.count.toLocaleString()} earthquakes`,
    )
    .join(', ');

  // 1:1 CSS-pixel SVG geometry fills full card width with crisp native typography
  const width = Math.max(300, size.width);
  const height = Math.max(185, size.height);
  const padLeft = 58;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 48;
  const plotW = Math.max(80, width - padLeft - padRight);
  const plotH = Math.max(80, height - padTop - padBottom);
  const baselineY = padTop + plotH;

  const slotW = plotW / Math.max(1, magnitudeGroups.length);
  const barW = Math.max(36, Math.min(86, Math.round(slotW * 0.52)));
  const hitW = Math.max(barW + 18, Math.round(slotW * 0.84));

  return (
    <Panel
      title="Earthquakes by magnitude group"
      subtitle={subtitle}
      extra={
        selectedMagnitude !== 'all' ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onToggleMagnitude(selectedMagnitude)}
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            Clear category ×
          </button>
        ) : (
          <span className="text-xs text-slate-500">USGS · UTC</span>
        )
      }
    >
      <div className="relative overflow-hidden px-4 pb-2.5">
        <div ref={containerRef} className="h-[205px] w-full">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            width={width}
            height={height}
            className="block h-full w-full"
            role="img"
            aria-label={`Earthquakes by magnitude group (zero-based axis): ${ariaSummary}`}
            onMouseLeave={() => setHoveredKey(null)}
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
            {[0, 1, 2, 3].map((n) => {
              const y = padTop + (n * plotH) / 3;
              return (
                <g key={n}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={padLeft + plotW}
                    y2={y}
                    stroke="#e8edf1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="#64748b"
                  >
                    {Math.round((maxY * (3 - n)) / 3).toLocaleString()}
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

            {magnitudeGroups.map((groupItem, i) => {
              const def = MAGNITUDE_GROUPS[i];
              const c = groupItem.count;
              // Strictly proportional bar height (zero height for zero counts; no visual exaggeration).
              const barHeight = c > 0 ? (c / maxY) * plotH : 0;
              const barY = baselineY - barHeight;
              const isSelected = selectedMagnitude === def.key;
              const isHovered = hoveredKey === def.key;
              const share =
                contextTotal > 0 ? ((c / contextTotal) * 100).toFixed(1) : '0.0';
              const centerX = padLeft + slotW * (i + 0.5);

              return (
                <g
                  key={def.key}
                  className={disabled ? 'cursor-default' : 'cursor-pointer'}
                  tabIndex={disabled ? -1 : 0}
                  role="button"
                  aria-label={`${def.label} magnitude (${def.rangeLabel}): ${c.toLocaleString()} recorded earthquakes (${share}% of ${contextTotal.toLocaleString()}). ${
                    isSelected
                      ? 'Currently selected. Activate to deselect.'
                      : 'Activate to filter dashboard by this category.'
                  }`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredKey(def.key)}
                  onFocus={() => setHoveredKey(def.key)}
                  onBlur={() => setHoveredKey(null)}
                  onClick={() => {
                    if (!disabled) onToggleMagnitude(def.key);
                  }}
                  onKeyDown={(e) => {
                    if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onToggleMagnitude(def.key);
                    }
                  }}
                >
                  <title>{`${def.csvCategory}: ${c.toLocaleString()} earthquakes (${share}% of ${contextTotal.toLocaleString()})`}</title>
                  {/* Full-column interaction hit area keeps rare and zero categories effortlessly selectable */}
                  <rect
                    x={centerX - hitW / 2}
                    y={padTop - 16}
                    width={hitW}
                    height={plotH + 56}
                    rx="6"
                    fill={
                      isSelected
                        ? 'rgba(15, 118, 110, 0.06)'
                        : isHovered
                          ? 'rgba(15, 118, 110, 0.03)'
                          : 'transparent'
                    }
                    stroke={isSelected ? 'rgba(15, 118, 110, 0.32)' : 'none'}
                    strokeWidth="1"
                  />
                  {barHeight > 0 && (
                    <rect
                      data-bar-key={def.key}
                      x={centerX - barW / 2}
                      y={barY}
                      width={barW}
                      height={barHeight}
                      rx={barHeight >= 4 ? '4' : '0.5'}
                      fill={def.color}
                      opacity={
                        selectedMagnitude !== 'all' && !isSelected
                          ? isHovered
                            ? 0.65
                            : 0.3
                          : isHovered
                            ? 0.92
                            : 1
                      }
                      stroke={isSelected || isHovered ? '#142D4E' : 'none'}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                  )}
                  <text
                    x={centerX}
                    y={Math.min(baselineY - 8, barY - 7)}
                    textAnchor="middle"
                    fill={
                      selectedMagnitude !== 'all' && !isSelected ? '#64748b' : '#1e293b'
                    }
                    fontSize="12.5"
                    fontWeight={isSelected ? '700' : '600'}
                  >
                    {c.toLocaleString()}
                  </text>
                  <text
                    x={centerX}
                    y={baselineY + 18}
                    textAnchor="middle"
                    fill={isSelected ? '#142D4E' : '#334155'}
                    fontSize="12.5"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {def.label}
                  </text>
                  <text
                    x={centerX}
                    y={baselineY + 34}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="11.5"
                  >
                    {def.rangeLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {hoveredItem && (
          <div
            role="tooltip"
            className="pointer-events-none absolute top-1 right-4 z-10 max-w-[min(265px,calc(100%-2rem))] rounded-md border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs shadow-md"
          >
            <div className="flex items-center gap-1.5 font-semibold text-[#142D4E]">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: hoveredItem.def.color }}
              />
              {hoveredItem.def.csvCategory}
            </div>
            <div className="tabular-nums text-slate-700">
              <b>{hoveredItem.count.toLocaleString()}</b>{' '}
              {hoveredItem.count === 1 ? 'earthquake' : 'earthquakes'}
              <span className="ml-1 text-slate-500">
                (
                {contextTotal > 0
                  ? `${((hoveredItem.count / contextTotal) * 100).toFixed(1)}% of ${contextTotal.toLocaleString()} ${
                      isComparisonContext ? 'across all magnitudes' : 'in selection'
                    }`
                  : '0.0%'}
                )
              </span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-teal-700">
              {selectedMagnitude === hoveredItem.def.key
                ? 'Active filter · click to deselect'
                : 'Click to filter this magnitude group'}
            </div>
          </div>
        )}

        <p className="mt-0.5 text-center text-xs font-medium text-slate-600">
          Magnitude Group
        </p>
      </div>
    </Panel>
  );
});
