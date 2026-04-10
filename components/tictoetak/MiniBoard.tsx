'use client';

import { MacroBoardCell, Player } from '@/types';

interface MiniBoardProps {
  macro: MacroBoardCell;
  macroIndex: number;
  isActive: boolean;
  isPlayable: boolean;
  gameOver: boolean;
  onCellClick: (macroIndex: number, cellIndex: number) => void;
}

function CellContent({ value }: { value: Player }) {
  if (!value) return null;

  if (value === 'X') {
    return (
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full p-0.5 text-x-player"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      >
        <line x1="7" y1="7" x2="17" y2="17" />
        <line x1="17" y1="7" x2="7" y2="17" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="w-full h-full p-0.5 text-o-player"
      stroke="currentColor"
      strokeWidth="3"
      fill="none"
    >
      <circle cx="12" cy="12" r="6" />
    </svg>
  );
}

function WinnerOverlay({ winner }: { winner: Player }) {
  if (!winner) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-bg/70 rounded-xl animate-fade-in backdrop-blur-sm z-10">
      {winner === 'X' ? (
        <svg
          viewBox="0 0 24 24"
          className="w-12 h-12 text-x-player"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        >
          <line x1="6" y1="6" x2="18" y2="18" />
          <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="w-12 h-12 text-o-player"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="none"
        >
          <circle cx="12" cy="12" r="7" />
        </svg>
      )}
    </div>
  );
}

export default function MiniBoard({
  macro,
  macroIndex,
  isActive,
  isPlayable,
  gameOver,
  onCellClick,
}: MiniBoardProps) {
  const isSettled = !!macro.winner || macro.isDraw;

  return (
    <div
      className={`
        relative rounded-xl border-2 p-1 sm:p-1.5 transition-all duration-300
        ${
          isActive && !gameOver
            ? 'border-accent shadow-[0_0_16px_rgba(81,74,240,0.25)] animate-pulse-glow'
            : isPlayable && !gameOver
            ? 'border-accent/40'
            : 'border-border'
        }
        ${isSettled ? 'bg-surface/50' : 'bg-surface'}
        ${macro.isDraw && !macro.winner ? 'opacity-60' : ''}
      `}
      id={`macro-cell-${macroIndex}`}
    >
      {/* Winner overlay */}
      <WinnerOverlay winner={macro.winner} />

      {/* Mini grid */}
      <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
        {macro.cells.map((cell, cellIndex) => {
          const canClick = isPlayable && !cell && !isSettled && !gameOver;

          return (
            <button
              key={cellIndex}
              onClick={() => canClick && onCellClick(macroIndex, cellIndex)}
              disabled={!canClick}
              id={`cell-${macroIndex}-${cellIndex}`}
              className={`
                w-6 h-6 sm:w-8 sm:h-8 md:w-9 md:h-9
                flex items-center justify-center
                rounded-md transition-all duration-150
                ${
                  canClick
                    ? 'cursor-pointer bg-white/5 hover:bg-accent/15'
                    : 'cursor-not-allowed bg-transparent'
                }
              `}
            >
              <CellContent value={cell} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
