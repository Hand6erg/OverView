import { formatAge, formatDay, formatKg, formatKgChange, isStale, isTrainingOverview, TRAINING_STALE_MS, weekProgress } from '../lib/logic';
import { fetchTraining, TRAINING_REFRESH_MS, TRAINING_STORAGE_KEY } from '../lib/sources/training';
import { useNow } from '../lib/useNow';
import { useSource } from '../lib/useSource';

const load = () => fetchTraining();

/** Training stats from Løft: this week vs. goal, streak, last workout, top key lift and newest record */
export function TrainingWidget() {
  const { data, updatedAt, error } = useSource(load, TRAINING_REFRESH_MS, TRAINING_STORAGE_KEY, isTrainingOverview);
  const now = useNow(30_000);

  if (!data) {
    return (
      <section className="tile placeholder" aria-label="Træning">
        <h2>Træning</h2>
        <p className="muted">{error ?? 'Henter …'}</p>
      </section>
    );
  }

  const { week, streakWeeks, lastWorkout, keyLifts, recentRecords } = data;
  const lift = keyLifts[0];
  const record = recentRecords[0];
  const stale = isStale(updatedAt, now.getTime(), TRAINING_STALE_MS);

  return (
    <section className={stale ? 'tile training stale' : 'tile training'} aria-label="Træning">
      <h2>Træning</h2>
      <div className="big-stat">
        <span className="big-number" data-testid="week-count">
          {week.workouts}
          {week.goal > 0 && <span className="of-goal"> / {week.goal}</span>}
        </span>
        <span className="muted">træninger denne uge</span>
      </div>
      {week.goal > 0 && (
        <div className="bar" role="meter" aria-label="Ugens mål" aria-valuemin={0} aria-valuemax={week.goal} aria-valuenow={week.workouts}>
          <div className="bar-fill" style={{ width: `${weekProgress(week.workouts, week.goal) * 100}%` }} />
        </div>
      )}
      <ul className="facts">
        {streakWeeks > 0 && (
          <li>
            <span className="fact-label">Stime</span>
            <span>{streakWeeks === 1 ? '1 uge' : `${streakWeeks} uger`} i træk</span>
          </li>
        )}
        {lastWorkout && (
          <li>
            <span className="fact-label">Seneste</span>
            <span>
              {lastWorkout.title} · {formatDay(lastWorkout.date, now)} · {lastWorkout.minutes} min
            </span>
          </li>
        )}
        {lift && (
          <li>
            <span className="fact-label">{lift.name}</span>
            <span>
              {formatKg(lift.e1rmKg)}
              {lift.change4wKg !== null && <span className="change"> {formatKgChange(lift.change4wKg)} / 4 uger</span>}
            </span>
          </li>
        )}
        {record && (
          <li>
            <span className="fact-label">Rekord</span>
            <span>
              {record.exercise} {formatKg(record.kg)} × {record.reps}
            </span>
          </li>
        )}
      </ul>
      <p className="updated muted">
        {formatAge(updatedAt, now.getTime())}
        {error && ` · ${error}`}
      </p>
    </section>
  );
}
