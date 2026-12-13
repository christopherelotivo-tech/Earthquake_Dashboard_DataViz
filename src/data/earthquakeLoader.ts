import Papa from 'papaparse';
import {
  EXPECTED_CSV_COLUMNS,
  UTC_MONTH_NAMES,
  type EarthquakeCsvColumn,
  type EarthquakeRecord,
} from '@/types/earthquake';

const DATASET_RELATIVE_PATH = 'data/Earthquake_Dataset_2021-2025.csv';

/**
 * Matches UTC timestamps from the cleaned USGS dataset, e.g.
 * `2021-01-04 00:05:10.096+00:00` (also accepts `T` separator or `Z` suffix).
 */
const STRICT_UTC_TIMESTAMP_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(?:Z|\+00:00)$/;

export class EarthquakeDataLoadError extends Error {
  readonly details: string[];

  constructor(message: string, details: string[] = []) {
    super(message);
    this.name = 'EarthquakeDataLoadError';
    this.details = details;
  }
}

export interface ParsedUtcFields {
  utcDate: string;
  utcYear: number;
  utcMonth: number; // 1–12
  utcMonthName: string;
  utcYearMonth: string;
}

/**
 * Resolves the static dataset URL respecting Vite's configured `base` path.
 */
export function getEarthquakeDatasetUrl(): string {
  const base =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${DATASET_RELATIVE_PATH}`;
}

/**
 * Parses a `Date_Time_UTC` string into canonical UTC calendar fields without
 * ever invoking browser-local timezone conversion.
 */
export function parseUtcTimestamp(rawUtc: string): ParsedUtcFields {
  const trimmed = rawUtc.trim();
  const match = STRICT_UTC_TIMESTAMP_REGEX.exec(trimmed);
  if (!match) {
    throw new Error(`Invalid UTC timestamp format: "${rawUtc}"`);
  }

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr, secondStr, msStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const second = Number(secondStr);
  const millisecond = msStr ? Number(msStr.padEnd(3, '0')) : 0;

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    throw new Error(`Out-of-range UTC timestamp components: "${rawUtc}"`);
  }

  // Validate exact calendar date (e.g. rejects Feb 30) purely in UTC.
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, second, millisecond);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day ||
    check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute ||
    check.getUTCSeconds() !== second
  ) {
    throw new Error(`Non-existent UTC calendar date: "${rawUtc}"`);
  }

  return {
    utcDate: `${yearStr}-${monthStr}-${dayStr}`,
    utcYear: year,
    utcMonth: month,
    utcMonthName: UTC_MONTH_NAMES[month - 1],
    utcYearMonth: `${yearStr}-${monthStr}`,
  };
}

/**
 * Formats a verified `Date_Time_UTC` timestamp into a readable UTC string
 * (`YYYY-MM-DD HH:mm:ss UTC`) without using local-timezone Date methods.
 */
export function formatUtcTimestampDisplay(rawUtc: string): string {
  const match = STRICT_UTC_TIMESTAMP_REGEX.exec(rawUtc.trim());
  if (!match) return rawUtc;
  const [, yearStr, monthStr, dayStr, hourStr, minuteStr, secondStr] = match;
  return `${yearStr}-${monthStr}-${dayStr} ${hourStr}:${minuteStr}:${secondStr} UTC`;
}

function parseStrictNumber(raw: string, fieldName: string, rowNumber: number): number {
  const trimmed = raw.trim();
  if (trimmed === '') {
    throw new Error(`Row ${rowNumber}: missing numeric value for "${fieldName}"`);
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Row ${rowNumber}: invalid numeric value "${raw}" for "${fieldName}"`);
  }
  return parsed;
}

/**
 * Parses raw CSV text with Papa Parse, validates schema and every row strictly,
 * preserves all 17 source columns, and computes UTC analytical fields.
 * Never silently discards invalid records.
 */
