import { formatClock, formatDate } from '../lib/logic';
import { useNow } from '../lib/useNow';

export function ClockWidget() {
  const now = useNow();
  return (
    <section className="tile clock" aria-label="Ur">
      <div className="clock-time">{formatClock(now)}</div>
      <div className="clock-date">{formatDate(now)}</div>
    </section>
  );
}
