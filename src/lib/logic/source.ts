import type { FetchResult, SourceState } from '../types';

export const emptySource = <T>(): SourceState<T> => ({ data: null, updatedAt: null, error: null });

/** New state after a refresh: fresh data replaces the old; a failure keeps the last good data and notes the error. */
export function nextSourceState<T>(prev: SourceState<T>, result: FetchResult<T>, now: number): SourceState<T> {
  if (result.ok) return { data: result.data, updatedAt: now, error: null };
  return { ...prev, error: result.error };
}

/** Reads a saved source state (from localStorage). Anything odd → empty, so a reload never breaks the screen. */
export function readSavedSource<T>(raw: string | null, isData: (v: unknown) => v is T): SourceState<T> {
  if (!raw) return emptySource();
  try {
    const v = JSON.parse(raw) as { data?: unknown; updatedAt?: unknown };
    if (!isData(v.data) || typeof v.updatedAt !== 'number') return emptySource();
    return { data: v.data, updatedAt: v.updatedAt, error: null };
  } catch {
    return emptySource();
  }
}

/** What to save: only the last good data and its time (never errors). */
export function sourceToSave<T>(s: SourceState<T>): string | null {
  return s.data === null ? null : JSON.stringify({ data: s.data, updatedAt: s.updatedAt });
}
