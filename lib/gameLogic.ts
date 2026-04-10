// Server-side game logic used by API routes for move validation
// This keeps the server authoritative — no client-side cheating

// ── Tic-Tac-Toe ────────────────────────────────

export type CellValue = 'X' | 'O' | null;

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],            // diags
];

export function checkWinner(board: CellValue[]): CellValue {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

export function getWinningLine(board: CellValue[]): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return line;
    }
  }
  return null;
}

export function isBoardFull(board: CellValue[]): boolean {
  return board.every((cell) => cell !== null);
}

// ── TTT State ──────────────────────────────────

export interface TTTState {
  board: CellValue[];
  winningLine: number[] | null;
}

export function createInitialTTTState(): TTTState {
  return {
    board: Array(9).fill(null),
    winningLine: null,
  };
}

export function applyTTTMove(
  state: TTTState,
  index: number,
  player: 'X' | 'O'
): { state: TTTState; winner: CellValue; isDraw: boolean } {
  if (index < 0 || index > 8) throw new Error('Invalid index');
  if (state.board[index] !== null) throw new Error('Cell occupied');

  const newBoard = [...state.board];
  newBoard[index] = player;
  const winner = checkWinner(newBoard);
  const winningLine = winner ? getWinningLine(newBoard) : null;
  const isDraw = !winner && isBoardFull(newBoard);

  return {
    state: { board: newBoard, winningLine },
    winner,
    isDraw,
  };
}

// ── Ultimate TTT State ─────────────────────────

export interface MiniBoardState {
  cells: CellValue[];
  winner: CellValue;
  isDraw: boolean;
}

export interface UltimateTTTState {
  macroBoard: MiniBoardState[];
  activeBoardIndex: number | null;
  macroWinningLine: number[] | null;
}

export function createInitialUltimateTTTState(): UltimateTTTState {
  return {
    macroBoard: Array.from({ length: 9 }, () => ({
      cells: Array(9).fill(null),
      winner: null,
      isDraw: false,
    })),
    activeBoardIndex: null,
    macroWinningLine: null,
  };
}

export function applyUltimateTTTMove(
  state: UltimateTTTState,
  macroIndex: number,
  cellIndex: number,
  player: 'X' | 'O'
): { state: UltimateTTTState; winner: CellValue; isDraw: boolean } {
  if (macroIndex < 0 || macroIndex > 8) throw new Error('Invalid macro index');
  if (cellIndex < 0 || cellIndex > 8) throw new Error('Invalid cell index');

  const mb = state.macroBoard[macroIndex];
  if (mb.winner || mb.isDraw) throw new Error('Board already settled');
  if (mb.cells[cellIndex] !== null) throw new Error('Cell occupied');

  // Check active board constraint
  if (state.activeBoardIndex !== null && state.activeBoardIndex !== macroIndex) {
    throw new Error('Must play in designated board');
  }

  // Apply move
  const newMacroBoard = state.macroBoard.map((board, i) => {
    if (i !== macroIndex) return { ...board };
    const newCells = [...board.cells];
    newCells[cellIndex] = player;
    const miniWinner = checkWinner(newCells);
    const miniDraw = !miniWinner && isBoardFull(newCells);
    return { cells: newCells, winner: miniWinner, isDraw: miniDraw };
  });

  // Check macro winner
  const macroWinners = newMacroBoard.map((b) => b.winner);
  const macroWinner = checkWinner(macroWinners);
  const allSettled = newMacroBoard.every((b) => b.winner || b.isDraw);
  const isDraw = !macroWinner && allSettled;

  let macroWinningLine: number[] | null = null;
  if (macroWinner) {
    macroWinningLine = getWinningLine(macroWinners);
  }

  // Determine next active board
  let nextActiveBoardIndex: number | null = null;
  if (!macroWinner && !isDraw) {
    const nextTarget = newMacroBoard[cellIndex];
    if (nextTarget.winner || nextTarget.isDraw) {
      nextActiveBoardIndex = null; // free choice
    } else {
      nextActiveBoardIndex = cellIndex;
    }
  }

  return {
    state: {
      macroBoard: newMacroBoard,
      activeBoardIndex: nextActiveBoardIndex,
      macroWinningLine,
    },
    winner: macroWinner,
    isDraw,
  };
}
