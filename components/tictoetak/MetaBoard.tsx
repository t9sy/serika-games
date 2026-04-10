'use client';

import { MacroBoardCell, Player } from '@/types';
import MiniBoardComponent from './MiniBoard';

interface MetaBoardProps {
  macroBoard: MacroBoardCell[];
  activeBoardIndex: number | null;
  gameOver: boolean;
  winner: Player;
  macroWinningLine: number[] | null;
  isBoardPlayable: (index: number) => boolean;
  onCellClick: (macroIndex: number, cellIndex: number) => void;
}

export default function MetaBoard({
  macroBoard,
  activeBoardIndex,
  gameOver,
  winner,
  macroWinningLine,
  isBoardPlayable,
  onCellClick,
}: MetaBoardProps) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4 rounded-2xl bg-bg border border-border" id="meta-board">
      {macroBoard.map((macro, macroIndex) => {
        const isActive =
          activeBoardIndex === null
            ? isBoardPlayable(macroIndex)
            : macroIndex === activeBoardIndex;
        const isPlayable = isBoardPlayable(macroIndex);
        const isWinCell = macroWinningLine?.includes(macroIndex) ?? false;
        const winCellOrder = isWinCell && macroWinningLine
          ? macroWinningLine.indexOf(macroIndex)
          : 0;

        return (
          <div
            key={macroIndex}
            className={`transition-all duration-500 ${
              isWinCell
                ? 'scale-105 animate-win-glow rounded-xl'
                : gameOver && !isWinCell
                ? 'opacity-40 scale-95'
                : ''
            }`}
            style={{
              ['--glow-color' as string]: winner === 'X'
                ? 'rgba(81, 74, 240, 0.4)'
                : winner === 'O'
                ? 'rgba(249, 117, 131, 0.4)'
                : 'transparent',
              animationDelay: isWinCell ? `${winCellOrder * 200}ms` : '0ms',
            }}
          >
            <MiniBoardComponent
              macro={macro}
              macroIndex={macroIndex}
              isActive={isActive}
              isPlayable={isPlayable}
              gameOver={gameOver}
              onCellClick={onCellClick}
            />
          </div>
        );
      })}
    </div>
  );
}
