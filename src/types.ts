export const BOARD_SIZE = 9;

export type NormalPieceKind = 'redGem' | 'blueShield' | 'yellowCrown' | 'greenClover';
export type PieceKind = NormalPieceKind | 'crate';

export interface Tile {
  id: string;
  kind: PieceKind;
  birth: number;
}

export type Cell = Tile | null;
export type Board = Cell[][];

export interface Position {
  row: number;
  col: number;
}

export interface LevelConfig {
  level: number;
  moves: number;
  goal: number;
  initialCrates: number;
  crateCap: number;
}

export interface ProgressState {
  currentLevel: number;
  coins: number;
  lives: number;
  potion: number;
  completedLevels: number[];
  unlockedBoosters: string[];
}

export type Screen = 'home' | 'game' | 'journey';
