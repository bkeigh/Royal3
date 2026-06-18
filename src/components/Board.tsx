import { PointerEvent, useRef } from 'react';
import { BOARD_SIZE, Board as BoardType, Cell, PieceKind, Position } from '../types';
import { positionKey } from '../game/engine';

interface BoardProps {
  board: BoardType;
  selected: Position | null;
  popKeys: Set<string>;
  invalidKeys: Set<string>;
  swapKeys: Set<string>;
  onTilePress: (position: Position) => void;
  onTileSwipe: (from: Position, to: Position) => void;
}

interface PointerStart {
  id: number;
  position: Position;
  x: number;
  y: number;
}

export function Board({ board, selected, popKeys, invalidKeys, swapKeys, onTilePress, onTileSwipe }: BoardProps) {
  const pointerStart = useRef<PointerStart | null>(null);
  const suppressNextClick = useRef(false);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, position: Position) => {
    pointerStart.current = {
      id: event.pointerId,
      position,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;

    if (!start || start.id !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const distance = Math.max(Math.abs(deltaX), Math.abs(deltaY));

    if (distance < 18) {
      return;
    }

    const target =
      Math.abs(deltaX) > Math.abs(deltaY)
        ? { row: start.position.row, col: start.position.col + (deltaX > 0 ? 1 : -1) }
        : { row: start.position.row + (deltaY > 0 ? 1 : -1), col: start.position.col };

    if (target.row < 0 || target.row >= BOARD_SIZE || target.col < 0 || target.col >= BOARD_SIZE) {
      return;
    }

    suppressNextClick.current = true;
    onTileSwipe(start.position, target);
  };

  const handleClick = (position: Position) => {
    if (suppressNextClick.current) {
      suppressNextClick.current = false;
      return;
    }

    onTilePress(position);
  };

  return (
    <div className="board-frame" aria-label="Match 3 board">
      <div className="board-grid">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const pos = { row: rowIndex, col: colIndex };
            const key = positionKey(pos);
            const isSelected = selected ? selected.row === rowIndex && selected.col === colIndex : false;
            return (
              <button
                className={[
                  'board-cell',
                  isSelected ? 'selected' : '',
                  popKeys.has(key) ? 'is-pop' : '',
                  invalidKeys.has(key) ? 'invalid' : '',
                  swapKeys.has(key) ? 'is-swapping' : '',
                  cell?.kind === 'crate' ? 'crate-cell' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                key={`${rowIndex}-${colIndex}`}
                type="button"
                onPointerDown={(event) => handlePointerDown(event, pos)}
                onPointerUp={handlePointerUp}
                onClick={() => handleClick(pos)}
                aria-label={cell ? pieceLabel(cell.kind) : 'Empty tile'}
              >
                {cell ? <Piece key={cell.id} cell={cell} /> : null}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}

function Piece({ cell }: { cell: Cell }) {
  if (!cell) {
    return null;
  }

  if (cell.kind === 'greenClover') {
    return (
      <span className="piece green-clover">
        <i />
        <i />
        <i />
        <i />
      </span>
    );
  }

  if (cell.kind === 'crate') {
    return <span className="piece wooden-crate" />;
  }

  return <span className={`piece ${cell.kind}`} />;
}

function pieceLabel(kind: PieceKind): string {
  switch (kind) {
    case 'redGem':
      return 'Red gem';
    case 'blueShield':
      return 'Blue shield';
    case 'yellowCrown':
      return 'Yellow crown';
    case 'greenClover':
      return 'Green clover';
    case 'crate':
      return 'Wooden crate';
    default:
      return 'Piece';
  }
}
