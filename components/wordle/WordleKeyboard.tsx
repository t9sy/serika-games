'use client';

import { LetterState } from '@/types';

interface WordleKeyboardProps {
  onKey: (key: string) => void;
  keyStates: Record<string, LetterState>;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
];

function getKeyColor(state: LetterState | undefined): string {
  switch (state) {
    case 'correct':
      return 'bg-correct hover:bg-correct/90 text-white';
    case 'present':
      return 'bg-present hover:bg-present/90 text-white';
    case 'absent':
      return 'bg-absent/80 hover:bg-absent text-text-muted';
    default:
      return 'bg-surface-light hover:bg-white/15 text-text';
  }
}

export default function WordleKeyboard({
  onKey,
  keyStates,
}: WordleKeyboardProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 w-full max-w-[500px] mx-auto" id="wordle-keyboard">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1 sm:gap-1.5 w-full justify-center">
          {row.map((key) => {
            const isWide = key === 'ENTER' || key === 'BACKSPACE';
            const displayKey =
              key === 'BACKSPACE' ? (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <line x1="18" y1="9" x2="12" y2="15" />
                  <line x1="12" y1="9" x2="18" y2="15" />
                </svg>
              ) : (
                key
              );

            return (
              <button
                key={key}
                onClick={() => onKey(key)}
                id={`key-${key.toLowerCase()}`}
                className={`
                  ${isWide ? 'flex-[1.5]' : 'flex-1'}
                  h-[50px] sm:h-[56px]
                  flex items-center justify-center
                  rounded-lg font-bold
                  text-xs sm:text-sm
                  transition-all duration-150
                  active:scale-95
                  cursor-pointer
                  select-none
                  ${getKeyColor(keyStates[key])}
                `}
              >
                {displayKey}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
