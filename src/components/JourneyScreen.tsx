import { CheckCircle2, Gift, Lock, ShieldCheck } from 'lucide-react';
import { ProgressState } from '../types';
import { BottomNav } from './BottomNav';
import { ResourceBar } from './ResourceBar';

interface JourneyScreenProps {
  progress: ProgressState;
  onHome: () => void;
  onOpenLevel: () => void;
}

export function JourneyScreen({ progress, onHome, onOpenLevel }: JourneyScreenProps) {
  return (
    <section className="screen journey-screen">
      <div className="sky-layer">
        <span className="cloud cloud-two" />
        <span className="cloud cloud-three" />
      </div>
      <ResourceBar progress={progress} />

      <div className="journey-content">
        <div className="journey-title">
          <ShieldCheck size={31} />
          <div>
            <span>Event</span>
            <h1>Richard&apos;s Journey</h1>
          </div>
        </div>

        <div className="journey-path">
          <section className="stage-card completed">
            <span className="stage-number">2</span>
            <div>
              <h2>Stage 2 completed</h2>
              <p>Reward claimed</p>
            </div>
            <CheckCircle2 size={30} />
          </section>

          <section className="stage-card locked">
            <span className="stage-number">3</span>
            <div>
              <h2>Stage 3 locked</h2>
              <p>Beat 8 more levels!</p>
            </div>
            <Lock size={29} />
          </section>

          <button className="reward-badge" type="button" onClick={onOpenLevel}>
            <Gift size={34} />
            <span>Reward</span>
            <strong>potion x300</strong>
          </button>
        </div>
      </div>

      <BottomNav active="journey" onHome={onHome} onJourney={() => undefined} />
    </section>
  );
}
