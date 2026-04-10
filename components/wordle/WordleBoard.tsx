'use client';

import { GuessRow, LetterState } from '@/types';

interface WordleBoardProps {
  guesses: GuessRow[];
  currentGuess: number;
  shake: boolean;
  revealedRow: number;
  invalidMessage: string;
  won: boolean;
  winRow: number;
}

function getTileColor(state: LetterState): string {
  switch (state) {
    case 'correct':
      return 'bg-correct border-correct';
    case 'present':
      return 'bg-present border-present';
    case 'absent':
      return 'bg-absent border-absent';
    case 'tbd':
      return 'bg-transparent border-border-hover';
    default:
      return 'bg-transparent border-border';
  }
}

export default function WordleBoard({
  guesses,
  currentGuess,
  shake,
  revealedRow,
  invalidMessage,
  won,
  winRow,
}: WordleBoardProps) {
  return (
    <div className="flex flex-col items-center gap-1.5" id="wordle-board">
      {/* Invalid word message */}
      {invalidMessage && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-text text-bg px-4 py-2 rounded-lg text-sm font-bold animate-fade-in z-10">
          {invalidMessage}
        </div>
      )}

      {guesses.map((row, rowIndex) => {
        const isCurrentRow = rowIndex === currentGuess;
        const isRevealing = rowIndex === revealedRow;
        const isWinRow = won && rowIndex === winRow;

        return (
          <div
            key={rowIndex}
            className={`flex gap-1.5 ${isCurrentRow && shake ? 'animate-shake' : ''}`}
          >
            {row.letters.map((letter, colIndex) => {
              const state = row.states[colIndex];
              const hasLetter = letter !== '';
              const isRevealed = state !== 'empty' && state !== 'tbd';

              return (
                <div
                  key={colIndex}
                  className={`
                    w-[56px] h-[56px] sm:w-[62px] sm:h-[62px]
                    flex items-center justify-center
                    text-2xl font-bold uppercase
                    border-2 rounded-lg
                    transition-colors duration-300
                    ${getTileColor(state)}
                    ${hasLetter && state === 'tbd' ? 'animate-pop' : ''}
                    ${isRevealing ? 'animate-flip' : ''}
                    ${isWinRow ? 'animate-win-bounce' : ''}
                  `}
                  style={{
                    animationDelay: isRevealing
                      ? `${colIndex * 200}ms`
                      : isWinRow
                      ? `${1200 + colIndex * 120}ms`
                      : '0ms',
                    animationFillMode: 'both',
                  }}
                >
                  <span className="select-none">{letter}</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
