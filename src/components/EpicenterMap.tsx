import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { Icon } from '@/components/DashboardPrimitives';
import { getMagnitudeGroupIndex } from '@/data/earthquakeAnalytics';
import { formatUtcTimestampDisplay } from '@/data/earthquakeLoader';
import type { EarthquakeRecord } from '@/types/earthquake';
import { formatDepth } from '@/utils/formatters';
import {
  buildCartoPositronTileUrl,
  buildMarkerTooltipHtml,
  CARTO_ATTRIBUTION,
  DEFAULT_CENTER,
  FALLBACK_LAND_POLYGONS,
  MARKER_STYLES,
  MAX_PAN_BOUNDS,
  resolveCartoApiKey,
  STUDY_BOUNDS,
} from '@/utils/mapUtils';

function EventDetail({ event, close }: { event: EarthquakeRecord; close: () => void }) {
  return (
    <div
      className="absolute right-3 bottom-8 left-14 z-[500] max-h-[calc(100%-3.5rem)] overflow-y-auto rounded-lg border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-xs sm:left-auto sm:w-76"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold tracking-wide text-teal-700">
          USGS · {event.Earthquake_ID}
        </span>
        <button
          type="button"
          className="-mt-1.5 -mr-1.5 flex h-8 w-8 items-center justify-center rounded text-base text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          aria-label="Close event details"
          onClick={close}
        >
          ×
        </button>
      </div>
      <p className="mt-0.5 text-sm font-semibold text-[#142D4E]">{event.Location}</p>
      <p className="mt-0.5 text-xs text-slate-600">
        {formatUtcTimestampDisplay(event.Date_Time_UTC)}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
        <b className="text-slate-900">
          M {event.Magnitude.toFixed(1)} ({event.Magnitude_Type})
        </b>
        <span className="text-slate-700">Depth {formatDepth(event.Depth_km)}</span>
      </div>
      <p className="mt-1.5 text-xs text-slate-600">
        {event.Magnitude_Category} · {event.Depth_Category}
      </p>
      <p className="mt-1 text-xs tabular-nums text-slate-600">
        Lat {event.Latitude.toFixed(3)}°N · Lon {event.Longitude.toFixed(3)}°E
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500">
        {event.Location_Label} · Highlighted on scatter plot
      </p>
    </div>
  );
}

/**
 * Imperatively renders all earthquake epicenters onto a single Leaflet Canvas
 * layer so all 2,121 points pan and zoom smoothly without 2,121 React DOM nodes.
 */
function EarthquakeCanvasLayer({
  data,
  selectedId,
  onSelect,
}: {
  data: EarthquakeRecord[];
  selectedId: string | null;
  onSelect: (earthquakeId: string) => void;
}) {
  const map = useMap();
  const canvasRendererRef = useRef<L.Canvas | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const orderedData = useMemo(
    () => [...data].sort((a, b) => a.Magnitude - b.Magnitude),
    [data],
  );

  useEffect(() => {
    const renderer = L.canvas({ padding: 0.5 });
    const group = L.layerGroup().addTo(map);
    canvasRendererRef.current = renderer;
    layerGroupRef.current = group;

    return () => {
      group.clearLayers();
      group.removeFrom(map);
      renderer.remove();
      layerGroupRef.current = null;
      canvasRendererRef.current = null;
    };
  }, [map]);

  useEffect(() => {
    const group = layerGroupRef.current;
    const renderer = canvasRendererRef.current;
    if (!group || !renderer) return;

    group.clearLayers();

    let selectedEvent: EarthquakeRecord | null = null;

    for (const event of orderedData) {
      const isSelected = event.Earthquake_ID === selectedId;
      if (isSelected) {
        selectedEvent = event;
        continue;
      }

      const gIdx = getMagnitudeGroupIndex(event);
      const style = MARKER_STYLES[gIdx];

      const marker = L.circleMarker([event.Latitude, event.Longitude], {
        renderer,
        radius: style.radius,
        fillColor: style.color,
        fillOpacity: selectedId ? Math.max(0.25, style.fillOpacity * 0.6) : style.fillOpacity,
        color: '#ffffff',
        weight: 0.75,
        opacity: selectedId ? 0.55 : 0.85,
      });

      marker.bindTooltip(buildMarkerTooltipHtml(event), {
        direction: 'auto',
        offset: [0, -style.radius - 2],
        opacity: 0.98,
        className: 'eq-map-tooltip',
      });

      marker.on('click', () => {
        onSelect(event.Earthquake_ID);
      });

      marker.addTo(group);
    }

    // Draw selected event last so it renders cleanly above dense marker clusters.
    if (selectedEvent) {
      const gIdx = getMagnitudeGroupIndex(selectedEvent);
      const style = MARKER_STYLES[gIdx];
      const highlight = L.circleMarker(
        [selectedEvent.Latitude, selectedEvent.Longitude],
        {
          renderer,
          radius: style.radius + 3.2,
          fillColor: style.color,
          fillOpacity: 1,
          color: '#142D4E',
          weight: 2.5,
          opacity: 1,
        },
      );

      highlight.bindTooltip(buildMarkerTooltipHtml(selectedEvent), {
        direction: 'auto',
        offset: [0, -style.radius - 4],
        opacity: 0.98,
        className: 'eq-map-tooltip',
      });

      highlight.on('click', () => {
        onSelect(selectedEvent.Earthquake_ID);
      });

      highlight.addTo(group);

      const latLng = L.latLng(selectedEvent.Latitude, selectedEvent.Longitude);
      if (!map.getBounds().contains(latLng)) {
        map.panTo(latLng, { animate: true });
      }
    }
  }, [map, orderedData, selectedId, onSelect]);

  return null;
}

