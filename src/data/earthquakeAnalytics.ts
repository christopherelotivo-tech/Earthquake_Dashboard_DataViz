import {
  DEPTH_GROUPS,
  EXPECTED_CSV_COLUMNS,
  GEOGRAPHIC_BOUNDS,
  MAGNITUDE_GROUPS,
  STUDY_COVERAGE_LABEL,
  STUDY_YEARS,
  UTC_MONTH_NAMES,
  UTC_MONTH_SHORT_NAMES,
  type CategoryGroup,
  type DatasetValidationSummary,
  type DepthGroupKey,
  type EarthquakeFilters,
  type EarthquakeKpiSummary,
  type EarthquakeRecord,
  type LocationLabelCount,
  type MagnitudeGroupKey,
  type MagnitudeRange,
  type UtcYearGroup,
  type UtcYearMonthGroup,
} from '@/types/earthquake';

/** Maps a record to its canonical magnitude category key (`light`, `moderate`, `strong`, `major`). */
export function getMagnitudeGroupKey(record: EarthquakeRecord): MagnitudeGroupKey {
  if (record.Magnitude < 5) return 'light';
  if (record.Magnitude < 6) return 'moderate';
  if (record.Magnitude < 7) return 'strong';
  return 'major';
}

/** Maps a record to its 0–3 index in `MAGNITUDE_GROUPS`. */
export function getMagnitudeGroupIndex(record: EarthquakeRecord): number {
  if (record.Magnitude < 5) return 0;
  if (record.Magnitude < 6) return 1;
  if (record.Magnitude < 7) return 2;
  return 3;
}

/** Maps a record to its canonical depth category key (`shallow`, `intermediate`, `deep`). */
export function getDepthGroupKey(record: EarthquakeRecord): DepthGroupKey {
  if (record.Depth_km < 70) return 'shallow';
  if (record.Depth_km <= 300) return 'intermediate';
  return 'deep';
}

/** Counts unique `Earthquake_ID` values across the provided records. */
export function countUniqueEarthquakeIds(records: readonly EarthquakeRecord[]): number {
  const uniqueIds = new Set<string>();
  for (const record of records) {
    uniqueIds.add(record.Earthquake_ID);
  }
  return uniqueIds.size;
}

/** Calculates minimum and maximum magnitude across the provided records. */
export function getMagnitudeRange(records: readonly EarthquakeRecord[]): MagnitudeRange {
  if (records.length === 0) {
    return { min: null, max: null };
  }
  let min = Infinity;
  let max = -Infinity;
  for (const record of records) {
    if (record.Magnitude < min) min = record.Magnitude;
    if (record.Magnitude > max) max = record.Magnitude;
  }
  return { min, max };
}

/** Calculates arithmetic mean depth (in km) across the provided records. */
export function getAverageDepth(records: readonly EarthquakeRecord[]): number | null {
  if (records.length === 0) return null;
  let totalDepth = 0;
  for (const record of records) {
    totalDepth += record.Depth_km;
  }
  return totalDepth / records.length;
}

/** Groups records by UTC year (`utcYear`), preserving zero-count years when `years` is provided. */
export function groupByUtcYear(
  records: readonly EarthquakeRecord[],
  years: readonly number[] = STUDY_YEARS,
): UtcYearGroup[] {
  const bucketMap = new Map<number, EarthquakeRecord[]>();
  for (const year of years) {
    bucketMap.set(year, []);
  }

  for (const record of records) {
    const existing = bucketMap.get(record.utcYear);
    if (existing) {
      existing.push(record);
    } else {
      bucketMap.set(record.utcYear, [record]);
    }
  }

  return Array.from(bucketMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, groupedRecords]) => ({
      year,
      count: groupedRecords.length,
      records: groupedRecords,
    }));
}

/**
 * Groups records by UTC year and month (`utcYearMonth`), producing an ordered
 * continuous monthly series across the requested `years` (default 2021–2025).
 */
export function groupByUtcYearMonth(
  records: readonly EarthquakeRecord[],
  years: readonly number[] = STUDY_YEARS,
): UtcYearMonthGroup[] {
  const bucketMap = new Map<string, EarthquakeRecord[]>();
  for (const year of years) {
    for (let month = 1; month <= 12; month++) {
      const key = `${year}-${String(month).padStart(2, '0')}`;
      bucketMap.set(key, []);
    }
  }

  for (const record of records) {
    const existing = bucketMap.get(record.utcYearMonth);
    if (existing) {
      existing.push(record);
    }
  }

  const groups: UtcYearMonthGroup[] = [];
  for (const year of years) {
    for (let month = 1; month <= 12; month++) {
      const yearMonth = `${year}-${String(month).padStart(2, '0')}`;
      const groupedRecords = bucketMap.get(yearMonth) ?? [];
      groups.push({
        year,
        month,
        monthName: UTC_MONTH_NAMES[month - 1],
        shortMonthName: UTC_MONTH_SHORT_NAMES[month - 1],
        yearMonth,
        count: groupedRecords.length,
        records: groupedRecords,
      });
    }
  }

  return groups;
}

