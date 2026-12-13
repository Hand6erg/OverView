import { parseTrainingOverview, TRAINING_ERRORS, trainingStatusError } from '../logic';
import type { FetchResult, TrainingOverview } from '../types';

/**
 * Where the training stats come from. On the Tinker Board, Caddy serves this screen and forwards
 * /api/overview to Løft with the read-only key (OverView#6), so the key never reaches the browser.
 */
export const TRAINING_URL: string = import.meta.env.VITE_TRAINING_URL || './api/overview';
export const TRAINING_REFRESH_MS = 5 * 60_000;
export const TRAINING_STORAGE_KEY = 'overview-training-v1';

/** Fetches and checks the training stats once */
export async function fetchTraining(url = TRAINING_URL, fetchFn: typeof fetch = fetch): Promise<FetchResult<TrainingOverview>> {
  let res: Response;
  try {
    res = await fetchFn(url, { cache: 'no-store' });
  } catch {
    return { ok: false, error: TRAINING_ERRORS.offline };
  }
  // A 404 without Løft's own "no_data" means there is no API here at all (e.g. GitHub Pages)
  if (res.status === 404) {
    const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
    return { ok: false, error: body?.error === 'no_data' ? TRAINING_ERRORS.noData : TRAINING_ERRORS.offline };
  }
  const statusError = trainingStatusError(res.status);
  if (statusError) return { ok: false, error: statusError };
  const json = await res.json().catch(() => undefined);
  return parseTrainingOverview(json);
}
