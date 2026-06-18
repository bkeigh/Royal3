import { useState } from 'react';
import { GameplayScreen } from './components/GameplayScreen';
import { HomeHub } from './components/HomeHub';
import { JourneyScreen } from './components/JourneyScreen';
import { LevelStartModal } from './components/LevelStartModal';
import { usePersistentState } from './hooks/usePersistentState';
import { ProgressState, Screen } from './types';

const INITIAL_PROGRESS: ProgressState = {
  coins: 2181,
  lives: 5,
  potion: 0,
  currentLevel: 3,
  completedLevels: [1, 2],
  unlockedBoosters: [],
};

export default function App() {
  // Future energy timers can replenish lives before this state is rendered.
  const [progress, setProgress] = usePersistentState<ProgressState>('royal-3-progress', INITIAL_PROGRESS);
  const [screen, setScreen] = useState<Screen>('home');
  const [levelModalOpen, setLevelModalOpen] = useState(false);
  const [homeNotice, setHomeNotice] = useState('');

  const startLevel = () => {
    if (progress.lives <= 0) {
      setHomeNotice('No lives');
      return;
    }
    setHomeNotice('');
    setLevelModalOpen(false);
    setScreen('game');
  };

  return (
    <main className="app-shell">
      {screen === 'home' && (
        <HomeHub
          progress={progress}
          notice={homeNotice}
          onOpenLevel={() => setLevelModalOpen(true)}
          onOpenJourney={() => setScreen('journey')}
        />
      )}

      {screen === 'journey' && (
        <JourneyScreen
          progress={progress}
          onHome={() => setScreen('home')}
          onOpenLevel={() => {
            setScreen('home');
            setLevelModalOpen(true);
          }}
        />
      )}

      {screen === 'game' && (
        <GameplayScreen
          level={progress.currentLevel}
          progress={progress}
          setProgress={setProgress}
          onHome={() => setScreen('home')}
        />
      )}

      {levelModalOpen && (
        <LevelStartModal
          level={progress.currentLevel}
          lives={progress.lives}
          onClose={() => setLevelModalOpen(false)}
          onPlay={startLevel}
        />
      )}
    </main>
  );
}
