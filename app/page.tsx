'use client';

import { useEffect, useState } from 'react';
import GameCard from '@/components/GameCard';
import { getStats } from '@/lib/gameStats';
import { GameStats } from '@/types';

const GAMES = [
  {
    title: 'Wordle',
    description:
      'Guess the hidden 5-letter word in 6 tries. Each guess reveals which letters are correct, present, or absent.',
    href: '/wordle',
    icon: '🔤',
    gradient: 'bg-correct',
  },
  {
    title: 'Tic-Tac-Toe',
    description:
      'Challenge an unbeatable AI powered by the Minimax algorithm. Can you force a draw?',
    href: '/tictactoe',
    icon: '❌',
    gradient: 'bg-accent',
  },
  {
    title: 'Tic-Toe-Tac',
    description:
      'Ultimate Tic-Tac-Toe — a 3×3 grid of mini boards. Strategy meets tactics in this mind-bending twist.',
    href: '/tictoetak',
    icon: '🧩',
    gradient: 'bg-o-player',
  },
];

export default function HomePage() {
  const [stats, setStats] = useState<GameStats | null>(null);

  useEffect(() => {
    setStats(getStats());
  }, []);

  function getGameStats(title: string): string | undefined {
    if (!stats) return undefined;
    switch (title) {
      case 'Wordle':
        return stats.wordle.played > 0
          ? `${stats.wordle.won}/${stats.wordle.played} won · ${stats.wordle.streak} streak`
          : undefined;
      case 'Tic-Tac-Toe':
        return stats.tictactoe.played > 0
          ? `${stats.tictactoe.wins}W ${stats.tictactoe.draws}D ${stats.tictactoe.losses}L`
          : undefined;
      case 'Tic-Toe-Tac':
        return stats.tictoetak.played > 0
          ? `${stats.tictoetak.played} played`
          : undefined;
      default:
        return undefined;
    }
  }

  return (
    <div className="animate-fade-in relative">
      {/* Premium Hero Section */}
      <div className="text-center mb-16 pt-12 relative">
        {/* Subtle animated background orb */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/20 blur-[120px] rounded-full pointer-events-none animate-pulse-glow" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-accent mb-8 shadow-sm backdrop-blur-sm animate-slide-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            v1.0 is now live
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 bg-gradient-to-br from-white via-white to-white/40 bg-clip-text text-transparent drop-shadow-sm leading-tight max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
            Enjoy your <br className="hidden md:block" />
            <span className="bg-gradient-to-r from-accent to-accent-hover bg-clip-text text-transparent">Gaming Experience</span>
          </h1>

          <p className="text-text-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-light animate-slide-up" style={{ animationDelay: '200ms' }}>
            Privacy First and secure open source Game collection for you to play with your Friends!
          </p>
        </div>
      </div>

      {/* Modern Game Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto relative z-10">
        {GAMES.map((game, i) => (
          <div
            key={game.title}
            className="animate-slide-up h-full"
            style={{ animationDelay: `${300 + i * 100}ms` }}
          >
            <GameCard
              title={game.title}
              description={game.description}
              href={game.href}
              icon={game.icon}
              gradient={game.gradient}
              stats={getGameStats(game.title)}
            />
          </div>
        ))}
      </div>

      {/* Elegant Footer Hint */}
      <div className="text-center mt-24 pb-8 text-text-muted text-sm flex flex-col items-center gap-4 animate-fade-in relative z-10" style={{ animationDelay: '600ms' }}>
        <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-border to-transparent" />
        <p className="opacity-60 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Select a game to start playing. You dont have to log in to play most games!
        </p>
      </div>
    </div>
  );
}
