// ── lib/gameStats.ts ──────────────────────────────

import { GameStats } from '@/types';

const STORAGE_KEY = 'serika-games-stats';

const DEFAULT_STATS: GameStats = {
  wordle: {
    played: 0,
    won: 0,
    streak: 0,
    maxStreak: 0,
    distribution: [0, 0, 0, 0, 0, 0],
  },
  tictactoe: {
    played: 0,
    wins: 0,
    losses: 0,
    draws: 0,
  },
  tictoetak: {
    played: 0,
    xWins: 0,
    oWins: 0,
    draws: 0,
  },
};

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function getStats(): GameStats {
  if (!isClient()) return { ...DEFAULT_STATS };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as GameStats;
    // Merge with defaults in case of schema changes
    return {
      wordle: { ...DEFAULT_STATS.wordle, ...parsed.wordle },
      tictactoe: { ...DEFAULT_STATS.tictactoe, ...parsed.tictactoe },
      tictoetak: { ...DEFAULT_STATS.tictoetak, ...parsed.tictoetak },
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: GameStats): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Storage full or unavailable — silently fail
  }
}

export function updateWordleStats(won: boolean, guessCount?: number): void {
  const stats = getStats();
  stats.wordle.played++;
  if (won && guessCount !== undefined) {
    stats.wordle.won++;
    stats.wordle.streak++;
    stats.wordle.maxStreak = Math.max(stats.wordle.maxStreak, stats.wordle.streak);
    stats.wordle.distribution[guessCount - 1]++;
  } else {
    stats.wordle.streak = 0;
  }
  saveStats(stats);
}

export function updateTicTacToeStats(result: 'win' | 'loss' | 'draw'): void {
  const stats = getStats();
  stats.tictactoe.played++;
  if (result === 'win') stats.tictactoe.wins++;
  else if (result === 'loss') stats.tictactoe.losses++;
  else stats.tictactoe.draws++;
  saveStats(stats);
}

export function updateTicToeTacStats(result: 'x' | 'o' | 'draw'): void {
  const stats = getStats();
  stats.tictoetak.played++;
  if (result === 'x') stats.tictoetak.xWins++;
  else if (result === 'o') stats.tictoetak.oWins++;
  else stats.tictoetak.draws++;
  saveStats(stats);
}

export function resetStats(): void {
  if (!isClient()) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Silently fail
  }
}