export function parseEarthquakeCsvText(csvText: string): EarthquakeRecord[] {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  if (cleanText.trim() === '') {
    throw new EarthquakeDataLoadError('Earthquake dataset CSV file is empty.');
  }

  const parsed = Papa.parse<Record<string, string | undefined>>(cleanText, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
  });

  if (parsed.errors.length > 0) {
    const errorDetails = parsed.errors.slice(0, 10).map((err) => {
      const rowLabel = typeof err.row === 'number' ? `Row ${err.row + 2}` : 'CSV';
      return `${rowLabel}: ${err.message} (${err.code})`;
    });
    throw new EarthquakeDataLoadError(
      `CSV parsing failed with ${parsed.errors.length} error(s).`,
      errorDetails,
    );
  }

  const headerFields = parsed.meta.fields ?? [];
  const missingColumns = EXPECTED_CSV_COLUMNS.filter((col) => !headerFields.includes(col));
  if (missingColumns.length > 0) {
    throw new EarthquakeDataLoadError(
      `Earthquake dataset is missing required column(s): ${missingColumns.join(', ')}.`,
      missingColumns,
    );
  }

  const records: EarthquakeRecord[] = [];
  const rowErrors: string[] = [];

  for (let i = 0; i < parsed.data.length; i++) {
    const raw = parsed.data[i];
    const csvLineNumber = i + 2; // 1-based line number accounting for header row

    const missingFields: EarthquakeCsvColumn[] = [];
    for (const col of EXPECTED_CSV_COLUMNS) {
      const value = raw[col];
      if (typeof value !== 'string' || value.trim() === '') {
        missingFields.push(col);
      }
    }

    if (missingFields.length > 0) {
      rowErrors.push(
        `Row ${csvLineNumber}: missing value(s) in ${missingFields.join(', ')}`,
      );
      continue;
    }

    try {
      const dateTimeUtc = (raw.Date_Time_UTC as string).trim();
      const utcFields = parseUtcTimestamp(dateTimeUtc);

      const record: EarthquakeRecord = {
        Earthquake_ID: (raw.Earthquake_ID as string).trim(),
        Date_Time_PHT: (raw.Date_Time_PHT as string).trim(),
        Date_Time_UTC: dateTimeUtc,
        Date: (raw.Date as string).trim(),
        Year: parseStrictNumber(raw.Year as string, 'Year', csvLineNumber),
        Month: parseStrictNumber(raw.Month as string, 'Month', csvLineNumber),
        Month_Name: (raw.Month_Name as string).trim(),
        Day_of_Week: (raw.Day_of_Week as string).trim(),
        Latitude: parseStrictNumber(raw.Latitude as string, 'Latitude', csvLineNumber),
        Longitude: parseStrictNumber(raw.Longitude as string, 'Longitude', csvLineNumber),
        Depth_km: parseStrictNumber(raw.Depth_km as string, 'Depth_km', csvLineNumber),
        Magnitude: parseStrictNumber(raw.Magnitude as string, 'Magnitude', csvLineNumber),
        Magnitude_Type: (raw.Magnitude_Type as string).trim(),
        Location: (raw.Location as string).trim(),
        Location_Label: (raw.Location_Label as string).trim(),
        Magnitude_Category: (raw.Magnitude_Category as string).trim(),
        Depth_Category: (raw.Depth_Category as string).trim(),
        ...utcFields,
      };

      records.push(record);
    } catch (err) {
      rowErrors.push(
        err instanceof Error
          ? err.message
          : `Row ${csvLineNumber}: unknown record validation error`,
      );
    }
  }

  if (rowErrors.length > 0) {
    throw new EarthquakeDataLoadError(
      `Dataset validation failed on ${rowErrors.length} record(s); no invalid records were discarded.`,
      rowErrors.slice(0, 10),
    );
  }

  if (records.length === 0) {
    throw new EarthquakeDataLoadError('Earthquake dataset contains 0 data records.');
  }

  return records;
}

let cachedDatasetPromise: Promise<EarthquakeRecord[]> | null = null;

/** Clears the cached dataset promise (used by retry actions and tests). */
export function resetEarthquakeDatasetCache(): void {
  cachedDatasetPromise = null;
}

/**
 * Fetches and parses the authoritative cleaned earthquake dataset once and
 * shares the resolved array across all dashboard consumers.
 */
export function loadEarthquakeDataset(options?: {
  forceReload?: boolean;
}): Promise<EarthquakeRecord[]> {
  if (options?.forceReload) {
    cachedDatasetPromise = null;
  }

  if (cachedDatasetPromise) {
    return cachedDatasetPromise;
  }

  const url = getEarthquakeDatasetUrl();
  const request = (async () => {
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { Accept: 'text/csv, text/plain;q=0.9, */*;q=0.1' },
      });
    } catch (err) {
      throw new EarthquakeDataLoadError(
        `Unable to fetch earthquake dataset from "${url}".`,
        [err instanceof Error ? err.message : String(err)],
      );
    }

    if (!response.ok) {
      throw new EarthquakeDataLoadError(
        `Failed to load earthquake dataset (${response.status} ${response.statusText}) from "${url}".`,
      );
    }

    const contentType = response.headers.get('content-type') ?? '';
    const csvText = await response.text();
    if (
      contentType.toLowerCase().includes('text/html') ||
      csvText.trimStart().toLowerCase().startsWith('<!doctype html')
    ) {
      throw new EarthquakeDataLoadError(
        `Expected CSV data from "${url}" but received HTML instead. Verify that public/data/Earthquake_Dataset_2021-2025.csv exists.`,
      );
    }

    return parseEarthquakeCsvText(csvText);
  })();

  cachedDatasetPromise = request.catch((err) => {
    cachedDatasetPromise = null;
    throw err;
  });

  return cachedDatasetPromise;
}
