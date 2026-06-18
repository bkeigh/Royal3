import { CircleDot, Globe2, Home, ScrollText, Shield, Trophy } from 'lucide-react';

interface BottomNavProps {
  active: 'home' | 'journey' | 'world' | 'trophy' | 'cards';
  onHome: () => void;
  onJourney: () => void;
}

const navItems = [
  { id: 'world', label: 'World', icon: Globe2 },
  { id: 'trophy', label: 'Trophy', icon: Trophy },
  { id: 'home', label: 'Home', icon: Home },
  { id: 'journey', label: 'Events', icon: Shield },
  { id: 'cards', label: 'Cards', icon: ScrollText },
] as const;

export function BottomNav({ active, onHome, onJourney }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id || (active === 'journey' && item.id === 'journey');
        return (
          <button
            className={`nav-button ${isActive ? 'active' : ''}`}
            type="button"
            key={item.id}
            onClick={item.id === 'journey' ? onJourney : item.id === 'home' ? onHome : undefined}
            aria-label={item.label}
          >
            {item.id === 'home' ? <CircleDot className="home-ring" size={46} /> : null}
            <Icon size={24} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