/**
 * Draws the study bounding box (4°–22°N, 116°–127°E) and, if the CARTO API key
 * is missing/invalid or network tiles fail to load, a clean offline fallback
 * archipelago overlay.
 */
function StudyReferenceOverlay({
  showOfflineLand,
  includeAttribution,
}: {
  showOfflineLand: boolean;
  includeAttribution: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    const group = L.layerGroup().addTo(map);

    if (showOfflineLand) {
      for (const coords of FALLBACK_LAND_POLYGONS) {
        L.polygon(coords, {
          color: '#bacbc9',
          weight: 1,
          fillColor: '#fafbf9',
          fillOpacity: 1,
          interactive: false,
        }).addTo(group);
      }
    }

    L.rectangle(STUDY_BOUNDS, {
      color: '#64748b',
      weight: 1,
      dashArray: '4 4',
      fill: false,
      opacity: 0.45,
      interactive: false,
      attribution: includeAttribution ? CARTO_ATTRIBUTION : undefined,
    }).addTo(group);

    return () => {
      group.clearLayers();
      group.removeFrom(map);
    };
  }, [map, showOfflineLand, includeAttribution]);

  return null;
}

/**
 * Exposes Leaflet zoom/reset controls, invalidates size on responsive resize,
 * and fits the Philippine study bounds cleanly on init and reset.
 */
function MapViewController({
  resetTrigger,
  onRegisterMap,
}: {
  resetTrigger: number;
  onRegisterMap: (map: L.Map | null) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onRegisterMap(map);
    return () => onRegisterMap(null);
  }, [map, onRegisterMap]);

  useEffect(() => {
    const container = map.getContainer();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    map.invalidateSize({ animate: false });
    map.fitBounds(STUDY_BOUNDS, { padding: [4, 4], animate: false });
  }, [map, resetTrigger]);

  return null;
}

interface EpicenterMapProps {
  data: EarthquakeRecord[];
  resetKey: number;
  selectedEvent: EarthquakeRecord | null;
  onSelectEvent: (earthquakeId: string | null) => void;
  onClearSelectedEvent: () => void;
}

