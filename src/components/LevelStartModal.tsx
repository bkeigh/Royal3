import { FlaskConical, Lock, X } from 'lucide-react';

interface LevelStartModalProps {
  level: number;
  lives: number;
  onClose: () => void;
  onPlay: () => void;
}

export function LevelStartModal({ level, lives, onClose, onPlay }: LevelStartModalProps) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="royal-modal level-start-modal" role="dialog" aria-modal="true" aria-labelledby="level-start-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close">
          <X size={22} />
        </button>

        <h1 id="level-start-title">Level {level}</h1>

        <div className="reward-strip">
          <span className="potion-medallion">
            <FlaskConical size={28} />
          </span>
          <div>
            <span>Rewards</span>
            <strong>potion x100</strong>
          </div>
        </div>

        <div className="booster-slots" aria-label="Boosters locked">
          {[0, 1, 2].map((slot) => (
            <div className="booster-slot locked" key={slot}>
              <Lock size={18} />
            </div>
          ))}
        </div>

        <button className="green-cta modal-play-button" type="button" onClick={onPlay} disabled={lives <= 0}>
          {lives > 0 ? 'Play' : 'No lives'}
        </button>
      </section>
    </div>
  );
}
