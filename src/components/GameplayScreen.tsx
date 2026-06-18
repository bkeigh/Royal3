import { Dispatch, SetStateAction, useRef, useState } from 'react';
import { Bomb, Crown, Hammer, Lock, Plane, Rocket, Settings, Shield, Wand2 } from 'lucide-react';
import {
  clearMatches,
  collapseAndRefill,
  createInitialBoard,
  findMatches,
  getLevelConfig,
  isAdjacent,
  isNormalPiece,
  positionKey,
  preparePlayableBoard,
  trySwap,
} from '../game/engine';
import { Board as BoardType, Position, ProgressState } from '../types';
import { Board } from './Board';

interface GameplayScreenProps {
  level: number;
  progress: ProgressState;
  setProgress: Dispatch<SetStateAction<ProgressState>>;
  onHome: () => void;
}

type GameModal = null | 'continue' | 'failed' | 'won';

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function GameplayScreen({ level, progress, setProgress, onHome }: GameplayScreenProps) {
  const [levelConfig] = useState(() => getLevelConfig(level));
  const [board, setBoard] = useState<BoardType>(() => createInitialBoard(levelConfig));
  const [selected, setSelected] = useState<Position | null>(null);
  const [movesLeft, setMovesLeft] = useState(levelConfig.moves);
  const [goalRemaining, setGoalRemaining] = useState(levelConfig.goal);
  const [popKeys, setPopKeys] = useState<Set<string>>(new Set());
  const [invalidKeys, setInvalidKeys] = useState<Set<string>>(new Set());
  const [swapKeys, setSwapKeys] = useState<Set<string>>(new Set());
  const [locked, setLocked] = useState(false);
  const [banner, setBanner] = useState('');
  const [modal, setModal] = useState<GameModal>(null);
  const [feedback, setFeedback] = useState('');
  const failedCharged = useRef(false);
  const finished = useRef(false);

  const flashInvalid = (positions: Position[]) => {
    setInvalidKeys(new Set(positions.map(positionKey)));
    window.setTimeout(() => setInvalidKeys(new Set()), 360);
  };

  const attemptSwap = async (from: Position, to: Position) => {
    if (locked || modal) {
      return;
    }

    const fromCell = board[from.row][from.col];
    const toCell = board[to.row][to.col];
    if (!isNormalPiece(fromCell) || !isNormalPiece(toCell)) {
      flashInvalid([from, to]);
      setSelected(null);
      return;
    }

    const result = trySwap(board, from, to);
    if (!result.valid) {
      flashInvalid([from, to]);
      setSelected(null);
      return;
    }

    const movesAfterSwap = movesLeft - 1;
    setSelected(null);
    setLocked(true);
    setSwapKeys(new Set([positionKey(from), positionKey(to)]));
    setBoard(result.board);
    setMovesLeft(movesAfterSwap);
    await wait(190);
    setSwapKeys(new Set());
    await resolveMatches(result.board, movesAfterSwap);
  };

  const handleTilePress = async (position: Position) => {
    if (locked || modal) {
      return;
    }

    const cell = board[position.row][position.col];
    if (!isNormalPiece(cell)) {
      flashInvalid([position]);
      setSelected(null);
      return;
    }

    if (!selected) {
      setSelected(position);
      return;
    }

    if (selected.row === position.row && selected.col === position.col) {
      setSelected(null);
      return;
    }

    if (!isAdjacent(selected, position)) {
      setSelected(position);
      return;
    }

    await attemptSwap(selected, position);
  };

  const handleTileSwipe = async (from: Position, to: Position) => {
    await attemptSwap(from, to);
  };

  const resolveMatches = async (startBoard: BoardType, movesAfterSwap: number) => {
    let working = startBoard;
    let remaining = goalRemaining;
    let guard = 0;

    while (guard < 18) {
      const matches = findMatches(working);
      if (matches.length === 0) {
        break;
      }

      const cleared = clearMatches(working, matches);
      const allPopKeys = new Set([...matches, ...cleared.damagedCrates].map(positionKey));
      setPopKeys(allPopKeys);
      await wait(230);

      remaining = Math.max(0, remaining - cleared.cratesRemoved);
      setGoalRemaining(remaining);
      setBoard(cleared.board);
      setPopKeys(new Set());
      await wait(80);

      working = preparePlayableBoard(collapseAndRefill(cleared.board, levelConfig, remaining));
      setBoard(working);
      await wait(270);
      guard += 1;
    }

    if (remaining <= 0) {
      completeWin();
      return;
    }

    if (movesAfterSwap <= 0) {
      setBanner('Out of Moves!');
      await wait(900);
      setBanner('');
      setModal('continue');
      return;
    }

    setLocked(false);
  };

  const completeWin = () => {
    if (finished.current) {
      return;
    }
    finished.current = true;
    setLocked(true);
    setModal('won');
    setProgress((previous) => ({
      ...previous,
      coins: previous.coins + 100,
      potion: previous.potion + 100,
      currentLevel: Math.max(previous.currentLevel, levelConfig.level + 1),
      completedLevels: previous.completedLevels.includes(levelConfig.level)
        ? previous.completedLevels
        : [...previous.completedLevels, levelConfig.level],
    }));
  };

  const chargeFailure = () => {
    if (failedCharged.current) {
      return;
    }
    failedCharged.current = true;
    setProgress((previous) => ({
      ...previous,
      lives: Math.max(0, previous.lives - 1),
    }));
  };

  const failLevel = () => {
    chargeFailure();
    setFeedback('');
    setModal('failed');
    setLocked(true);
  };

  const playOn = () => {
    if (progress.coins < 900) {
      setFeedback('Not enough coins');
      return;
    }

    // Future IAP or rewarded-ad flows can branch here before granting moves.
    setProgress((previous) => ({
      ...previous,
      coins: previous.coins - 900,
    }));
    setMovesLeft(5);
    setFeedback('');
    setModal(null);
    setLocked(false);
  };

  const tryAgain = () => {
    if (progress.lives <= 0) {
      setFeedback('No lives');
      return;
    }
    failedCharged.current = false;
    finished.current = false;
    setBoard(createInitialBoard(levelConfig));
    setMovesLeft(levelConfig.moves);
    setGoalRemaining(levelConfig.goal);
    setSelected(null);
    setFeedback('');
    setBanner('');
    setModal(null);
    setLocked(false);
  };

  return (
    <section className="screen game-screen">
      <div className="game-sky" />

      <header className="game-hud">
        <div className="hud-portrait">
          <span className="king-face" />
        </div>
        <div className="hud-panel goal-panel">
          <span className="mini-crate" />
          <div>
            <span>Goal</span>
            <strong>{goalRemaining}</strong>
          </div>
        </div>
        <div className="hud-panel moves-panel">
          <Crown size={23} />
          <div>
            <span>Moves</span>
            <strong>{movesLeft}</strong>
          </div>
        </div>
      </header>

      <Board
        board={board}
        selected={selected}
        popKeys={popKeys}
        invalidKeys={invalidKeys}
        swapKeys={swapKeys}
        onTilePress={handleTilePress}
        onTileSwipe={handleTileSwipe}
      />

      <BoosterBar onHome={onHome} />

      {banner ? <div className="wide-banner">{banner}</div> : null}

      {modal === 'continue' && (
        <div className="modal-backdrop gameplay-backdrop">
          <section className="royal-modal continue-modal" role="dialog" aria-modal="true" aria-labelledby="continue-title">
            <h1 id="continue-title">Continue?</h1>
            <div className="bonus-moves">+5</div>
            <p>Add 5 moves to keep playing!</p>
            {feedback ? <div className="feedback-text">{feedback}</div> : null}
            <button className="green-cta coin-button" type="button" onClick={playOn}>
              Play On 900
            </button>
            <button className="text-button" type="button" onClick={failLevel}>
              End Level
            </button>
          </section>
        </div>
      )}

      {modal === 'failed' && (
        <div className="modal-backdrop gameplay-backdrop">
          <section className="royal-modal failed-modal" role="dialog" aria-modal="true" aria-labelledby="failed-title">
            <h1 id="failed-title">Level {levelConfig.level}</h1>
            <strong className="failed-message">Level Failed!</strong>
            <div className="reward-strip compact">
              <span className="potion-medallion small">
                <Shield size={24} />
              </span>
              <div>
                <span>Rewards</span>
                <strong>potion x100</strong>
              </div>
            </div>
            <div className="booster-slots">
              {[0, 1, 2].map((slot) => (
                <div className="booster-slot locked" key={slot}>
                  <Lock size={17} />
                </div>
              ))}
            </div>
            {feedback ? <div className="feedback-text">{feedback}</div> : null}
            <button className="green-cta modal-play-button" type="button" onClick={tryAgain} disabled={progress.lives <= 0}>
              {progress.lives > 0 ? 'Try Again' : 'No lives'}
            </button>
            <button className="text-button" type="button" onClick={onHome}>
              Home
            </button>
          </section>
        </div>
      )}

      {modal === 'won' && (
        <div className="modal-backdrop gameplay-backdrop">
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 20 }).map((_, index) => (
              <span key={index} />
            ))}
          </div>
          <section className="royal-modal won-modal" role="dialog" aria-modal="true" aria-labelledby="won-title">
            <h1 id="won-title">Level Complete!</h1>
            <div className="reward-strip">
              <span className="potion-medallion">
                <Crown size={27} />
              </span>
              <div>
                <span>Rewards</span>
                <strong>+100 coins + +100 potion</strong>
              </div>
            </div>
            <button className="green-cta modal-play-button" type="button" onClick={onHome}>
              Continue
            </button>
          </section>
        </div>
      )}
    </section>
  );
}

function BoosterBar({ onHome }: { onHome: () => void }) {
  const boosters = [
    { label: 'Hammer', icon: Hammer, locked: false },
    { label: 'Cannon', icon: Bomb, locked: true },
    { label: 'Rocket', icon: Rocket, locked: true },
    { label: 'Wizard hat', icon: Wand2, locked: true },
    { label: 'Plane', icon: Plane, locked: true },
  ];

  return (
    <footer className="booster-bar">
      {boosters.map((booster) => {
        const Icon = booster.icon;
        return (
          <button className="booster-button" type="button" key={booster.label} aria-label={booster.label}>
            <Icon size={24} />
            {booster.locked ? <Lock className="lock-badge" size={13} /> : null}
          </button>
        );
      })}
      <button className="booster-button" type="button" onClick={onHome} aria-label="Settings">
        <Settings size={24} />
      </button>
    </footer>
  );
}
