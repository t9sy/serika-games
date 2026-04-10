'use client';

import { CellState, Player } from '@/types';

interface BoardProps {
  board: CellState[];
  winningLine: number[] | null;
  isThinking: boolean;
  winner: Player;
  isDraw: boolean;
  onCellClick: (index: number) => void;
}

function CellContent({ value, isWinning }: { value: CellState; isWinning: boolean }) {
  if (!value) return null;

  if (value === 'X') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`w-8 h-8 sm:w-10 sm:h-10 text-x-player ${isWinning ? 'animate-win-bounce' : 'animate-cell-place'}`}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      >
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-8 h-8 sm:w-10 sm:h-10 text-o-player ${isWinning ? 'animate-win-bounce' : 'animate-cell-place'}`}
      stroke="currentColor"
      strokeWidth="3"
      fill="none"
    >
      <circle cx="12" cy="12" r="7" />
    </svg>
  );
}

export default function Board({
  board,
  winningLine,
  isThinking,
  winner,
  isDraw,
  onCellClick,
}: BoardProps) {
  const gameOver = !!winner || isDraw;

  return (
    <div className="grid grid-cols-3 gap-2 w-fit" id="tictactoe-board">
      {board.map((cell, index) => {
        const isWinCell = winningLine?.includes(index) ?? false;
        const isClickable = !cell && !gameOver && !isThinking;
        const winCellDelay = isWinCell && winningLine
          ? winningLine.indexOf(index) * 150
          : 0;

        return (
          <button
            key={index}
            onClick={() => onCellClick(index)}
            disabled={!isClickable}
            id={`ttt-cell-${index}`}
            className={`
              w-20 h-20 sm:w-24 sm:h-24
              flex items-center justify-center
              rounded-xl border-2 transition-all duration-200
              ${
                isWinCell
                  ? 'border-accent bg-accent/10 animate-win-glow'
                  : 'border-border bg-surface hover:border-border-hover'
              }
              ${isClickable ? 'cursor-pointer hover:bg-surface-light' : 'cursor-not-allowed'}
              ${gameOver && !isWinCell ? 'opacity-40' : ''}
            `}
            style={{
              ['--glow-color' as string]: winner === 'X'
                ? 'rgba(81, 74, 240, 0.4)'
                : 'rgba(249, 117, 131, 0.4)',
              animationDelay: isWinCell ? `${winCellDelay}ms` : '0ms',
            }}
          >
            <CellContent value={cell} isWinning={isWinCell} />
          </button>
        );
      })}
    </div>
  );
}