export const EpicenterMap = memo(function EpicenterMap({
  data,
  resetKey,
  selectedEvent,
  onSelectEvent,
  onClearSelectedEvent,
}: EpicenterMapProps) {
  const [localResetCount, setLocalResetCount] = useState(0);
  const [tilesLoaded, setTilesLoaded] = useState(0);
  const [tileErrors, setTileErrors] = useState(0);
  const mapRef = useRef<L.Map | null>(null);

  const registerMap = useCallback((instance: L.Map | null) => {
    mapRef.current = instance;
  }, []);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleResetView = () => {
    onClearSelectedEvent();
    setLocalResetCount((c) => c + 1);
  };

  const cartoApiKey = resolveCartoApiKey(import.meta.env.VITE_CARTO_API_KEY);
  const cartoTileUrl = cartoApiKey ? buildCartoPositronTileUrl(cartoApiKey) : null;

  useEffect(() => {
    setTilesLoaded(0);
    setTileErrors(0);
  }, [cartoTileUrl]);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClearSelectedEvent();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent, onClearSelectedEvent]);

  const tileEventHandlers = useMemo(
    () => ({
      tileload: () => setTilesLoaded((n) => n + 1),
      tileerror: () => setTileErrors((n) => n + 1),
    }),
    [],
  );

  const missingApiKey = !cartoTileUrl;
  const tilesUnavailable = Boolean(cartoTileUrl) && tileErrors > 0 && tilesLoaded === 0;
  const showOfflineFallback = missingApiKey || tilesUnavailable;
  const isBrowser = typeof window !== 'undefined';

  return (
    <div
      className="relative mx-4 mt-1 flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-[#eaf0f3] sm:min-h-[390px] lg:min-h-[445px]"
      role="region"
      aria-label={`Interactive geographic epicenter map of the Philippine region displaying ${data.length.toLocaleString()} recorded earthquakes (4°–22°N, 116°–127°E).`}
    >
      <div className="relative h-full w-full flex-1">
        {isBrowser ? (
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={5}
            minZoom={4}
            maxZoom={12}
            zoomSnap={1}
            zoomDelta={1}
            preferCanvas={true}
            zoomControl={false}
            maxBounds={MAX_PAN_BOUNDS}
            maxBoundsViscosity={0.75}
            className="absolute inset-0 h-full w-full"
          >
            {cartoTileUrl && (
              <TileLayer
                key={cartoTileUrl}
                url={cartoTileUrl}
                subdomains="abcd"
                maxZoom={19}
                attribution={CARTO_ATTRIBUTION}
                eventHandlers={tileEventHandlers}
              />
            )}
            <StudyReferenceOverlay
              showOfflineLand={showOfflineFallback}
              includeAttribution={missingApiKey}
            />
            <EarthquakeCanvasLayer
              data={data}
              selectedId={selectedEvent?.Earthquake_ID ?? null}
              onSelect={onSelectEvent}
            />
            <MapViewController
              resetTrigger={resetKey + localResetCount}
              onRegisterMap={registerMap}
            />
          </MapContainer>
        ) : (
          <div className="flex h-full min-h-[290px] w-full items-center justify-center text-xs text-slate-600">
            Philippine region geographic map ({data.length.toLocaleString()} epicenters)
          </div>
        )}
      </div>

      {/* Floating zoom + reset view controls */}
      <div className="absolute top-3 left-3 z-[500] flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          aria-label="Zoom in"
          onClick={handleZoomIn}
          className="flex h-9 w-9 items-center justify-center border-b border-slate-200 text-lg font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={handleZoomOut}
          className="flex h-9 w-9 items-center justify-center text-lg font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
        >
          −
        </button>
        <button
          type="button"
          aria-label="Reset map view"
          title="Reset map view to Philippine study region"
          onClick={handleResetView}
          className="flex h-9 w-9 items-center justify-center border-t border-slate-200 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
        >
          <Icon name="globe" className="h-4 w-4" />
        </button>
      </div>

      <span className="pointer-events-none absolute top-3 right-3 z-[500] rounded-md border border-slate-200/80 bg-white/95 px-2.5 py-1 text-xs font-medium tabular-nums text-slate-600 shadow-xs">
        4°–22°N · 116°–127°E
      </span>

      {data.length === 0 && (
        <div
          role="status"
          className="pointer-events-none absolute top-12 right-3 z-[500] max-w-[230px] rounded-md border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs text-slate-700 shadow-sm"
        >
          0 earthquake markers match the active filters.
        </div>
      )}

      {showOfflineFallback && (
        <div
          role="status"
          className="pointer-events-none absolute bottom-7 left-3 z-[500] max-w-[calc(100%-1.5rem)] rounded border border-amber-200 bg-amber-50/95 px-2 py-1 text-[11px] font-medium text-amber-900 shadow-xs"
        >
          {missingApiKey
            ? 'CARTO API key not configured (VITE_CARTO_API_KEY) — showing offline reference map'
            : 'CARTO basemap unavailable (check network or VITE_CARTO_API_KEY) — showing offline reference map'}
        </div>
      )}

      {selectedEvent && (
        <EventDetail event={selectedEvent} close={onClearSelectedEvent} />
      )}
    </div>
  );
});
