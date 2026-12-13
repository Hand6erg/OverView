import { useEffect, useState } from 'react';

/** Current time, updated every `intervalMs` (default: every 10 s – enough for a minute clock). */
export function useNow(intervalMs = 10_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
