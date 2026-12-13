import type { FetchResult, TrainingOverview } from '../types';

/** Danish error texts shown on the training tile */
export const TRAINING_ERRORS = {
  offline: 'Ikke forbundet',
  key: 'Forkert nøgle til Løft',
  noData: 'Ingen træninger synkroniseret endnu',
  format: 'Uventet svar fra Løft',
  version: 'Ny version af Løft – opdatér skærmen',
} as const;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const str = (v: unknown): v is string => typeof v === 'string';

function week(v: unknown): TrainingOverview['week'] | null {
  if (!isObj(v) || !num(v.workouts) || !num(v.goal) || !num(v.volumeKg) || !num(v.minutes)) return null;
  return { workouts: v.workouts, goal: v.goal, volumeKg: v.volumeKg, minutes: v.minutes };
}

function lastWorkout(v: unknown): TrainingOverview['lastWorkout'] | undefined {
  if (v === null) return null;
  if (!isObj(v) || !str(v.date) || !str(v.title) || !num(v.minutes) || !num(v.volumeKg)) return undefined;
  return { date: v.date, title: v.title, minutes: v.minutes, volumeKg: v.volumeKg };
}

/** Keeps the valid items of a list; a missing list counts as empty, anything else that isn't a list is an error */
function list<T>(v: unknown, item: (x: unknown) => T | null): T[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v)) return null;
  return v.map(item).filter((x): x is T => x !== null);
}

const keyLift = (v: unknown): TrainingOverview['keyLifts'][number] | null =>
  isObj(v) && str(v.name) && num(v.e1rmKg)
    ? { name: v.name, e1rmKg: v.e1rmKg, change4wKg: num(v.change4wKg) ? v.change4wKg : null }
    : null;

const record = (v: unknown): TrainingOverview['recentRecords'][number] | null =>
  isObj(v) && str(v.exercise) && num(v.kg) && num(v.reps) && str(v.date)
    ? { exercise: v.exercise, kg: v.kg, reps: v.reps, date: v.date }
    : null;

/**
 * Turns Løft's GET /overview response (version 1) into our own type. Unknown fields are ignored;
 * a missing required field or another version is an error – never a crash.
 */
export function parseTrainingOverview(json: unknown): FetchResult<TrainingOverview> {
  if (!isObj(json)) return { ok: false, error: TRAINING_ERRORS.format };
  if (json.version !== 1) return { ok: false, error: TRAINING_ERRORS.version };
  const generatedAt = str(json.generatedAt) ? Date.parse(json.generatedAt) : NaN;
  const w = week(json.week);
  const last = lastWorkout(json.lastWorkout);
  const keyLifts = list(json.keyLifts, keyLift);
  const recentRecords = list(json.recentRecords, record);
  if (!Number.isFinite(generatedAt) || !w || !num(json.streakWeeks) || last === undefined || !keyLifts || !recentRecords) {
    return { ok: false, error: TRAINING_ERRORS.format };
  }
  return { ok: true, data: { generatedAt, week: w, streakWeeks: json.streakWeeks, lastWorkout: last, keyLifts, recentRecords } };
}

/** True for a value that was saved from `parseTrainingOverview` (used when reading localStorage) */
export function isTrainingOverview(v: unknown): v is TrainingOverview {
  return isObj(v) && num(v.generatedAt) && week(v.week) !== null && num(v.streakWeeks) && Array.isArray(v.keyLifts) && Array.isArray(v.recentRecords);
}

/** Maps an HTTP status from Løft to a Danish error, or null when the body should be parsed */
export function trainingStatusError(status: number): string | null {
  if (status === 200) return null;
  if (status === 401) return TRAINING_ERRORS.key;
  if (status === 404) return TRAINING_ERRORS.noData;
  return TRAINING_ERRORS.offline;
}
