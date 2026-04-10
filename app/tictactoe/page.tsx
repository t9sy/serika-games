'use client';

import Board from '@/components/tictactoe/Board';
import { useTicTacToe } from '@/components/tictactoe/useTicTacToe';
import Confetti from '@/components/Confetti';
import Link from 'next/link';

export default function TicTacToePage() {
  const {
    board,
    currentPlayer,
    winner,
    isDraw,
    winningLine,
    isThinking,
    handleClick,
    resetGame,
  } = useTicTacToe();

  const gameOver = !!winner || isDraw;

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in" id="tictactoe-page">
      {/* Confetti when player wins (beating minimax shouldn't happen, but just in case) */}
      <Confetti active={winner === 'X'} />

      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tighter mb-1">Tic-Tac-Toe</h1>
        <p className="text-text-muted text-sm">You are X · AI is O</p>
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
                    ? 'bg-correct/10 border-correct/30 text-correct'
                    : winner === 'O'
                    ? 'bg-o-player/10 border-o-player/30 text-o-player'
                    : 'bg-present/10 border-present/30 text-present'
                }
              `}
            >
              {winner && <div className="absolute inset-0 animate-win-shimmer" />}
              <span className="relative z-10">
                <span className={winner ? 'animate-trophy inline-block' : ''}>
                  {winner === 'X' ? '🏆' : winner === 'O' ? '🤖' : '🤝'}
                </span>
                {' '}
                {winner === 'X'
                  ? 'You win! (Impossible, but okay!)'
                  : winner === 'O'
                  ? 'AI wins!'
                  : 'Draw!'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-text-muted">
            {isThinking ? (
              <>
                <div className="w-3 h-3 rounded-full bg-o-player animate-pulse" />
                <span>AI is thinking…</span>
              </>
            ) : (
              <>
                <div className="w-3 h-3 rounded-full bg-x-player animate-pulse" />
                <span>Your turn ({currentPlayer})</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Board */}
      <Board
        board={board}
        winningLine={winningLine}
        isThinking={isThinking}
        winner={winner}
        isDraw={isDraw}
        onCellClick={handleClick}
      />

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={resetGame}
          id="ttt-reset"
          className="px-5 py-2.5 rounded-lg bg-surface border border-border hover:border-accent/50 hover:bg-surface-light text-sm font-medium text-text-muted hover:text-text transition-all duration-200 cursor-pointer"
        >
          New Game
        </button>
        <Link
          href="/play/tictactoe"
          className="px-5 py-2.5 rounded-lg bg-accent/10 border border-accent/20 text-sm font-medium text-accent hover:bg-accent/20 hover:border-accent/40 transition-all duration-200"
        >
          🌐 Play Online
        </Link>
      </div>
    </div>
  );
}