/** Groups records by canonical magnitude category (Light, Moderate, Strong, Major). */
export function groupByMagnitudeCategory(
  records: readonly EarthquakeRecord[],
): CategoryGroup<MagnitudeGroupKey>[] {
  const buckets: Record<MagnitudeGroupKey, EarthquakeRecord[]> = {
    light: [],
    moderate: [],
    strong: [],
    major: [],
  };

  for (const record of records) {
    buckets[getMagnitudeGroupKey(record)].push(record);
  }

  return MAGNITUDE_GROUPS.map((def) => ({
    key: def.key,
    label: def.label,
    csvCategory: def.csvCategory,
    count: buckets[def.key].length,
    records: buckets[def.key],
  }));
}

/** Groups records by canonical depth category (Shallow, Intermediate, Deep). */
export function groupByDepthCategory(
  records: readonly EarthquakeRecord[],
): CategoryGroup<DepthGroupKey>[] {
  const buckets: Record<DepthGroupKey, EarthquakeRecord[]> = {
    shallow: [],
    intermediate: [],
    deep: [],
  };

  for (const record of records) {
    buckets[getDepthGroupKey(record)].push(record);
  }

  return DEPTH_GROUPS.map((def) => ({
    key: def.key,
    label: def.label,
    csvCategory: def.csvCategory,
    count: buckets[def.key].length,
    records: buckets[def.key],
  }));
}

/** Groups records by `Location_Label`, sorted descending by count. */
export function groupByLocationLabel(
  records: readonly EarthquakeRecord[],
): LocationLabelCount[] {
  const counts = new Map<string, number>();
  for (const record of records) {
    counts.set(record.Location_Label, (counts.get(record.Location_Label) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([locationLabel, count]) => ({ locationLabel, count }));
}

/**
 * Filters earthquake records by UTC year, optional UTC month (1–12),
 * magnitude category, and depth category.
 */
export function filterEarthquakes(
  records: readonly EarthquakeRecord[],
  filters: EarthquakeFilters,
): EarthquakeRecord[] {
  return records.filter((record) => {
    if (filters.year !== 'all' && record.utcYear !== filters.year) {
      return false;
    }
    if (filters.month !== null && record.utcMonth !== filters.month) {
      return false;
    }
    if (filters.magnitude !== 'all' && getMagnitudeGroupKey(record) !== filters.magnitude) {
      return false;
    }
    if (filters.depth !== 'all' && getDepthGroupKey(record) !== filters.depth) {
      return false;
    }
    return true;
  });
}

/**
 * Computes the four dashboard KPI summary values dynamically from the provided
 * (filtered or unfiltered) earthquake records.
 */
export function computeKpiSummary(
  records: readonly EarthquakeRecord[],
): EarthquakeKpiSummary {
  const { min, max } = getMagnitudeRange(records);
  return {
    totalEarthquakes: countUniqueEarthquakeIds(records),
    minMagnitude: min,
    maxMagnitude: max,
    averageDepthKm: getAverageDepth(records),
    dataCoverage: STUDY_COVERAGE_LABEL,
  };
}

/**
 * Independently calculates all dataset integrity, distribution, UTC annual,
 * and geographic boundary validation metrics from the loaded records.
 */
export function validateEarthquakeDataset(
  records: readonly EarthquakeRecord[],
): DatasetValidationSummary {
  const uniqueEarthquakeIds = countUniqueEarthquakeIds(records);
  const { min, max } = getMagnitudeRange(records);
  const averageDepthKm = getAverageDepth(records);

  let missingValueCells = 0;
  let outOfGeographicBounds = 0;

  for (const record of records) {
    for (const col of EXPECTED_CSV_COLUMNS) {
      const value = record[col];
      if (
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (typeof value === 'number' && !Number.isFinite(value))
      ) {
        missingValueCells++;
      }
    }

    if (
      record.Latitude < GEOGRAPHIC_BOUNDS.minLat ||
      record.Latitude > GEOGRAPHIC_BOUNDS.maxLat ||
      record.Longitude < GEOGRAPHIC_BOUNDS.minLon ||
      record.Longitude > GEOGRAPHIC_BOUNDS.maxLon
    ) {
      outOfGeographicBounds++;
    }
  }

  const magnitudeGroups = groupByMagnitudeCategory(records);
  const magnitudeDistribution: Record<MagnitudeGroupKey, number> = {
    light: 0,
    moderate: 0,
    strong: 0,
    major: 0,
  };
  for (const group of magnitudeGroups) {
    magnitudeDistribution[group.key] = group.count;
  }

  const depthGroups = groupByDepthCategory(records);
  const depthDistribution: Record<DepthGroupKey, number> = {
    shallow: 0,
    intermediate: 0,
    deep: 0,
  };
  for (const group of depthGroups) {
    depthDistribution[group.key] = group.count;
  }

  const utcAnnualDistribution: Record<number, number> = {};
  for (const group of groupByUtcYear(records, STUDY_YEARS)) {
    utcAnnualDistribution[group.year] = group.count;
  }

  const locationLabelDistribution: Record<string, number> = {};
  for (const entry of groupByLocationLabel(records)) {
    locationLabelDistribution[entry.locationLabel] = entry.count;
  }

  return {
    totalRecords: records.length,
    uniqueEarthquakeIds,
    duplicateIds: records.length - uniqueEarthquakeIds,
    missingValueCells,
    minMagnitude: min,
    maxMagnitude: max,
    averageDepthKm,
    outOfGeographicBounds,
    magnitudeDistribution,
    depthDistribution,
    utcAnnualDistribution,
    locationLabelDistribution,
  };
}
