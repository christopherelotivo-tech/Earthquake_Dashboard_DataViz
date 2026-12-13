import { useCallback, useEffect, useMemo, useState } from 'react';
import { validateEarthquakeDataset } from '@/data/earthquakeAnalytics';
import {
  EarthquakeDataLoadError,
  loadEarthquakeDataset,
} from '@/data/earthquakeLoader';
import type { DatasetValidationSummary, EarthquakeRecord } from '@/types/earthquake';

export interface UseEarthquakeDatasetResult {
  records: EarthquakeRecord[];
  validation: DatasetValidationSummary | null;
  isLoading: boolean;
  error: EarthquakeDataLoadError | null;
  reload: () => void;
}

/**
 * React hook providing the single authoritative cleaned earthquake dataset,
 * independent validation summary, loading status, and error/retry controls.
 */
export function useEarthquakeDataset(): UseEarthquakeDatasetResult {
  const [records, setRecords] = useState<EarthquakeRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<EarthquakeDataLoadError | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const reload = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    loadEarthquakeDataset({ forceReload: reloadToken > 0 })
      .then((loadedRecords) => {
        if (!active) return;
        setRecords(loadedRecords);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        const normalizedError =
          err instanceof EarthquakeDataLoadError
            ? err
            : new EarthquakeDataLoadError(
                err instanceof Error
                  ? err.message
                  : 'Unexpected error while loading earthquake dataset.',
              );
        setRecords([]);
        setError(normalizedError);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const validation = useMemo(
    () => (records.length > 0 ? validateEarthquakeDataset(records) : null),
    [records],
  );

  return { records, validation, isLoading, error, reload };
}
