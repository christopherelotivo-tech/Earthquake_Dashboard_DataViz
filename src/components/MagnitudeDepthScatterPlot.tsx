import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Panel } from '@/components/DashboardPrimitives';
import { getMagnitudeGroupIndex } from '@/data/earthquakeAnalytics';
import { formatUtcTimestampDisplay } from '@/data/earthquakeLoader';
import { MAGNITUDE_GROUPS, type EarthquakeRecord } from '@/types/earthquake';
import { formatDepth, formatEventText } from '@/utils/formatters';

const MIN_MAG = 4.5;
const MAX_MAG = 8.0; // Accommodates real max magnitude 7.6 with clean right padding
const MIN_DEPTH = 0;
const MAX_DEPTH = 800; // Accommodates real max depth 639.503 km with clean downward margin
const MAG_TICKS = [4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0] as const;
const DEPTH_TICKS = [0, 200, 400, 600, 800] as const;

const POINT_STYLES = [
  { color: MAGNITUDE_GROUPS[0].color, radius: 2.9, alpha: 0.36 }, // Light
  { color: MAGNITUDE_GROUPS[1].color, radius: 3.9, alpha: 0.56 }, // Moderate
  { color: MAGNITUDE_GROUPS[2].color, radius: 5.2, alpha: 0.82 }, // Strong
  { color: MAGNITUDE_GROUPS[3].color, radius: 6.6, alpha: 0.95 }, // Major
] as const;

interface ProjectedPoint {
  record: EarthquakeRecord;
  x: number;
  y: number;
  gIdx: number;
}

interface MagnitudeDepthScatterPlotProps {
  data: EarthquakeRecord[];
  selectedEvent: EarthquakeRecord | null;
  onSelectEvent: (earthquakeId: string | null) => void;
  onClearSelectedEvent: () => void;
}

