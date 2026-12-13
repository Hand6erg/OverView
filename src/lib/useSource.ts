import { useEffect, useState } from 'react';
import { nextSourceState, readSavedSource, sourceToSave } from './logic';
import type { FetchResult, SourceState } from './types';

/**
 * Keeps one data source fresh: loads the last good data from localStorage at once, fetches now and
 * then every `intervalMs`, and keeps the old data (with an error) when a refresh fails.
 */
export function useSource<T>(
  fetcher: () => Promise<FetchResult<T>>,
  intervalMs: number,
  storageKey: string,
  isData: (v: unknown) => v is T,
): SourceState<T> {
  const [state, setState] = useState<SourceState<T>>(() => readSavedSource(safeRead(storageKey), isData));

  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      const result = await fetcher();
      if (!alive) return;
      setState((prev) => {
        const next = nextSourceState(prev, result, Date.now());
        const saved = sourceToSave(next);
        if (saved) safeWrite(storageKey, saved);
        return next;
      });
    };
    void refresh();
    const id = setInterval(refresh, intervalMs);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [fetcher, intervalMs, storageKey]);

  return state;
}

function safeRead(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Full or blocked storage only costs the instant start after a reload
  }
}
