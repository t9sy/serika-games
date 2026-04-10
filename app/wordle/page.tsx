'use client';

import WordleBoard from '@/components/wordle/WordleBoard';
import WordleKeyboard from '@/components/wordle/WordleKeyboard';
import { useWordle } from '@/components/wordle/useWordle';
import Confetti from '@/components/Confetti';

export default function WordlePage() {
  const {
    guesses,
    currentGuess,
    gameOver,
    won,
    target,
    shake,
    invalidMessage,
    keyStates,
    revealedRow,
    handleKey,
    resetGame,
  } = useWordle();

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in" id="wordle-page">
      {/* Confetti on win */}
      <Confetti active={won} />

      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tighter mb-1">Wordle</h1>
        <p className="text-text-muted text-sm">
          Guess the word in 6 tries
        </p>
      </div>

      {/* Game Over Banner */}
      {gameOver && (
        <div className="animate-slide-up w-full max-w-sm">
          <div
            className={`
              relative overflow-hidden rounded-xl border p-4 text-center
              ${
                won
                  ? 'bg-correct/10 border-correct/30 text-correct'
                  : 'bg-o-player/10 border-o-player/30 text-o-player'
              }
            `}
          >
            {/* Shimmer overlay on win */}
            {won && <div className="absolute inset-0 animate-win-shimmer" />}

            <div className="relative z-10">
              <p className="font-bold text-lg mb-1">
                <span className={won ? 'animate-trophy inline-block' : ''}>
                  {won ? '🏆' : '😔'}
                </span>
                {' '}
                {won ? 'Brilliant!' : 'Game Over'}
              </p>
              <p className="text-sm opacity-80">
                {won
                  ? `You got it in ${currentGuess + 1} ${currentGuess === 0 ? 'guess' : 'guesses'}!`
                  : `The word was ${target}`}
              </p>
              <button
                onClick={resetGame}
                id="wordle-play-again"
                className="mt-3 px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Board */}
      <div className="relative">
        <WordleBoard
          guesses={guesses}
          currentGuess={currentGuess}
          shake={shake}
          revealedRow={revealedRow}
          invalidMessage={invalidMessage}
          won={won}
          winRow={won ? currentGuess : -1}
        />
      </div>

      {/* Keyboard */}
      <WordleKeyboard onKey={handleKey} keyStates={keyStates} />
    </div>
  );
}
