'use client';

import MetaBoard from '@/components/tictoetak/MetaBoard';
import { useTicToeTac } from '@/components/tictoetak/useTicToeTac';
import Confetti from '@/components/Confetti';
import Link from 'next/link';

export default function TicToeTacPage() {
  const {
    macroBoard,
    currentPlayer,
    activeBoardIndex,
    winner,
    isDraw,
    macroWinningLine,
    handleCellClick,
    resetGame,
    isBoardPlayable,
  } = useTicToeTac();

  const gameOver = !!winner || isDraw;

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in" id="tictoetak-page">
      {/* Confetti on any win */}
      <Confetti active={!!winner} />

      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tighter mb-1">Tic-Toe-Tac</h1>
        <p className="text-text-muted text-sm">
          Ultimate Tic-Tac-Toe — 2 Players
        </p>
      </div>

      {/* Status */}
      <div className="h-10 flex items-center">
        {gameOver ? (
          <div className="animate-slide-up">
            <div
              className={`
                relative overflow-hidden rounded-xl border px-5 py-2 text-center text-sm font-medium
                ${
                  winner === 'X'
                    ? 'bg-x-player/10 border-x-player/30 text-x-player'
                    : winner === 'O'
                    ? 'bg-o-player/10 border-o-player/30 text-o-player'
                    : 'bg-present/10 border-present/30 text-present'
                }
              `}
            >
              {winner && <div className="absolute inset-0 animate-win-shimmer" />}
              <span className="relative z-10">
                <span className={winner ? 'animate-trophy inline-block' : ''}>
                  {winner ? '🏆' : '🤝'}
                </span>
                {' '}
                {winner
                  ? `Player ${winner} wins!`
                  : 'Draw!'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full animate-pulse ${
                  currentPlayer === 'X' ? 'bg-x-player' : 'bg-o-player'
                }`}
              />
              <span className="text-text-muted">
                Player {currentPlayer}&apos;s turn
              </span>
            </div>
            {activeBoardIndex !== null ? (
              <span className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                Board {activeBoardIndex + 1}
              </span>
            ) : (
              <span className="text-xs text-correct bg-correct/10 px-2 py-0.5 rounded-full">
                Free choice
              </span>
            )}
          </div>
        )}
      </div>

      {/* Board */}
      <MetaBoard
        macroBoard={macroBoard}
        activeBoardIndex={activeBoardIndex}
        gameOver={gameOver}
        winner={winner}
        macroWinningLine={macroWinningLine}
        isBoardPlayable={isBoardPlayable}
        onCellClick={handleCellClick}
      />

      {/* How to play */}
      <div className="max-w-md text-center space-y-2">
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={resetGame}
            id="ttt-meta-reset"
            className="px-5 py-2.5 rounded-lg bg-surface border border-border hover:border-accent/50 hover:bg-surface-light text-sm font-medium text-text-muted hover:text-text transition-all duration-200 cursor-pointer"
          >
            New Game
          </button>
          <Link
            href="/play/tictoetak"
            className="px-5 py-2.5 rounded-lg bg-accent/10 border border-accent/20 text-sm font-medium text-accent hover:bg-accent/20 hover:border-accent/40 transition-all duration-200"
          >
            🌐 Play Online
          </Link>
        </div>

        <details className="text-xs text-text-muted mt-4">
          <summary className="cursor-pointer hover:text-text transition-colors">
            How to play
          </summary>
          <div className="mt-2 text-left space-y-1 p-3 rounded-lg bg-surface border border-border">
            <p>• The board is a 3×3 grid of smaller 3×3 grids.</p>
            <p>• Win a small grid to claim that square on the big grid.</p>
            <p>• The cell you play in determines which small grid your opponent must play in next.</p>
            <p>• If sent to a completed grid, your opponent can play anywhere.</p>
            <p>• Win three small grids in a row to win the game!</p>
          </div>
        </details>
      </div>
    </div>
  );
}
