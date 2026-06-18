import { Coins, FlaskConical, Heart, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { ProgressState } from '../types';

interface ResourceBarProps {
  progress: ProgressState;
}

export function ResourceBar({ progress }: ResourceBarProps) {
  return (
    <header className="resource-bar" aria-label="Resources">
      <div className="avatar-chip" aria-label="Royal avatar">
        <span className="king-face" />
      </div>
      <ResourcePill label="Coins" value={progress.coins} tone="coin" icon={<Coins size={18} />} />
      <ResourcePill label="Lives" value={progress.lives} tone="heart" icon={<Heart size={18} fill="currentColor" />} />
      <ResourcePill label="Potion" value={progress.potion} tone="potion" icon={<FlaskConical size={17} />} />
      <button className="round-icon-button" type="button" aria-label="Settings">
        <Settings size={18} />
      </button>
    </header>
  );
}

function ResourcePill({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <div className={`resource-pill ${tone}`} aria-label={`${label}: ${value}`}>
      <span className="resource-icon">{icon}</span>
      <strong>{value}</strong>
    </div>
  );
}
