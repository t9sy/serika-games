'use client';

import { useState, useCallback, useEffect } from 'react';
import { LetterState, GuessRow } from '@/types';
import { getRandomWord, isValidWord } from '@/lib/words';
import { updateWordleStats } from '@/lib/gameStats';
import { submitScore } from '@/lib/submitScore';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

function createEmptyRow(): GuessRow {
  return {
    letters: Array(WORD_LENGTH).fill(''),
    states: Array(WORD_LENGTH).fill('empty' as LetterState),
  };
}

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(WORD_LENGTH).fill('absent');
  const targetChars = target.split('');
  const guessChars = guess.split('');
  const used = Array(WORD_LENGTH).fill(false);

  // First pass: mark correct letters
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessChars[i] === targetChars[i]) {
      result[i] = 'correct';
      used[i] = true;
    }
  }

  // Second pass: mark present letters (handle duplicates properly)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    for (let j = 0; j < WORD_LENGTH; j++) {
      if (!used[j] && guessChars[i] === targetChars[j]) {
        result[i] = 'present';
        used[j] = true;
        break;
      }
    }
  }

  return result;
}

export interface UseWordleReturn {
  guesses: GuessRow[];
  currentGuess: number;
  gameOver: boolean;
  won: boolean;
  target: string;
  shake: boolean;
  invalidMessage: string;
  keyStates: Record<string, LetterState>;
  revealedRow: number;
  handleKey: (key: string) => void;
  resetGame: () => void;
}

export function useWordle(): UseWordleReturn {
  const [target, setTarget] = useState('');
  const [guesses, setGuesses] = useState<GuessRow[]>(() =>
    Array.from({ length: MAX_GUESSES }, createEmptyRow)
  );
  const [currentGuess, setCurrentGuess] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [shake, setShake] = useState(false);
  const [invalidMessage, setInvalidMessage] = useState('');
  const [keyStates, setKeyStates] = useState<Record<string, LetterState>>({});
  const [revealedRow, setRevealedRow] = useState(-1);

  // Initialize target word on client
  useEffect(() => {
    setTarget(getRandomWord());
  }, []);

  const resetGame = useCallback(() => {
    setTarget(getRandomWord());
    setGuesses(Array.from({ length: MAX_GUESSES }, createEmptyRow));
    setCurrentGuess(0);
    setGameOver(false);
    setWon(false);
    setShake(false);
    setInvalidMessage('');
    setKeyStates({});
    setRevealedRow(-1);
  }, []);

  const handleKey = useCallback(
    (key: string) => {
      if (gameOver || !target) return;

      if (key === 'ENTER') {
        const word = guesses[currentGuess].letters.join('');
        if (word.length < WORD_LENGTH) {
          setShake(true);
          setInvalidMessage('Not enough letters');
          setTimeout(() => {
            setShake(false);
            setInvalidMessage('');
          }, 600);
          return;
        }

        if (!isValidWord(word)) {
          setShake(true);
          setInvalidMessage('Not in word list');
          setTimeout(() => {
            setShake(false);
            setInvalidMessage('');
          }, 600);
          return;
        }

        const states = evaluateGuess(word, target);
        const newGuesses = [...guesses];
        newGuesses[currentGuess] = { letters: word.split(''), states };
        setGuesses(newGuesses);
        setRevealedRow(currentGuess);

        // Update keyboard state
        const newKeyStates = { ...keyStates };
        for (let i = 0; i < WORD_LENGTH; i++) {
          const letter = word[i];
          const newState = states[i];
          const existingState = newKeyStates[letter];

          // Priority: correct > present > absent
          if (
            !existingState ||
            newState === 'correct' ||
            (newState === 'present' && existingState !== 'correct')
          ) {
            newKeyStates[letter] = newState;
          }
        }
        setKeyStates(newKeyStates);

        const isWin = states.every((s) => s === 'correct');
        if (isWin) {
          setWon(true);
          setGameOver(true);
          updateWordleStats(true, currentGuess + 1);
          submitScore('wordle', 'win', currentGuess + 1);
        } else if (currentGuess + 1 >= MAX_GUESSES) {
          setGameOver(true);
          updateWordleStats(false);
          submitScore('wordle', 'loss');
        } else {
          setCurrentGuess(currentGuess + 1);
        }
        return;
      }

      if (key === 'BACKSPACE') {
        const newGuesses = [...guesses];
        const row = { ...newGuesses[currentGuess] };
        const letters = [...row.letters];
        const idx = letters.findLastIndex((l) => l !== '');
        if (idx >= 0) {
          letters[idx] = '';
          row.letters = letters;
          newGuesses[currentGuess] = row;
          setGuesses(newGuesses);
        }
        return;
      }

      // Regular letter
      if (/^[A-Z]$/.test(key)) {
        const newGuesses = [...guesses];
        const row = { ...newGuesses[currentGuess] };
        const letters = [...row.letters];
        const idx = letters.findIndex((l) => l === '');
        if (idx >= 0) {
          letters[idx] = key;
          const states = [...row.states];
          states[idx] = 'tbd';
          row.letters = letters;
          row.states = states;
          newGuesses[currentGuess] = row;
          setGuesses(newGuesses);
        }
      }
    },
    [guesses, currentGuess, gameOver, target, keyStates]
  );

  // Keyboard listener
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === 'ENTER' || key === 'BACKSPACE' || /^[A-Z]$/.test(key)) {
        handleKey(key);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKey]);

  return {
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
  };
}
