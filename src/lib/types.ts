/** The result of one data source, as the widgets see it. */
export interface SourceState<T> {
  /** Last good data, kept when a later refresh fails. */
  data: T | null;
  /** When `data` was fetched (ms since epoch). */
  updatedAt: number | null;
  /** Danish error text from the last failed refresh, if any. */
  error: string | null;
}
