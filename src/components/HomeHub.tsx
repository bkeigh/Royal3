import { Sparkles } from 'lucide-react';
import { ProgressState } from '../types';
import { BottomNav } from './BottomNav';
import { ResourceBar } from './ResourceBar';

interface HomeHubProps {
  progress: ProgressState;
  notice: string;
  onOpenLevel: () => void;
  onOpenJourney: () => void;
}

export function HomeHub({ progress, notice, onOpenLevel, onOpenJourney }: HomeHubProps) {
  return (
    <section className="screen home-screen">
      <div className="sky-layer">
        <span className="cloud cloud-one" />
        <span className="cloud cloud-two" />
        <span className="cloud cloud-three" />
      </div>

      <ResourceBar progress={progress} />

      <div className="hub-stage">
        <div className="castle-island" aria-hidden="true">
          <div className="castle-shadow" />
          <div className="island-grass" />
          <div className="castle-wall">
            <span className="tower tower-left" />
            <span className="tower tower-right" />
            <span className="tower tower-center" />
            <span className="castle-door" />
          </div>
          <span className="flag flag-left" />
          <span className="flag flag-right" />
          <span className="water-ring" />
        </div>

        <button className="level-button" type="button" onClick={onOpenLevel}>
          <Sparkles size={19} />
          <span>Level {progress.currentLevel}</span>
        </button>
      </div>

      <div className="home-footer">
        {notice ? <div className="notice-bubble">{notice}</div> : null}
      </div>

      <BottomNav active="home" onHome={() => undefined} onJourney={onOpenJourney} />
    </section>
  );
}
