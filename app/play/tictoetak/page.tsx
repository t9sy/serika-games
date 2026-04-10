'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import MetaBoard from '@/components/tictoetak/MetaBoard';
import { useMultiplayerTTTac } from '@/components/tictoetak/useMultiplayerTTTac';
import Confetti from '@/components/Confetti';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="px-3 py-1.5 rounded-lg bg-accent/10 border border-accent/20 text-accent text-xs font-medium hover:bg-accent/20 transition-all cursor-pointer"
    >
      {copied ? '✓ Copied!' : 'Copy'}
    </button>
  );
}

// ── Lobby ────────────────────────────
function Lobby({ onJoin }: { onJoin: (code: string, role: 'X' | 'O') => void }) {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [code, setCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [waitingCode, setWaitingCode] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const urlCode = searchParams.get('code');
    if (urlCode) {
      setCode(urlCode);
      handleJoin(urlCode);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate() {
    setError('');
    setCreating(true);
    try {
      const res = await fetch('/api/rooms/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: 'tictoetak' }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setWaitingCode(data.code);
      pollForGuest(data.code);
    } catch {
      setError('Failed to create room.');
    } finally {
      setCreating(false);
    }
  }

  function pollForGuest(roomCode: string) {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/rooms/${roomCode}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.room?.status === 'playing') {
          clearInterval(interval);
          onJoin(roomCode, 'X');
        }
      } catch { /* ignore */ }
    }, 1000);
  }

  async function handleJoin(joinCode?: string) {
    setError('');
    setJoining(true);
    const roomCode = joinCode || code;
    try {
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: roomCode }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      onJoin(roomCode.toUpperCase(), data.role);
    } catch {
      setError('Failed to join room.');
    } finally {
      setJoining(false);
    }
  }

  if (!session?.user) {
    return (
      <div className="text-center text-text-muted py-20 space-y-3">
        <span className="text-4xl">🔒</span>
        <p className="text-lg font-medium text-text">Sign in to play online</p>
        <p className="text-sm">You need an account to track multiplayer scores on the leaderboard.</p>
      </div>
    );
  }

  if (waitingCode) {
    const inviteLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/play/tictoetak?code=${waitingCode}`;
    return (
      <div className="space-y-6 text-center">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.05] bg-surface/50 backdrop-blur-md p-8 space-y-5">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent/20 blur-[80px] rounded-full pointer-events-none" />
          <div className="relative z-10 space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-accent/10 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            </div>
            <p className="text-text-muted text-sm">Waiting for opponent…</p>
            <div className="flex items-center justify-center gap-2">
              <div className="font-mono text-2xl font-bold text-accent tracking-[0.3em] bg-bg px-5 py-3 rounded-xl border border-accent/20">
                {waitingCode}
              </div>
            </div>
            <div className="flex items-center gap-2 justify-center">
              <input
                readOnly
                value={inviteLink}
                className="px-3 py-2 rounded-lg bg-bg border border-white/10 text-xs text-text-muted w-80 truncate"
              />
              <CopyButton text={inviteLink} />
            </div>
            <p className="text-xs text-text-muted/50">Share this link or code with a friend</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-md mx-auto">
      {error && (
        <div className="rounded-lg border border-o-player/30 bg-o-player/10 px-4 py-3 text-sm text-o-player animate-shake">
          {error}
        </div>
      )}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.05] bg-surface/50 backdrop-blur-md p-8 space-y-5">
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-correct/20 blur-[80px] rounded-full pointer-events-none" />
        <div className="relative z-10 space-y-5">
          <button
            onClick={handleCreate}
            disabled={creating}
            className="w-full py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            {creating ? 'Creating…' : '✦ Create Room'}
          </button>

          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-xs text-text-muted/50 uppercase tracking-widest">or join</span>
            <div className="flex-1 h-px bg-white/[0.06]" />
          </div>

          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              placeholder="Enter code"
              className="flex-1 px-4 py-3 rounded-xl bg-bg border border-white/10 text-text font-mono text-center text-lg tracking-[0.2em] placeholder:text-text-muted/50 placeholder:tracking-normal placeholder:text-sm focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30 transition-all"
            />
            <button
              onClick={() => handleJoin()}
              disabled={joining || code.length < 4}
              className="px-5 py-3 rounded-xl bg-surface border border-white/10 text-text font-medium text-sm hover:bg-white/5 hover:border-white/20 transition-all disabled:opacity-30 cursor-pointer"
            >
              {joining ? '…' : 'Join'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Game ─────────────────────────────
function MultiplayerGame({ roomCode, role }: { roomCode: string; role: 'X' | 'O' }) {
  const {
    macroBoard, currentPlayer, activeBoardIndex, winner, isDraw, macroWinningLine,
    myRole, isMyTurn, opponentName, status, error, handleCellClick, isBoardPlayable,
  } = useMultiplayerTTTac(roomCode, role);

  const gameOver = !!winner || isDraw;
  const myName = role === 'X' ? 'You (X)' : 'You (O)';
  const oppDisplay = opponentName || 'Opponent';

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
      <Confetti active={winner === myRole} />

      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tighter mb-1">Tic-Toe-Tac Online</h1>
        <p className="text-text-muted text-sm">
          {myName} vs {oppDisplay} · Room <span className="font-mono text-accent">{roomCode}</span>
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-o-player/30 bg-o-player/10 px-4 py-2 text-xs text-o-player">
          {error}
        </div>
      )}

      <div className="h-10 flex items-center">
        {gameOver ? (
          <div className="animate-slide-up">
            <div className={`relative overflow-hidden rounded-xl border px-5 py-2 text-center text-sm font-medium ${
              winner === myRole
                ? 'bg-correct/10 border-correct/30 text-correct'
                : winner && winner !== myRole
                ? 'bg-o-player/10 border-o-player/30 text-o-player'
                : 'bg-present/10 border-present/30 text-present'
            }`}>
              {winner && <div className="absolute inset-0 animate-win-shimmer" />}
              <span className="relative z-10">
                <span className={winner ? 'animate-trophy inline-block' : ''}>
                  {winner === myRole ? '🏆' : winner ? '😞' : '🤝'}
                </span>{' '}
                {winner === myRole ? 'You win!' : winner ? `${oppDisplay} wins!` : 'Draw!'}
              </span>
            </div>
          </div>
        ) : status === 'waiting' ? (
          <div className="flex items-center gap-2 text-sm text-text-muted">
            <div className="w-3 h-3 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            <span>Waiting for opponent…</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full animate-pulse ${isMyTurn ? 'bg-correct' : 'bg-present'}`} />
              <span className="text-text-muted">{isMyTurn ? 'Your turn' : `${oppDisplay}'s turn`}</span>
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

      <MetaBoard
        macroBoard={macroBoard}
        activeBoardIndex={activeBoardIndex}
        gameOver={gameOver}
        winner={winner}
        macroWinningLine={macroWinningLine}
        isBoardPlayable={isBoardPlayable}
        onCellClick={handleCellClick}
      />
    </div>
  );
}

// ── Page ─────────────────────────────
function PlayTTTacContent() {
  const [gameData, setGameData] = useState<{ code: string; role: 'X' | 'O' } | null>(null);

  if (gameData) {
    return <MultiplayerGame roomCode={gameData.code} role={gameData.role} />;
  }

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tighter mb-1">Tic-Toe-Tac Online</h1>
        <p className="text-text-muted text-sm">Play Ultimate Tic-Tac-Toe against a friend</p>
      </div>
      <Lobby onJoin={(code, role) => setGameData({ code, role })} />
    </div>
  );
}

export default function PlayTTTacPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" /></div>}>
      <PlayTTTacContent />
    </Suspense>
  );
}
