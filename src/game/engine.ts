import { BOARD_SIZE, Board, Cell, LevelConfig, NormalPieceKind, PieceKind, Position, Tile } from '../types';

const normalKinds: NormalPieceKind[] = ['redGem', 'blueShield', 'yellowCrown', 'greenClover'];
let tileSerial = 0;

export const LEVEL_THREE: LevelConfig = {
  level: 3,
  moves: 32,
  goal: 45,
  initialCrates: 24,
  crateCap: 27,
};

export function getLevelConfig(level: number): LevelConfig {
  // Future level-editor data can replace this curve with authored layouts.
  if (level <= 3) {
    return { ...LEVEL_THREE, level };
  }

  return {
    level,
    moves: Math.max(25, 33 - Math.floor(level / 6)),
    goal: Math.min(65, 45 + Math.floor((level - 3) * 1.5)),
    initialCrates: Math.min(30, 24 + Math.floor((level - 3) / 3)),
    crateCap: 28,
  };
}

function createTile(kind: PieceKind): Tile {
  tileSerial += 1;
  return {
    id: `${kind}-${tileSerial}-${Math.random().toString(16).slice(2)}`,
    kind,
    birth: Date.now(),
  };
}

function randomNormal(): NormalPieceKind {
  return normalKinds[Math.floor(Math.random() * normalKinds.length)];
}

function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

function inBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row < BOARD_SIZE && pos.col >= 0 && pos.col < BOARD_SIZE;
}

export function positionKey(pos: Position): string {
  return `${pos.row}-${pos.col}`;
}

export function isAdjacent(a: Position, b: Position): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

export function isNormalPiece(cell: Cell): cell is Tile & { kind: NormalPieceKind } {
  return !!cell && cell.kind !== 'crate';
}

function wouldMatchAt(board: Board, row: number, col: number, kind: NormalPieceKind): boolean {
  const leftOne = board[row]?.[col - 1];
  const leftTwo = board[row]?.[col - 2];
  const upOne = board[row - 1]?.[col];
  const upTwo = board[row - 2]?.[col];

  return (
    (leftOne?.kind === kind && leftTwo?.kind === kind) ||
    (upOne?.kind === kind && upTwo?.kind === kind)
  );
}

function createNormalBoard(): Board {
  const board: Board = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const cells: Cell[] = [];
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      let kind = randomNormal();
      let guard = 0;
      while (wouldMatchAt(board, row, col, kind) && guard < 12) {
        kind = randomNormal();
        guard += 1;
      }
      cells.push(createTile(kind));
    }
    board.push(cells);
  }

  return board;
}

function placeCrates(board: Board, count: number): Board {
  const next = cloneBoard(board);
  const candidates: Position[] = [];

  for (let row = 1; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const nearTopCenter = row < 3 && col > 2 && col < 6;
      if (!nearTopCenter) {
        candidates.push({ row, col });
      }
    }
  }

  shuffle(candidates);

  let placed = 0;
  for (const pos of candidates) {
    if (placed >= count) {
      break;
    }
    if (wouldCreateCrateBlock(next, pos)) {
      continue;
    }
    next[pos.row][pos.col] = createTile('crate');
    placed += 1;
  }

  return next;
}

function wouldCreateCrateBlock(board: Board, pos: Position): boolean {
  const checks = [
    [
      { row: pos.row, col: pos.col },
      { row: pos.row - 1, col: pos.col },
      { row: pos.row, col: pos.col - 1 },
      { row: pos.row - 1, col: pos.col - 1 },
    ],
    [
      { row: pos.row, col: pos.col },
      { row: pos.row - 1, col: pos.col },
      { row: pos.row, col: pos.col + 1 },
      { row: pos.row - 1, col: pos.col + 1 },
    ],
    [
      { row: pos.row, col: pos.col },
      { row: pos.row + 1, col: pos.col },
      { row: pos.row, col: pos.col - 1 },
      { row: pos.row + 1, col: pos.col - 1 },
    ],
    [
      { row: pos.row, col: pos.col },
      { row: pos.row + 1, col: pos.col },
      { row: pos.row, col: pos.col + 1 },
      { row: pos.row + 1, col: pos.col + 1 },
    ],
  ];

  return checks.some((group) =>
    group.every((cell) => {
      if (!inBounds(cell)) {
        return false;
      }
      return board[cell.row][cell.col]?.kind === 'crate' || (cell.row === pos.row && cell.col === pos.col);
    }),
  );
}

export function createInitialBoard(config: LevelConfig): Board {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const board = placeCrates(createNormalBoard(), config.initialCrates);
    if (findMatches(board).length === 0 && hasValidMove(board)) {
      return board;
    }
  }

  return preparePlayableBoard(placeCrates(createNormalBoard(), config.initialCrates));
}

export function swapCells(board: Board, a: Position, b: Position): Board {
  const next = cloneBoard(board);
  const from = next[a.row][a.col];
  next[a.row][a.col] = next[b.row][b.col];
  next[b.row][b.col] = from;
  return next;
}

export function trySwap(board: Board, a: Position, b: Position): { valid: boolean; board: Board; matches: Position[] } {
  const from = board[a.row]?.[a.col];
  const to = board[b.row]?.[b.col];

  if (!isAdjacent(a, b) || !isNormalPiece(from) || !isNormalPiece(to)) {
    return { valid: false, board, matches: [] };
  }

  const swapped = swapCells(board, a, b);
  const matches = findMatches(swapped);
  return { valid: matches.length > 0, board: matches.length > 0 ? swapped : board, matches };
}

