import { ClockWidget } from './widgets/ClockWidget';
import { PlaceholderWidget } from './widgets/PlaceholderWidget';
import { TrainingWidget } from './widgets/TrainingWidget';

const STAGING = import.meta.env.VITE_STAGING === '1';

export default function App() {
  return (
    <main className={STAGING ? 'screen staging' : 'screen'}>
      {STAGING && <div className="staging-badge">TESTVERSION</div>}
      <ClockWidget />
      <TrainingWidget />
      <PlaceholderWidget title="Gaming" hint="Ikke forbundet endnu" />
    </main>
  );
}
