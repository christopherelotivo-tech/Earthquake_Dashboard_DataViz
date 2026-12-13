import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  computeKpiSummary,
  filterEarthquakes,
  groupByDepthCategory,
  groupByMagnitudeCategory,
  groupByUtcYear,
  groupByUtcYearMonth,
} from '@/data/earthquakeAnalytics';
import type { EarthquakeDataLoadError } from '@/data/earthquakeLoader';
import { useEarthquakeDataset } from '@/hooks/useEarthquakeDataset';
import {
  DEFAULT_EARTHQUAKE_FILTERS,
  STUDY_YEARS,
  type CategoryGroup,
  type DatasetValidationSummary,
  type DepthGroupKey,
  type EarthquakeFilters,
  type EarthquakeKpiSummary,
  type EarthquakeRecord,
  type MagnitudeGroupKey,
  type UtcYearGroup,
  type UtcYearMonthGroup,
} from '@/types/earthquake';

export interface EarthquakeDataContextValue {
  /** Authoritative full dataset loaded once from public/data/Earthquake_Dataset_2021-2025.csv. */
  allRecords: EarthquakeRecord[];
  /** Records matching all active dashboard filters (UTC year/month, magnitude, depth) via AND logic. */
  filteredRecords: EarthquakeRecord[];
  /** Independent dataset integrity & distribution validation report for allRecords. */
  validation: DatasetValidationSummary | null;
  /** Active filter selections. */
  filters: EarthquakeFilters;
  /** Whether any dropdown or chart filter is currently active. */
  hasActiveFilters: boolean;
  /** Monotonic counter incremented on full Reset Filters to restore map extent & default chart views. */
  resetVersion: number;
  /** Dynamic KPI values computed from filteredRecords. */
  kpis: EarthquakeKpiSummary;
  /** Filtered records grouped by UTC year (2021–2025). */
  utcYearGroups: UtcYearGroup[];
  /** Filtered records grouped by UTC year-month for the active year filter (60 or 12 points). */
  utcYearMonthGroups: UtcYearMonthGroup[];
  /**
   * Line-chart monthly trend series preserving sibling months within the active
   * year/study period when a single month is selected (returns zeros on empty state).
   */
  lineChartContextGroups: UtcYearMonthGroup[];
  /** Filtered records grouped across all 60 UTC year-months (2021–2025). */
  heatmapYearMonthGroups: UtcYearMonthGroup[];
  /**
   * Heatmap matrix preserving all 60 year-month cells for the active magnitude/depth
   * filters so users can switch or deselect periods (returns zeros on empty state).
   */
  heatmapContextGroups: UtcYearMonthGroup[];
  /** Filtered records grouped by canonical magnitude category. */
  magnitudeGroups: CategoryGroup<MagnitudeGroupKey>[];
  /**
   * Magnitude category series preserving sibling categories for the active time/depth
   * filters so users can switch or deselect categories (returns zeros on empty state).
   */
  magnitudeContextGroups: CategoryGroup<MagnitudeGroupKey>[];
  /** Filtered records grouped by canonical depth category. */
  depthGroups: CategoryGroup<DepthGroupKey>[];
  /** Currently inspected earthquake ID shared between Map and Scatter Plot (does not filter dataset). */
  selectedEventId: string | null;
  /** Currently inspected earthquake record, automatically cleared if excluded by active filters. */
  selectedEvent: EarthquakeRecord | null;
  isLoading: boolean;
  error: EarthquakeDataLoadError | null;
  setYear: (year: 'all' | number) => void;
  toggleYear: (year: number) => void;
  setMonth: (month: number | null) => void;
  setYearAndMonth: (year: number, month: number) => void;
  toggleYearMonth: (year: number, month: number) => void;
  setMagnitude: (magnitude: 'all' | MagnitudeGroupKey) => void;
  toggleMagnitude: (magnitude: MagnitudeGroupKey) => void;
  setDepth: (depth: 'all' | DepthGroupKey) => void;
  selectEvent: (earthquakeId: string | null) => void;
  clearSelectedEvent: () => void;
  resetFilters: () => void;
  reload: () => void;
}

const EarthquakeDataContext = createContext<EarthquakeDataContextValue | null>(null);

