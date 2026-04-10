'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Player, CellState, MiniBoard, MacroBoardCell } from '@/types';
import { updateTicToeTacStats } from '@/lib/gameStats';
import { submitScore } from '@/lib/submitScore';

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function createEmptyMiniBoard(): MiniBoard {
  return [null, null, null, null, null, null, null, null, null];
}

function createEmptyMacroBoardCell(): MacroBoardCell {
  return {
    cells: createEmptyMiniBoard(),
    winner: null,
    isDraw: false,
  };
}

function checkWinner(cells: CellState[]): Player {
  for (const [a, b, c] of WINNING_LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return cells[a];
    }
  }
  return null;
}

function isBoardFull(cells: CellState[]): boolean {
  return cells.every((cell) => cell !== null);
}

export interface UseTicToeTacReturn {
  macroBoard: MacroBoardCell[];
  currentPlayer: Player;
  activeBoardIndex: number | null;
  winner: Player;
  isDraw: boolean;
  macroWinningLine: number[] | null;
  handleCellClick: (macroIndex: number, cellIndex: number) => void;
  resetGame: () => void;
  isBoardPlayable: (macroIndex: number) => boolean;
}

export function useTicToeTac(): UseTicToeTacReturn {
  const [macroBoard, setMacroBoard] = useState<MacroBoardCell[]>(() =>
    Array.from({ length: 9 }, createEmptyMacroBoardCell)
  );
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [activeBoardIndex, setActiveBoardIndex] = useState<number | null>(null);
  const [winner, setWinner] = useState<Player>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [macroWinningLine, setMacroWinningLine] = useState<number[] | null>(null);
  const statsRecorded = useRef(false);

  // Record stats
  useEffect(() => {
    if (statsRecorded.current) return;
    if (winner === 'X') {
      updateTicToeTacStats('x');
      submitScore('tictoetak', 'win');
      statsRecorded.current = true;
    } else if (winner === 'O') {
      updateTicToeTacStats('o');
      submitScore('tictoetak', 'win');
      statsRecorded.current = true;
    } else if (isDraw) {
      updateTicToeTacStats('draw');
      submitScore('tictoetak', 'draw');
      statsRecorded.current = true;
    }
  }, [winner, isDraw]);

  const isBoardPlayable = useCallback(
    (macroIndex: number): boolean => {
      if (winner || isDraw) return false;
      const cell = macroBoard[macroIndex];
      if (cell.winner || cell.isDraw) return false;
      if (activeBoardIndex === null) return true;
      return macroIndex === activeBoardIndex;
    },
    [macroBoard, activeBoardIndex, winner, isDraw]
  );

  const handleCellClick = useCallback(
    (macroIndex: number, cellIndex: number) => {
      if (!isBoardPlayable(macroIndex)) return;
      if (macroBoard[macroIndex].cells[cellIndex] !== null) return;
      if (winner || isDraw) return;

      const newMacroBoard = macroBoard.map((mb, i) => {
        if (i !== macroIndex) return mb;
        const newCells = [...mb.cells] as MiniBoard;
        newCells[cellIndex] = currentPlayer;
        const miniWinner = checkWinner(newCells);
        const miniDraw = !miniWinner && isBoardFull(newCells);
        return {
          cells: newCells,
          winner: miniWinner,
          isDraw: miniDraw,
        };
      });

      // Check macro winner
      const macroWinners: CellState[] = newMacroBoard.map((mb) => mb.winner);
      const macroWinner = checkWinner(macroWinners);
      const allSettled = newMacroBoard.every((mb) => mb.winner || mb.isDraw);

      if (macroWinner) {
        // Find winning line
        for (const line of WINNING_LINES) {
          const [a, b, c] = line;
          if (
            macroWinners[a] &&
            macroWinners[a] === macroWinners[b] &&
            macroWinners[a] === macroWinners[c]
          ) {
            setMacroWinningLine(line);
            break;
          }
        }
      }

      setMacroBoard(newMacroBoard);

      if (macroWinner) {
        setWinner(macroWinner);
        return;
      }

      if (allSettled) {
        setIsDraw(true);
        return;
      }

      // Determine next active board
      const nextTarget = newMacroBoard[cellIndex];
      if (nextTarget.winner || nextTarget.isDraw) {
        setActiveBoardIndex(null); // free choice
      } else {
        setActiveBoardIndex(cellIndex);
      }

      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
    },
    [macroBoard, currentPlayer, winner, isDraw, isBoardPlayable]
  );

  const resetGame = useCallback(() => {
    setMacroBoard(Array.from({ length: 9 }, createEmptyMacroBoardCell));
    setCurrentPlayer('X');
    setActiveBoardIndex(null);
    setWinner(null);
    setIsDraw(false);
    setMacroWinningLine(null);
    statsRecorded.current = false;
  }, []);

  return {
    macroBoard,
    currentPlayer,
    activeBoardIndex,
    winner,
    isDraw,
    macroWinningLine,
    handleCellClick,
    resetGame,
    isBoardPlayable,
  };
}
