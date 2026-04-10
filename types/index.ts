// ── types/index.ts ──────────────────────────────

export type Player = 'X' | 'O' | null;

export type CellState = Player;

export type MiniBoard = [
  CellState, CellState, CellState,
  CellState, CellState, CellState,
  CellState, CellState, CellState
];

export interface MacroBoardCell {
  cells: MiniBoard;
  winner: Player;
  isDraw: boolean;
}

export type MacroBoard = [
  MacroBoardCell, MacroBoardCell, MacroBoardCell,
  MacroBoardCell, MacroBoardCell, MacroBoardCell,
  MacroBoardCell, MacroBoardCell, MacroBoardCell
];

export interface TicToeTacState {
  macroBoard: MacroBoard;
  currentPlayer: Player;
  activeBoardIndex: number | null; // null = free choice
  winner: Player;
  isDraw: boolean;
}

export type LetterState = 'correct' | 'present' | 'absent' | 'empty' | 'tbd';

export interface GuessRow {
  letters: string[];
  states: LetterState[];
}

export interface GameStats {
  wordle: {
    played: number;
    won: number;
    streak: number;
    maxStreak: number;
    distribution: number[]; // index 0 = won in 1, etc.
  };
  tictactoe: {
    played: number;
    wins: number;
    losses: number;
    draws: number;
  };
  tictoetak: {
    played: number;
    xWins: number;
    oWins: number;
    draws: number;
  };
}
