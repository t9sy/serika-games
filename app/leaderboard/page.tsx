'use client';

import { useEffect, useState } from 'react';

interface LeaderboardEntry {
  userId: string;
  userName: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  avgValue: number | null;
}

const GAMES = [
  { key: 'wordle', label: 'Wordle', icon: '🔤' },
  { key: 'tictactoe', label: 'Tic-Tac-Toe', icon: '❌' },
  { key: 'tictoetak', label: 'Tic-Toe-Tac', icon: '🧩' },
];

function getRankBadge(rank: number): string {
  if (rank === 0) return '🥇';
  if (rank === 1) return '🥈';
  if (rank === 2) return '🥉';
  return `${rank + 1}`;
}

function getWinRate(wins: number, played: number): string {
  if (played === 0) return '0%';
  return `${Math.round((wins / played) * 100)}%`;
}

export default function LeaderboardPage() {
  const [activeGame, setActiveGame] = useState('wordle');
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/scores?game=${activeGame}`)
      .then((res) => res.json())
      .then((json) => {
        setData(json.leaderboard || []);
        setLoading(false);
      })
      .catch(() => {
        setData([]);
        setLoading(false);
      });
  }, [activeGame]);

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tighter mb-2">Leaderboard</h1>
        <p className="text-text-muted text-sm">
          See how you stack up against other players
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex rounded-xl bg-surface/50 border border-white/[0.05] p-1 backdrop-blur-md">
          {GAMES.map((game) => (
            <button
              key={game.key}
              onClick={() => setActiveGame(game.key)}
              className={`
                flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer
                ${
                  activeGame === game.key
                    ? 'bg-accent text-white shadow-lg shadow-accent/25'
                    : 'text-text-muted hover:text-text hover:bg-white/5'
                }
              `}
            >
              <span className="text-base">{game.icon}</span>
              <span className="hidden sm:inline">{game.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.05] bg-surface/50 backdrop-blur-md">
        {/* Gradient orb */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-accent/10 blur-[100px] rounded-full pointer-events-none" />

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              <span className="text-text-muted text-sm">Loading scores…</span>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-text-muted">
            <span className="text-4xl mb-4">🏁</span>
            <p className="text-lg font-medium mb-1">No scores yet</p>
            <p className="text-sm opacity-60">Be the first to play and claim the top spot!</p>
          </div>
        ) : (
          <table className="w-full relative z-10">
            <thead>
              <tr className="border-b border-white/[0.05] text-text-muted text-xs uppercase tracking-wider">
                <th className="py-4 px-6 text-left font-medium">Rank</th>
                <th className="py-4 px-6 text-left font-medium">Player</th>
                <th className="py-4 px-4 text-center font-medium">Played</th>
                <th className="py-4 px-4 text-center font-medium">Wins</th>
                {activeGame !== 'wordle' && (
                  <>
                    <th className="py-4 px-4 text-center font-medium hidden sm:table-cell">Draws</th>
                    <th className="py-4 px-4 text-center font-medium hidden sm:table-cell">Losses</th>
                  </>
                )}
                {activeGame === 'wordle' && (
                  <th className="py-4 px-4 text-center font-medium hidden sm:table-cell">Avg. Guesses</th>
                )}
                <th className="py-4 px-4 text-center font-medium">Win Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.map((entry, i) => (
                <tr
                  key={entry.userId}
                  className={`
                    border-b border-white/[0.03] transition-colors hover:bg-white/[0.02]
                    animate-slide-up
                    ${i < 3 ? 'bg-white/[0.01]' : ''}
                  `}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <td className="py-4 px-6">
                    <span className={`text-lg ${i < 3 ? '' : 'text-text-muted text-sm'}`}>
                      {getRankBadge(i)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        i === 1 ? 'bg-gray-400/20 text-gray-300' :
                        i === 2 ? 'bg-amber-600/20 text-amber-500' :
                        'bg-white/5 text-text-muted'
                      }`}>
                        {entry.userName.charAt(0).toUpperCase()}
                      </div>
                      <span className={`font-medium ${i < 3 ? 'text-text' : 'text-text-muted'}`}>
                        {entry.userName}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center text-text-muted text-sm">{entry.played}</td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full bg-correct/10 text-correct text-sm font-medium">
                      {entry.wins}
                    </span>
                  </td>
                  {activeGame !== 'wordle' && (
                    <>
                      <td className="py-4 px-4 text-center text-text-muted text-sm hidden sm:table-cell">{entry.draws}</td>
                      <td className="py-4 px-4 text-center text-text-muted text-sm hidden sm:table-cell">{entry.losses}</td>
                    </>
                  )}
                  {activeGame === 'wordle' && (
                    <td className="py-4 px-4 text-center text-text-muted text-sm hidden sm:table-cell">
                      {entry.avgValue ? entry.avgValue.toFixed(1) : '—'}
                    </td>
                  )}
                  <td className="py-4 px-4 text-center">
                    <span className={`text-sm font-medium ${
                      parseFloat(getWinRate(entry.wins, entry.played)) >= 70 ? 'text-correct' :
                      parseFloat(getWinRate(entry.wins, entry.played)) >= 40 ? 'text-present' :
                      'text-text-muted'
                    }`}>
                      {getWinRate(entry.wins, entry.played)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