export function findMatches(board: Board): Position[] {
  const matched = new Map<string, Position>();

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    let runStart = 0;
    for (let col = 1; col <= BOARD_SIZE; col += 1) {
      const prev = board[row][col - 1];
      const current = col < BOARD_SIZE ? board[row][col] : null;
      const sameRun = isNormalPiece(prev) && isNormalPiece(current) && prev.kind === current.kind;

      if (!sameRun) {
        const runLength = col - runStart;
        if (runLength >= 3 && isNormalPiece(prev)) {
          for (let runCol = runStart; runCol < col; runCol += 1) {
            const pos = { row, col: runCol };
            matched.set(positionKey(pos), pos);
          }
        }
        runStart = col;
      }
    }
  }

  for (let col = 0; col < BOARD_SIZE; col += 1) {
    let runStart = 0;
    for (let row = 1; row <= BOARD_SIZE; row += 1) {
      const prev = board[row - 1][col];
      const current = row < BOARD_SIZE ? board[row][col] : null;
      const sameRun = isNormalPiece(prev) && isNormalPiece(current) && prev.kind === current.kind;

      if (!sameRun) {
        const runLength = row - runStart;
        if (runLength >= 3 && isNormalPiece(prev)) {
          for (let runRow = runStart; runRow < row; runRow += 1) {
            const pos = { row: runRow, col };
            matched.set(positionKey(pos), pos);
          }
        }
        runStart = row;
      }
    }
  }

  return [...matched.values()];
}

export function clearMatches(
  board: Board,
  matches: Position[],
): { board: Board; cratesRemoved: number; damagedCrates: Position[] } {
  const next = cloneBoard(board);
  const damagedCrates = getAdjacentCrates(board, matches);

  matches.forEach((pos) => {
    next[pos.row][pos.col] = null;
  });

  damagedCrates.forEach((pos) => {
    next[pos.row][pos.col] = null;
  });

  return {
    board: next,
    cratesRemoved: damagedCrates.length,
    damagedCrates,
  };
}

function getAdjacentCrates(board: Board, matches: Position[]): Position[] {
  const crates = new Map<string, Position>();
  const directions = [
    { row: 1, col: 0 },
    { row: -1, col: 0 },
    { row: 0, col: 1 },
    { row: 0, col: -1 },
  ];

  matches.forEach((match) => {
    directions.forEach((direction) => {
      const pos = { row: match.row + direction.row, col: match.col + direction.col };
      if (inBounds(pos) && board[pos.row][pos.col]?.kind === 'crate') {
        crates.set(positionKey(pos), pos);
      }
    });
  });

  return [...crates.values()];
}

export function collapseAndRefill(board: Board, config: LevelConfig, goalRemaining: number): Board {
  const next: Board = Array.from({ length: BOARD_SIZE }, () => Array<Cell>(BOARD_SIZE).fill(null));
  let currentCrates = countCrates(board);
  const desiredCrates = Math.min(config.crateCap, Math.max(8, Math.ceil(goalRemaining * 0.55)));

  for (let col = 0; col < BOARD_SIZE; col += 1) {
    const column: Tile[] = [];
    for (let row = BOARD_SIZE - 1; row >= 0; row -= 1) {
      const cell = board[row][col];
      if (cell) {
        column.push(cell);
      }
    }

    let writeRow = BOARD_SIZE - 1;
    column.forEach((tile) => {
      next[writeRow][col] = tile;
      writeRow -= 1;
    });

    while (writeRow >= 0) {
      const shouldSpawnCrate =
        goalRemaining > currentCrates && currentCrates < desiredCrates && Math.random() < 0.34;
      const kind: PieceKind = shouldSpawnCrate ? 'crate' : randomNormal();
      if (kind === 'crate') {
        currentCrates += 1;
      }
      next[writeRow][col] = createTile(kind);
      writeRow -= 1;
    }
  }

  return next;
}

export function preparePlayableBoard(board: Board): Board {
  if (findMatches(board).length > 0 || hasValidMove(board)) {
    return board;
  }

  const next = cloneBoard(board);
  const positions: Position[] = [];
  const kinds: NormalPieceKind[] = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const cell = next[row][col];
      if (isNormalPiece(cell)) {
        positions.push({ row, col });
        kinds.push(cell.kind);
      }
    }
  }

  for (let attempt = 0; attempt < 160; attempt += 1) {
    shuffle(kinds);
    positions.forEach((pos, index) => {
      next[pos.row][pos.col] = createTile(kinds[index]);
    });
    if (findMatches(next).length === 0 && hasValidMove(next)) {
      return next;
    }
  }

  return next;
}

export function hasValidMove(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const here = board[row][col];
      if (!isNormalPiece(here)) {
        continue;
      }
      const neighbors = [
        { row, col: col + 1 },
        { row: row + 1, col },
      ];
      for (const neighbor of neighbors) {
        if (!inBounds(neighbor) || !isNormalPiece(board[neighbor.row][neighbor.col])) {
          continue;
        }
        if (findMatches(swapCells(board, { row, col }, neighbor)).length > 0) {
          return true;
        }
      }
    }
  }

  return false;
}

export function countCrates(board: Board): number {
  return board.flat().filter((cell) => cell?.kind === 'crate').length;
}

function shuffle<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}
