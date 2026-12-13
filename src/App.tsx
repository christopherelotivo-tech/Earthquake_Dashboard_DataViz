import { ActiveFiltersBar } from '@/components/ActiveFiltersBar';
import { Icon, Panel } from '@/components/DashboardPrimitives';
import { EpicenterMap } from '@/components/EpicenterMap';
import { MagnitudeDepthScatterPlot } from '@/components/MagnitudeDepthScatterPlot';
import { MagnitudeGroupBarChart } from '@/components/MagnitudeGroupBarChart';
import { MonthlyActivityHeatmap } from '@/components/MonthlyActivityHeatmap';
import { MonthlyOccurrenceChart } from '@/components/MonthlyOccurrenceChart';
import {
  EarthquakeDataProvider,
  useEarthquakeData,
} from '@/context/EarthquakeDataContext';
import {
  DEPTH_GROUPS,
  MAGNITUDE_GROUPS,
  STUDY_YEARS,
  UTC_MONTH_SHORT_NAMES,
  type DepthGroupKey,
  type MagnitudeGroupKey,
} from '@/types/earthquake';
import { CONTROL_CLASS } from '@/utils/formatters';

function DashboardContent() {
  const {
    allRecords,
    filteredRecords,
    filters,
    hasActiveFilters,
    resetVersion,
    kpis,
    lineChartContextGroups,
    heatmapContextGroups,
    magnitudeContextGroups,
    selectedEvent,
    isLoading,
    error,
    setYear,
    toggleYear,
    setMonth,
    toggleYearMonth,
    setMagnitude,
    toggleMagnitude,
    setDepth,
    selectEvent,
    clearSelectedEvent,
    resetFilters,
    reload,
  } = useEarthquakeData();

  const kpiCards = [
    {
      label: 'Total recorded earthquakes',
      value: isLoading ? '…' : error ? '—' : kpis.totalEarthquakes.toLocaleString(),
      suffix: '',
      note: isLoading
        ? 'Loading USGS dataset…'
        : error
          ? 'Dataset unavailable'
          : hasActiveFilters
            ? `Matching active filters (of ${allRecords.length.toLocaleString()})`
            : 'Unique USGS records (4.5+)',
      icon: 'activity',
    },
    {
      label: 'Maximum magnitude',
      value: isLoading
        ? '…'
        : kpis.maxMagnitude !== null
          ? kpis.maxMagnitude.toFixed(1)
          : '—',
      suffix: '',
      note: isLoading
        ? 'Loading USGS dataset…'
        : error
          ? 'Dataset unavailable'
          : kpis.maxMagnitude !== null
            ? 'Mixed magnitude types (mb, mww, mwr)'
            : 'No matching records',
      icon: 'activity',
    },
    {
      label: 'Average depth',
      value: isLoading
        ? '…'
        : kpis.averageDepthKm !== null
          ? kpis.averageDepthKm.toFixed(2)
          : '—',
      suffix: !isLoading && kpis.averageDepthKm !== null ? 'km' : '',
      note: isLoading
        ? 'Loading USGS dataset…'
        : error
          ? 'Dataset unavailable'
          : kpis.averageDepthKm !== null
            ? 'Mean focal depth in selection'
            : 'No matching records',
      icon: 'down',
    },
    {
      label: 'Data coverage',
      value: kpis.dataCoverage,
      suffix: '',
      note: `Fixed study period · view: ${
        filters.month === null ? '' : `${UTC_MONTH_SHORT_NAMES[filters.month - 1]} `
      }${filters.year === 'all' ? 'all years (UTC)' : `${filters.year} (UTC)`}`,
      icon: 'calendar',
    },
  ];

  const controlsDisabled = isLoading || Boolean(error);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F1F5F9] font-sans text-[#1E293B]">
      <header className="border-b border-slate-200 bg-white px-4 py-3.5 sm:px-5">
        <div className="mx-auto flex max-w-[1880px] flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#142D4E] text-white sm:h-12 sm:w-12">
              <Icon name="activity" className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0">
              <div className="mb-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                <span>Geospatial analytics</span>
                <span aria-hidden="true" className="text-slate-400">
                  /
                </span>
                <span className="text-slate-500">Philippine Region</span>
              </div>
              <h1 className="text-lg font-bold tracking-tight text-[#142D4E] sm:text-xl lg:text-[24px]">
                Philippine Region Earthquake Activity Dashboard
              </h1>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                USGS Historical Catalog <span className="px-1 text-slate-300">|</span>{' '}
                Magnitude 4.5+ <span className="px-1 text-slate-300">|</span> 2021–2025 (UTC)
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-700" />
              Academic Dashboard · Verified USGS CSV
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Source:{' '}
              <a
                className="font-semibold text-[#142D4E] underline-offset-2 hover:text-teal-800 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                href="https://earthquake.usgs.gov/earthquakes/search/"
                target="_blank"
                rel="noreferrer"
              >
                USGS Earthquake Catalog ↗
              </a>
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1880px] space-y-3 p-4 sm:px-5 sm:py-3.5">
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-700"
          >
            <Icon name="info" className="h-4 w-4 text-teal-700" />
            <b>Loading dataset</b>
            <span>
              Reading cleaned USGS earthquake records from{' '}
              <code>public/data/Earthquake_Dataset_2021-2025.csv</code> (UTC)…
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-900"
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <Icon name="info" className="h-4 w-4 text-red-700" />
              <b>Unable to load earthquake dataset</b>
              <span>{error.message}</span>
              {error.details.length > 0 && (
                <span className="text-red-800">({error.details[0]})</span>
              )}
            </div>
            <button
              type="button"
              onClick={reload}
              className="min-h-9 rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-900 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              Retry loading
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-teal-200/80 bg-teal-50/70 px-4 py-2 text-xs text-[#103b38]">
            <Icon name="info" className="h-4 w-4 text-teal-700" />
            <b className="font-semibold">Cleaned USGS dataset loaded</b>
            <span>
              {allRecords.length.toLocaleString()} verified earthquake records (Magnitude
              4.5+, 2021–2025, UTC) within the Philippine study region (4°–22°N, 116°–127°E).
            </span>
          </div>
        )}

        <section
          aria-label="Dashboard filters"
          className="space-y-2.5 rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-[0_1px_3px_rgba(20,45,78,0.04)]"
        >
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.25fr)_auto]">
            <div className="hidden pr-2 pb-1 lg:block">
              <span className="text-sm font-semibold text-[#142D4E]">Explore the data</span>
              <p className="mt-0.5 text-xs text-slate-500">Filters apply to all visuals</p>
            </div>

            <label className="block text-xs font-medium text-slate-600">
              Year (UTC)
              <select
                aria-label="Year"
                disabled={controlsDisabled}
                value={filters.year === 'all' ? 'all' : String(filters.year)}
                onChange={(e) =>
                  setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className={`${CONTROL_CLASS} mt-1.5 w-full`}
              >
                <option value="all">All Years (2021–2025)</option>
                {STUDY_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-slate-600">
              Magnitude group
              <select
                aria-label="Magnitude group"
                disabled={controlsDisabled}
                value={filters.magnitude}
                onChange={(e) =>
                  setMagnitude(e.target.value as 'all' | MagnitudeGroupKey)
                }
                className={`${CONTROL_CLASS} mt-1.5 w-full`}
              >
                <option value="all">All Magnitudes</option>
                {MAGNITUDE_GROUPS.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.label} ({g.rangeLabel})
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-slate-600">
              Depth group
              <select
                aria-label="Depth group"
                disabled={controlsDisabled}
                value={filters.depth}
                onChange={(e) => setDepth(e.target.value as 'all' | DepthGroupKey)}
                className={`${CONTROL_CLASS} mt-1.5 w-full`}
              >
                <option value="all">All Depths</option>
                {DEPTH_GROUPS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.filterLabel}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              disabled={controlsDisabled}
              onClick={resetFilters}
              className={`${CONTROL_CLASS} flex w-full items-center justify-center gap-2 px-4 font-medium sm:col-span-2 lg:col-span-1 lg:w-auto ${
                hasActiveFilters || selectedEvent
                  ? 'border-teal-700/50 bg-teal-50 text-teal-900 hover:bg-teal-100/80'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon name="reset" className="h-4 w-4" />
              Reset filters
            </button>
          </div>

          <ActiveFiltersBar
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            filteredCount={filteredRecords.length}
            totalCount={allRecords.length}
            isLoading={isLoading}
            hasError={Boolean(error)}
            onRemoveYear={() => setYear('all')}
            onRemoveMonth={() => setMonth(null)}
            onRemoveMagnitude={() => setMagnitude('all')}
            onRemoveDepth={() => setDepth('all')}
          />
        </section>

        <section
          aria-label="Summary metrics"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {kpiCards.map((k, i) => (
            <div
              key={k.label}
              className="flex h-full flex-col justify-between rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-[0_1px_3px_rgba(20,45,78,0.04)]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[13px] font-medium text-slate-600">{k.label}</h2>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    i === 1
                      ? 'bg-amber-50 text-amber-700'
                      : i === 2
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-teal-50 text-teal-700'
                  }`}
                >
                  <Icon name={k.icon} className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-1.5 flex items-baseline gap-1.5 text-[28px] leading-tight font-bold tracking-tight tabular-nums text-[#142D4E]">
                <span>{k.value}</span>
                {k.suffix && (
                  <>
                    {' '}
                    <span className="text-sm font-medium text-slate-600">{k.suffix}</span>
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-slate-500">{k.note}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded bg-teal-700" />
            <h2 className="text-sm font-semibold text-[#142D4E]">
              Earthquake activity overview
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="tabular-nums">
              {isLoading
                ? 'Loading events…'
                : `${filteredRecords.length.toLocaleString()} recorded events shown`}
            </span>
            <span aria-hidden="true" className="h-3 border-l border-slate-300" />
            <span>All times in UTC</span>
          </div>
        </div>

        {!isLoading && !error && filteredRecords.length === 0 && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-sm text-slate-800"
          >
            <div className="flex items-center gap-2">
              <Icon name="info" className="h-4 w-4 text-amber-700" />
              <p>
                No earthquake records match the selected filters. Try adjusting or resetting
                your filters.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className={`${CONTROL_CLASS} font-medium text-teal-900 hover:bg-teal-50`}
            >
              Reset filters
            </button>
          </div>
        )}

        <div className="grid min-w-0 items-stretch gap-3 lg:grid-cols-[1.06fr_1fr]">
          <Panel
            title="Earthquake epicenter map"
            subtitle="Spatial distribution across the Philippine region · hover or click any marker"
            className="flex h-full flex-col"
            extra={
              <span className="flex items-center gap-1.5 rounded bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600">
                <Icon name="layers" className="h-3.5 w-3.5" />
                Epicenters
              </span>
            }
          >
            <EpicenterMap
              data={filteredRecords}
              resetKey={resetVersion}
              selectedEvent={selectedEvent}
              onSelectEvent={selectEvent}
              onClearSelectedEvent={clearSelectedEvent}
            />
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-4 py-2 text-xs text-slate-600">
              <b className="mr-1 font-medium text-slate-700">Magnitude:</b>
              {MAGNITUDE_GROUPS.map((g, i) => {
                const isSelected = filters.magnitude === g.key;
                return (
                  <button
                    type="button"
                    key={g.key}
                    disabled={controlsDisabled}
                    aria-pressed={isSelected}
                    onClick={() => toggleMagnitude(g.key)}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isSelected
                        ? 'border-teal-700 bg-teal-50/90 font-semibold text-[#142D4E]'
                        : 'border-transparent hover:bg-slate-100'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        background: g.color,
                        width: 7 + i * 2,
                        height: 7 + i * 2,
                      }}
                      className="shrink-0 rounded-full"
                    />
                    <span className="whitespace-nowrap">
                      {g.label} ({g.rangeLabel})
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-start gap-2 border-t border-slate-100 px-4 py-2.5 text-[12.5px] leading-relaxed text-slate-600">
              <Icon name="info" className="mt-0.5 h-4 w-4 text-slate-500" />
              <p>
                Historical earthquake epicenters only. Earthquake frequency does not directly
                measure disaster risk. This is not an official earthquake hazard or disaster
                risk map.
              </p>
            </div>
          </Panel>

          <div className="grid min-w-0 gap-3">
            <MonthlyOccurrenceChart
              periods={lineChartContextGroups}
              selectedYear={filters.year}
              selectedMonth={filters.month}
              disabled={controlsDisabled}
              onToggleYearMonth={toggleYearMonth}
              onResetToAllYears={() => setYear('all')}
            />
            <MagnitudeGroupBarChart
              magnitudeGroups={magnitudeContextGroups}
              selectedMagnitude={filters.magnitude}
              disabled={controlsDisabled}
              onToggleMagnitude={toggleMagnitude}
            />
          </div>
        </div>

        <div className="grid min-w-0 items-stretch gap-3 lg:grid-cols-[1.06fr_1fr]">
          <MonthlyActivityHeatmap
            heatmapYearMonthGroups={heatmapContextGroups}
            selectedYear={filters.year}
            selectedMonth={filters.month}
            disabled={controlsDisabled}
            onToggleYear={toggleYear}
            onToggleYearMonth={toggleYearMonth}
          />
          <MagnitudeDepthScatterPlot
            data={filteredRecords}
            selectedEvent={selectedEvent}
            onSelectEvent={selectEvent}
            onClearSelectedEvent={clearSelectedEvent}
          />
        </div>

        <footer className="mt-1 flex flex-col justify-between gap-2.5 border-t border-slate-200 pt-3 pb-2 text-xs leading-relaxed text-slate-600 lg:flex-row lg:items-start">
          <div className="space-y-0.5">
            <p>
              <span className="font-semibold text-slate-700">Data Source:</span> United
              States Geological Survey (USGS) Earthquake Catalog
            </p>
            <p>
              Coverage: 2021–2025 <span className="px-1 text-slate-300">|</span> Magnitude
              4.5+ <span className="px-1 text-slate-300">|</span> Time Standard: UTC{' '}
              <span className="px-1 text-slate-300">|</span> Study Bounds: 4°–22°N,
              116°–127°E
            </p>
          </div>
          <div className="space-y-0.5 lg:text-right">
            <p className="font-medium text-slate-700">
              ITD112 – Data Visualization Techniques · Academic and educational purposes only
            </p>
            <p>
              Earthquake frequency does not directly represent disaster risk. Not intended
              for real-time monitoring, official hazard assessment, or earthquake prediction.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <EarthquakeDataProvider>
      <DashboardContent />
    </EarthquakeDataProvider>
  );
}