export const MagnitudeDepthScatterPlot = memo(function MagnitudeDepthScatterPlot({
  data,
  selectedEvent,
  onSelectEvent,
  onClearSelectedEvent,
}: MagnitudeDepthScatterPlotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const projectedRef = useRef<ProjectedPoint[]>([]);

  const [size, setSize] = useState({ width: 560, height: 265 });
  const [hovered, setHovered] = useState<EarthquakeRecord | null>(null);

  // Sort ascending by magnitude so rarer Strong/Major events render visibly on top.
  const orderedData = useMemo(
    () => [...data].sort((a, b) => a.Magnitude - b.Magnitude),
    [data],
  );

  // Clear transient hover whenever filtered records change so stale info never shows.
  useEffect(() => {
    setHovered(null);
  }, [data]);

  // Keep canvas resolution synced to container width at crisp HiDPI.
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

  const activeEvent = hovered ?? selectedEvent;
  const isShowingPinned = !hovered && Boolean(selectedEvent);

  // Position tooltip away from high-magnitude right-edge points (e.g., M 7.6).
  const anchorTooltipLeft = Boolean(activeEvent && activeEvent.Magnitude >= 6.2);

  // Draw axes, dashed gridlines, and all Canvas scatter points (no 2,121 SVG DOM nodes).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const { width, height } = size;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const padLeft = 56;
    const padRight = 18;
    const padTop = 14;
    const padBottom = 42;
    const plotW = Math.max(40, width - padLeft - padRight);
    const plotH = Math.max(40, height - padTop - padBottom);

    const xOf = (mag: number) =>
      padLeft + ((mag - MIN_MAG) / (MAX_MAG - MIN_MAG)) * plotW;
    const yOf = (depth: number) =>
      padTop + ((depth - MIN_DEPTH) / (MAX_DEPTH - MIN_DEPTH)) * plotH;

    // Horizontal depth gridlines (depth increases downward from 0 to 800 km)
    ctx.font = '12px Inter, "Segoe UI", sans-serif';
    ctx.textBaseline = 'middle';
    for (const depth of DEPTH_TICKS) {
      const y = yOf(depth);
      ctx.beginPath();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.fillText(String(depth), padLeft - 8, y);
    }

    // Subtle vertical magnitude gridlines + X-axis labels
    for (const mag of MAG_TICKS) {
      const x = xOf(mag);
      ctx.beginPath();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1;
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(mag.toFixed(1), x, padTop + plotH + 6);
    }

    // Solid bottom and left axis lines
    ctx.beginPath();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.stroke();

    // Axis titles
    ctx.fillStyle = '#475569';
    ctx.font = '500 12px Inter, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Earthquake Magnitude', padLeft + plotW / 2, height - 3);

    ctx.save();
    ctx.translate(14, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Depth (km ↓)', 0, 0);
    ctx.restore();

    // Plot all individual records on Canvas and cache projected coords for hit-testing
    const projected: ProjectedPoint[] = new Array(orderedData.length);
    const hasSelected = Boolean(selectedEvent);

    for (let i = 0; i < orderedData.length; i++) {
      const record = orderedData[i];
      const x = xOf(record.Magnitude);
      const y = yOf(record.Depth_km);
      const gIdx = getMagnitudeGroupIndex(record);
      projected[i] = { record, x, y, gIdx };

      const style = POINT_STYLES[gIdx];
      ctx.beginPath();
      ctx.arc(x, y, style.radius, 0, Math.PI * 2);
      ctx.globalAlpha = hasSelected ? style.alpha * 0.55 : style.alpha;
      ctx.fillStyle = style.color;
      ctx.fill();

      if (gIdx >= 2) {
        ctx.globalAlpha = hasSelected ? 0.5 : 0.85;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    projectedRef.current = projected;

    // Highlight selected (synced with map) and/or hovered point clearly on top
    const drawHighlight = (
      event: EarthquakeRecord,
      ringColor: string,
      drawCrosshair: boolean,
    ) => {
      const ax = xOf(event.Magnitude);
      const ay = yOf(event.Depth_km);
      const gIdx = getMagnitudeGroupIndex(event);
      const style = POINT_STYLES[gIdx];

      if (drawCrosshair) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(20, 45, 78, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ax, padTop);
        ctx.lineTo(ax, padTop + plotH);
        ctx.moveTo(padLeft, ay);
        ctx.lineTo(padLeft + plotW, ay);
        ctx.stroke();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(ax, ay, style.radius + 3.2, 0, Math.PI * 2);
      ctx.fillStyle = style.color;
      ctx.fill();
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };

    if (selectedEvent) {
      drawHighlight(selectedEvent, '#142D4E', true);
    }
    if (hovered && hovered.Earthquake_ID !== selectedEvent?.Earthquake_ID) {
      drawHighlight(hovered, '#0f766e', false);
    }
  }, [orderedData, size, selectedEvent, hovered]);

  const findNearestPoint = (clientX: number, clientY: number): EarthquakeRecord | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const hitRadiusSq = 13 * 13;
    let best: ProjectedPoint | null = null;
    let bestDistSq = hitRadiusSq;

    // Scan top-to-bottom (strongest plotted markers prioritized on exact overlaps)
    const points = projectedRef.current;
    for (let i = points.length - 1; i >= 0; i--) {
      const pt = points[i];
      const dx = pt.x - px;
      const dy = pt.y - py;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = pt;
      }
    }
    return best ? best.record : null;
  };

  // Build concise accessible summary + notable extreme events (avoiding 2,121 tab stops)
  const summaryStats = useMemo(() => {
    if (data.length === 0) return null;
    let maxMagEvent = data[0];
    let maxDepthEvent = data[0];
    let minMag = data[0].Magnitude;
    let minDepth = data[0].Depth_km;
    for (const e of data) {
      if (e.Magnitude > maxMagEvent.Magnitude) maxMagEvent = e;
      if (e.Depth_km > maxDepthEvent.Depth_km) maxDepthEvent = e;
      if (e.Magnitude < minMag) minMag = e.Magnitude;
      if (e.Depth_km < minDepth) minDepth = e.Depth_km;
    }
    return { maxMagEvent, maxDepthEvent, minMag, minDepth };
  }, [data]);

  const ariaLabel = summaryStats
    ? `Magnitude versus depth scatter plot of ${data.length.toLocaleString()} recorded earthquakes. Magnitude ranges from ${summaryStats.minMag.toFixed(1)} to ${summaryStats.maxMagEvent.Magnitude.toFixed(1)}; depth increases downward from ${summaryStats.minDepth.toFixed(1)} to ${summaryStats.maxDepthEvent.Depth_km.toFixed(1)} kilometers. Strongest event: ${formatEventText(summaryStats.maxMagEvent)}. Deepest event: ${formatEventText(summaryStats.maxDepthEvent)}. Press Enter to cycle and highlight extreme events on both scatter plot and map.`
    : 'Magnitude versus depth scatter plot with 0 earthquakes matching the selected filters.';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!summaryStats) return;
    if (e.key === 'Escape') {
      setHovered(null);
      onClearSelectedEvent();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const nextId =
        selectedEvent?.Earthquake_ID === summaryStats.maxMagEvent.Earthquake_ID
          ? summaryStats.maxDepthEvent.Earthquake_ID
          : summaryStats.maxMagEvent.Earthquake_ID;
      onSelectEvent(nextId);
    }
  };

  return (
    <Panel
      title="Magnitude vs. depth"
      subtitle="Individual earthquake events · depth increases downward · click to inspect"
      className="flex h-full flex-col"
      extra={<span className="text-xs text-slate-500">USGS · UTC</span>}
    >
      <div className="relative flex flex-1 flex-col px-4 pb-3">
        <div
          ref={containerRef}
          className="relative min-h-[255px] w-full flex-1 overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            className="h-full w-full cursor-crosshair rounded focus-visible:outline-2 focus-visible:outline-teal-600"
            role="img"
            tabIndex={0}
            aria-label={ariaLabel}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') {
                setHovered(findNearestPoint(e.clientX, e.clientY));
              }
            }}
            onPointerLeave={() => setHovered(null)}
            onClick={(e) => {
              const hit = findNearestPoint(e.clientX, e.clientY);
              if (hit) {
                onSelectEvent(hit.Earthquake_ID);
              } else if (selectedEvent) {
                onClearSelectedEvent();
              }
            }}
            onKeyDown={handleKeyDown}
          />

          {data.length === 0 && (
            <div
              role="status"
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center"
            >
              <div className="rounded-lg border border-slate-200 bg-white/95 px-4 py-2.5 text-xs text-slate-600 shadow-xs">
                No earthquake records match the selected filters. Try adjusting or resetting
                your filters.
              </div>
            </div>
          )}

          {activeEvent && (
            <div
              role={isShowingPinned ? 'status' : 'tooltip'}
              className={`absolute top-2 z-10 max-w-[min(275px,calc(100%-4rem))] rounded-md border border-slate-200 bg-white/95 p-2.5 text-xs shadow-md backdrop-blur-xs ${
                anchorTooltipLeft ? 'left-14' : 'right-2'
              } ${isShowingPinned ? 'pointer-events-auto' : 'pointer-events-none'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-[#142D4E]">
                  {activeEvent.Location}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="font-mono text-[10px] font-medium text-teal-700">
                    {activeEvent.Earthquake_ID}
                  </span>
                  {isShowingPinned && (
                    <button
                      type="button"
                      onClick={onClearSelectedEvent}
                      aria-label="Dismiss selected earthquake"
                      className="flex h-5 w-5 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {formatUtcTimestampDisplay(activeEvent.Date_Time_UTC)}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 tabular-nums text-slate-800">
                <b>
                  M {activeEvent.Magnitude.toFixed(1)} ({activeEvent.Magnitude_Type})
                </b>
                <span>Depth {formatDepth(activeEvent.Depth_km)}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-600">
                {activeEvent.Magnitude_Category} · {activeEvent.Depth_Category}
              </p>
              {isShowingPinned && (
                <p className="mt-0.5 text-[10px] font-medium text-teal-700">
                  Selected · synchronized with epicenter map
                </p>
              )}
            </div>
          )}
        </div>

        <p className="sr-only">
          {summaryStats
            ? `Showing ${data.length.toLocaleString()} earthquakes. Strongest: M ${summaryStats.maxMagEvent.Magnitude.toFixed(1)} at ${summaryStats.maxMagEvent.Location}. Deepest: ${summaryStats.maxDepthEvent.Depth_km.toFixed(1)} km at ${summaryStats.maxDepthEvent.Location}.`
            : 'No earthquake records match the selected filters.'}
        </p>

        <div className="mt-2 border-t border-slate-100 pt-2">
          <div
            aria-label="Scatter plot magnitude legend"
            className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600"
          >
            <span className="font-medium text-slate-700">Magnitude</span>
            {MAGNITUDE_GROUPS.map((g) => (
              <span key={g.key} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: g.color }}
                />
                {g.label} ({g.rangeLabel})
              </span>
            ))}
          </div>
          <p className="mt-1 text-center text-xs text-slate-600">
            No causation between magnitude and depth is implied.
          </p>
        </div>
      </div>
    </Panel>
  );
});
