/**
 * Core data models and constants for the Philippine Region Earthquake Activity
 * Dashboard (2021–2025). All time-based analytical fields are derived strictly
 * from `Date_Time_UTC` while preserving all 17 original cleaned CSV columns.
 */

export const EXPECTED_CSV_COLUMNS = [
  'Earthquake_ID',
  'Date_Time_PHT',
  'Date_Time_UTC',
  'Date',
  'Year',
  'Month',
  'Month_Name',
  'Day_of_Week',
  'Latitude',
  'Longitude',
  'Depth_km',
  'Magnitude',
  'Magnitude_Type',
  'Location',
  'Location_Label',
  'Magnitude_Category',
  'Depth_Category',
] as const;

export type EarthquakeCsvColumn = (typeof EXPECTED_CSV_COLUMNS)[number];

/** Raw row shape returned by Papa Parse before numeric and UTC normalization. */
export type RawEarthquakeCsvRow = Record<EarthquakeCsvColumn, string>;

export const STUDY_YEARS = [2021, 2022, 2023, 2024, 2025] as const;
export const STUDY_COVERAGE_LABEL = '2021–2025';

export const UTC_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const UTC_MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const GEOGRAPHIC_BOUNDS = {
  minLat: 4,
  maxLat: 22,
  minLon: 116,
  maxLon: 127,
} as const;

export type MagnitudeGroupKey = 'light' | 'moderate' | 'strong' | 'major';
export type DepthGroupKey = 'shallow' | 'intermediate' | 'deep';

export interface MagnitudeGroupDefinition {
  key: MagnitudeGroupKey;
  index: number;
  label: string;
  csvCategory: string;
  rangeLabel: string;
  color: string;
}

export const MAGNITUDE_GROUPS: readonly MagnitudeGroupDefinition[] = [
  {
    key: 'light',
    index: 0,
    label: 'Light',
    csvCategory: 'Light (4.5–4.9)',
    rangeLabel: '4.5–4.9',
    color: '#0F766E',
  },
  {
    key: 'moderate',
    index: 1,
    label: 'Moderate',
    csvCategory: 'Moderate (5.0–5.9)',
    rangeLabel: '5.0–5.9',
    color: '#0072B2',
  },
  {
    key: 'strong',
    index: 2,
    label: 'Strong',
    csvCategory: 'Strong (6.0–6.9)',
    rangeLabel: '6.0–6.9',
    color: '#E69F00',
  },
  {
    key: 'major',
    index: 3,
    label: 'Major',
    csvCategory: 'Major (7.0–7.9)',
    rangeLabel: '7.0+',
    color: '#D55E00',
  },
] as const;

export interface DepthGroupDefinition {
  key: DepthGroupKey;
  label: string;
  csvCategory: string;
  filterLabel: string;
}

export const DEPTH_GROUPS: readonly DepthGroupDefinition[] = [
  {
    key: 'shallow',
    label: 'Shallow',
    csvCategory: 'Shallow (<70 km)',
    filterLabel: 'Shallow (under 70 km)',
  },
  {
    key: 'intermediate',
    label: 'Intermediate',
    csvCategory: 'Intermediate (70–300 km)',
    filterLabel: 'Medium depth (70–300 km)',
  },
  {
    key: 'deep',
    label: 'Deep',
    csvCategory: 'Deep (>300 km)',
    filterLabel: 'Deep (over 300 km)',
  },
] as const;

/**
 * Authoritative normalized earthquake record preserving all 17 original CSV
 * columns alongside analytical fields derived exclusively from `Date_Time_UTC`.
 */
export interface EarthquakeRecord {
  // Original 17 CSV columns (numeric fields parsed to JS numbers)
  Earthquake_ID: string;
  Date_Time_PHT: string;
  Date_Time_UTC: string;
  Date: string;
  Year: number;
  Month: number;
  Month_Name: string;
  Day_of_Week: string;
  Latitude: number;
  Longitude: number;
  Depth_km: number;
  Magnitude: number;
  Magnitude_Type: string;
  Location: string;
  Location_Label: string;
  Magnitude_Category: string;
  Depth_Category: string;

  // Derived strictly from Date_Time_UTC (timezone-independent)
  utcDate: string; // YYYY-MM-DD
  utcYear: number; // e.g., 2021
  utcMonth: number; // 1–12
  utcMonthName: string; // January–December
  utcYearMonth: string; // YYYY-MM
}

export interface EarthquakeFilters {
  /** UTC year filter ('all' or numeric year e.g. 2023). */
  year: 'all' | number;
  /** UTC month filter (null for all months, or 1–12). */
  month: number | null;
  /** Magnitude group filter ('all' or canonical group key). */
  magnitude: 'all' | MagnitudeGroupKey;
  /** Depth group filter ('all' or canonical depth key). */
  depth: 'all' | DepthGroupKey;
}

export const DEFAULT_EARTHQUAKE_FILTERS: EarthquakeFilters = {
  year: 'all',
  month: null,
  magnitude: 'all',
  depth: 'all',
};

export interface MagnitudeRange {
  min: number | null;
  max: number | null;
}

export interface UtcYearGroup {
  year: number;
  count: number;
  records: EarthquakeRecord[];
}

export interface UtcYearMonthGroup {
  year: number;
  month: number; // 1–12
  monthName: string;
  shortMonthName: string;
  yearMonth: string; // YYYY-MM
  count: number;
  records: EarthquakeRecord[];
}

export interface CategoryGroup<K extends string = string> {
  key: K;
  label: string;
  csvCategory: string;
  count: number;
  records: EarthquakeRecord[];
}

export interface LocationLabelCount {
  locationLabel: string;
  count: number;
}

export interface EarthquakeKpiSummary {
  totalEarthquakes: number;
  minMagnitude: number | null;
  maxMagnitude: number | null;
  averageDepthKm: number | null;
  dataCoverage: string;
}

export interface DatasetValidationSummary {
  totalRecords: number;
  uniqueEarthquakeIds: number;
  duplicateIds: number;
  missingValueCells: number;
  minMagnitude: number | null;
  maxMagnitude: number | null;
  averageDepthKm: number | null;
  outOfGeographicBounds: number;
  magnitudeDistribution: Record<MagnitudeGroupKey, number>;
  depthDistribution: Record<DepthGroupKey, number>;
  utcAnnualDistribution: Record<number, number>;
  locationLabelDistribution: Record<string, number>;
}
