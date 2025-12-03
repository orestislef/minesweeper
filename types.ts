export enum CellValue {
  EMPTY = 0,
  MINE = -1,
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST',
}

export enum DifficultyLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  EXPERT = 'EXPERT',
}

export interface CellData {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export interface DifficultyConfig {
  rows: number;
  cols: number;
  mines: number;
  name: string;
}

export const DIFFICULTIES: Record<DifficultyLevel, DifficultyConfig> = {
  [DifficultyLevel.BEGINNER]: { rows: 9, cols: 9, mines: 10, name: 'Beginner' },
  [DifficultyLevel.INTERMEDIATE]: { rows: 16, cols: 16, mines: 40, name: 'Intermediate' },
  [DifficultyLevel.EXPERT]: { rows: 16, cols: 30, mines: 99, name: 'Expert' },
};