interface FilterSelectionState {
  filters: EarthquakeFilters;
  /**
   * True when `filters.year` was implied purely by clicking a year-month cell/point
   * from the All Years view, so clicking that same cell/point again restores All Years cleanly.
   */
  implicitYearFromMonth: boolean;
}

const INITIAL_FILTER_STATE: FilterSelectionState = {
  filters: DEFAULT_EARTHQUAKE_FILTERS,
  implicitYearFromMonth: false,
};

export function EarthquakeDataProvider({ children }: { children: ReactNode }) {
  const { records: allRecords, validation, isLoading, error, reload } =
    useEarthquakeDataset();
  const [filterState, setFilterState] = useState<FilterSelectionState>(INITIAL_FILTER_STATE);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [resetVersion, setResetVersion] = useState(0);

  const { filters } = filterState;

  const setYear = useCallback((year: 'all' | number) => {
    setFilterState((prev) => ({
      filters: { ...prev.filters, year, month: null },
      implicitYearFromMonth: false,
    }));
  }, []);

  const toggleYear = useCallback((year: number) => {
    setFilterState((prev) => ({
      filters:
        prev.filters.year === year && prev.filters.month === null
          ? { ...prev.filters, year: 'all', month: null }
          : { ...prev.filters, year, month: null },
      implicitYearFromMonth: false,
    }));
  }, []);

  const setMonth = useCallback((month: number | null) => {
    setFilterState((prev) => ({
      filters: { ...prev.filters, month },
      implicitYearFromMonth: false,
    }));
  }, []);

  const setYearAndMonth = useCallback((year: number, month: number) => {
    setFilterState((prev) => ({
      filters: { ...prev.filters, year, month },
      implicitYearFromMonth:
        prev.filters.year === 'all' ? true : prev.implicitYearFromMonth,
    }));
  }, []);

  const toggleYearMonth = useCallback((year: number, month: number) => {
    setFilterState((prev) => {
      if (prev.filters.year === year && prev.filters.month === month) {
        return {
          filters: prev.implicitYearFromMonth
            ? { ...prev.filters, year: 'all', month: null }
            : { ...prev.filters, month: null },
          implicitYearFromMonth: false,
        };
      }

      return {
        filters: { ...prev.filters, year, month },
        implicitYearFromMonth:
          prev.filters.year === 'all' ? true : prev.implicitYearFromMonth,
      };
    });
  }, []);

  const setMagnitude = useCallback((magnitude: 'all' | MagnitudeGroupKey) => {
    setFilterState((prev) => ({
      ...prev,
      filters: { ...prev.filters, magnitude },
    }));
  }, []);

  const toggleMagnitude = useCallback((magnitude: MagnitudeGroupKey) => {
    setFilterState((prev) => ({
      ...prev,
      filters: {
        ...prev.filters,
        magnitude: prev.filters.magnitude === magnitude ? 'all' : magnitude,
      },
    }));
  }, []);

  const setDepth = useCallback((depth: 'all' | DepthGroupKey) => {
    setFilterState((prev) => ({
      ...prev,
      filters: { ...prev.filters, depth },
    }));
  }, []);

  const selectEvent = useCallback((earthquakeId: string | null) => {
    setSelectedEventId((prev) =>
      earthquakeId !== null && prev === earthquakeId ? null : earthquakeId,
    );
  }, []);

  const clearSelectedEvent = useCallback(() => {
    setSelectedEventId(null);
  }, []);

  const resetFilters = useCallback(() => {
    setFilterState(INITIAL_FILTER_STATE);
    setSelectedEventId(null);
    setResetVersion((v) => v + 1);
  }, []);

  const hasActiveFilters =
    filters.year !== 'all' ||
    filters.month !== null ||
    filters.magnitude !== 'all' ||
    filters.depth !== 'all';

  const filteredRecords = useMemo(
    () => filterEarthquakes(allRecords, filters),
    [allRecords, filters],
  );

  const selectedEvent = useMemo(() => {
    if (!selectedEventId) return null;
    return filteredRecords.find((r) => r.Earthquake_ID === selectedEventId) ?? null;
  }, [filteredRecords, selectedEventId]);

  const kpis = useMemo(() => computeKpiSummary(filteredRecords), [filteredRecords]);

  const utcYearGroups = useMemo(
    () => groupByUtcYear(filteredRecords, STUDY_YEARS),
    [filteredRecords],
  );

  const utcYearMonthGroups = useMemo(() => {
    const activeYears = filters.year === 'all' ? STUDY_YEARS : [filters.year];
    return groupByUtcYearMonth(filteredRecords, activeYears);
  }, [filteredRecords, filters.year]);

  const lineChartContextGroups = useMemo(() => {
    if (filteredRecords.length === 0 || filters.month === null) {
      return utcYearMonthGroups;
    }
    const activeYears = filters.year === 'all' ? STUDY_YEARS : [filters.year];
    const recordsWithoutMonth = filterEarthquakes(allRecords, {
      ...filters,
      month: null,
    });
    return groupByUtcYearMonth(recordsWithoutMonth, activeYears);
  }, [allRecords, filteredRecords.length, filters, utcYearMonthGroups]);

  const heatmapYearMonthGroups = useMemo(
    () => groupByUtcYearMonth(filteredRecords, STUDY_YEARS),
    [filteredRecords],
  );

  const heatmapContextGroups = useMemo(() => {
    if (
      filteredRecords.length === 0 ||
      (filters.year === 'all' && filters.month === null)
    ) {
      return heatmapYearMonthGroups;
    }
    const recordsWithoutTime = filterEarthquakes(allRecords, {
      ...filters,
      year: 'all',
      month: null,
    });
    return groupByUtcYearMonth(recordsWithoutTime, STUDY_YEARS);
  }, [allRecords, filteredRecords.length, filters, heatmapYearMonthGroups]);

  const magnitudeGroups = useMemo(
    () => groupByMagnitudeCategory(filteredRecords),
    [filteredRecords],
  );

  const magnitudeContextGroups = useMemo(() => {
    if (filteredRecords.length === 0 || filters.magnitude === 'all') {
      return magnitudeGroups;
    }
    const recordsWithoutMagnitude = filterEarthquakes(allRecords, {
      ...filters,
      magnitude: 'all',
    });
    return groupByMagnitudeCategory(recordsWithoutMagnitude);
  }, [allRecords, filteredRecords.length, filters, magnitudeGroups]);

  const depthGroups = useMemo(
    () => groupByDepthCategory(filteredRecords),
    [filteredRecords],
  );

  const value = useMemo<EarthquakeDataContextValue>(
    () => ({
      allRecords,
      filteredRecords,
      validation,
      filters,
      hasActiveFilters,
      resetVersion,
      kpis,
      utcYearGroups,
      utcYearMonthGroups,
      lineChartContextGroups,
      heatmapYearMonthGroups,
      heatmapContextGroups,
      magnitudeGroups,
      magnitudeContextGroups,
      depthGroups,
      selectedEventId: selectedEvent ? selectedEvent.Earthquake_ID : null,
      selectedEvent,
      isLoading,
      error,
      setYear,
      toggleYear,
      setMonth,
      setYearAndMonth,
      toggleYearMonth,
      setMagnitude,
      toggleMagnitude,
      setDepth,
      selectEvent,
      clearSelectedEvent,
      resetFilters,
      reload,
    }),
    [
      allRecords,
      filteredRecords,
      validation,
      filters,
      hasActiveFilters,
      resetVersion,
      kpis,
      utcYearGroups,
      utcYearMonthGroups,
      lineChartContextGroups,
      heatmapYearMonthGroups,
      heatmapContextGroups,
      magnitudeGroups,
      magnitudeContextGroups,
      depthGroups,
      selectedEvent,
      isLoading,
      error,
      setYear,
      toggleYear,
      setMonth,
      setYearAndMonth,
      toggleYearMonth,
      setMagnitude,
      toggleMagnitude,
      setDepth,
      selectEvent,
      clearSelectedEvent,
      resetFilters,
      reload,
    ],
  );

  return (
    <EarthquakeDataContext.Provider value={value}>
      {children}
    </EarthquakeDataContext.Provider>
  );
}

/** Hook for consuming the single authoritative earthquake dataset and derived metrics. */
export function useEarthquakeData(): EarthquakeDataContextValue {
  const ctx = useContext(EarthquakeDataContext);
  if (!ctx) {
    throw new Error('useEarthquakeData must be used within an EarthquakeDataProvider.');
  }
  return ctx;
}
