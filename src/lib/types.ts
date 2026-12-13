/** The result of one data source, as the widgets see it. */
export interface SourceState<T> {
  /** Last good data, kept when a later refresh fails. */
  data: T | null;
  /** When `data` was fetched (ms since epoch). */
  updatedAt: number | null;
  /** Danish error text from the last failed refresh, if any. */
  error: string | null;
}

/** One fetch attempt: data, or a Danish error text. */
export type FetchResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Training stats from Løft (GET /overview, version 1 – Hand6erg/workout-tracker#1089) */
export interface TrainingOverview {
  /** When Løft computed the numbers (ms since epoch) */
  generatedAt: number;
  week: { workouts: number; goal: number; volumeKg: number; minutes: number };
  streakWeeks: number;
  lastWorkout: { date: string; title: string; minutes: number; volumeKg: number } | null;
  keyLifts: { name: string; e1rmKg: number; change4wKg: number | null }[];
  recentRecords: { exercise: string; kg: number; reps: number; date: string }[];
}
