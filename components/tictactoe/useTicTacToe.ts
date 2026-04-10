'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Player, CellState } from '@/types';
import { updateTicTacToeStats } from '@/lib/gameStats';
import { submitScore } from '@/lib/submitScore';

type Board = CellState[];

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],           // diagonals
];

function checkWinner(board: Board): Player {
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function getWinningLine(board: Board): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return line;
    }
  }
  return null;
}

function isBoardFull(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

function getAvailableMoves(board: Board): number[] {
  return board.reduce<number[]>((moves, cell, idx) => {
    if (cell === null) moves.push(idx);
    return moves;
  }, []);
}

// Minimax algorithm — unbeatable AI
function minimax(
  board: Board,
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number
): number {
  const winner = checkWinner(board);
  if (winner === 'O') return 10 - depth; // AI wins
  if (winner === 'X') return depth - 10; // Human wins
  if (isBoardFull(board)) return 0;      // Draw

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of getAvailableMoves(board)) {
      board[move] = 'O';
      const evaluation = minimax(board, depth + 1, false, alpha, beta);
      board[move] = null;
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of getAvailableMoves(board)) {
      board[move] = 'X';
      const evaluation = minimax(board, depth + 1, true, alpha, beta);
      board[move] = null;
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function getBestMove(board: Board): number {
  let bestScore = -Infinity;
  let bestMove = -1;
  const moves = getAvailableMoves(board);

  for (const move of moves) {
    board[move] = 'O';
    const score = minimax(board, 0, false, -Infinity, Infinity);
    board[move] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

export interface UseTicTacToeReturn {
  board: Board;
  currentPlayer: Player;
  winner: Player;
  isDraw: boolean;
  winningLine: number[] | null;
  isThinking: boolean;
  handleClick: (index: number) => void;
  resetGame: () => void;
}

export function useTicTacToe(): UseTicTacToeReturn {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [winner, setWinner] = useState<Player>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const statsRecorded = useRef(false);

  // AI move
  useEffect(() => {
    if (currentPlayer !== 'O' || winner || isDraw) return;

    setIsThinking(true);
    const timeoutId = setTimeout(() => {
      const newBoard = [...board];
      const move = getBestMove(newBoard);
      if (move >= 0) {
        newBoard[move] = 'O';
        setBoard(newBoard);

        const newWinner = checkWinner(newBoard);
        if (newWinner) {
          setWinner(newWinner);
          setWinningLine(getWinningLine(newBoard));
        } else if (isBoardFull(newBoard)) {
          setIsDraw(true);
        } else {
          setCurrentPlayer('X');
        }
      }
      setIsThinking(false);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [currentPlayer, board, winner, isDraw]);

  // Record stats
  useEffect(() => {
    if (statsRecorded.current) return;
    if (winner === 'X') {
      updateTicTacToeStats('win');
      submitScore('tictactoe', 'win');
      statsRecorded.current = true;
    } else if (winner === 'O') {
      updateTicTacToeStats('loss');
      submitScore('tictactoe', 'loss');
      statsRecorded.current = true;
    } else if (isDraw) {
      updateTicTacToeStats('draw');
      submitScore('tictactoe', 'draw');
      statsRecorded.current = true;
    }
  }, [winner, isDraw]);

  const handleClick = useCallback(
    (index: number) => {
      if (board[index] || winner || isDraw || currentPlayer !== 'X' || isThinking) return;

      const newBoard = [...board];
      newBoard[index] = 'X';
      setBoard(newBoard);

      const newWinner = checkWinner(newBoard);
      if (newWinner) {
        setWinner(newWinner);
        setWinningLine(getWinningLine(newBoard));
      } else if (isBoardFull(newBoard)) {
        setIsDraw(true);
      } else {
        setCurrentPlayer('O');
      }
    },
    [board, winner, isDraw, currentPlayer, isThinking]
  );

  const resetGame = useCallback(() => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setWinner(null);
    setIsDraw(false);
    setWinningLine(null);
    setIsThinking(false);
    statsRecorded.current = false;
  }, []);

  return {
    board,
    currentPlayer,
    winner,
    isDraw,
    winningLine,
    isThinking,
    handleClick,
    resetGame,
  };
}
