'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { CellValue, TTTState } from '@/lib/gameLogic';

type Player = 'X' | 'O' | null;

interface RoomData {
  code: string;
  game: string;
  state: string;
  hostId: string | null;
  guestId: string | null;
  hostName: string;
  guestName: string | null;
  status: string;
  currentPlayer: string;
  winner: string | null;
}

export interface UseMultiplayerTTTReturn {
  board: CellValue[];
  currentPlayer: Player;
  winner: Player;
  isDraw: boolean;
  winningLine: number[] | null;
  myRole: 'X' | 'O' | null;
  isMyTurn: boolean;
  opponentName: string | null;
  status: string;
  error: string | null;
  handleClick: (index: number) => void;
  resetGame: () => void;
}

export function useMultiplayerTTT(roomCode: string, role: 'X' | 'O'): UseMultiplayerTTTReturn {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastStateRef = useRef<string>('');

  // Parse state from room data
  const gameState: TTTState = room?.state
    ? JSON.parse(room.state)
    : { board: Array(9).fill(null), winningLine: null };

  const status = room?.status || 'waiting';
  const currentPlayer = (room?.currentPlayer as 'X' | 'O') || 'X';
  const winner: Player = room?.winner === 'X' || room?.winner === 'O' ? room.winner : null;
  const isDraw = room?.winner === 'draw';
  const isMyTurn = status === 'playing' && currentPlayer === role;
  const opponentName = role === 'X' ? room?.guestName || null : room?.hostName || null;

  // Poll for updates
  useEffect(() => {
    async function poll() {
      try {
        const res = await fetch(`/api/rooms/${roomCode}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.room) {
          // Only update if state actually changed (avoids re-renders)
          const stateStr = JSON.stringify(data.room);
          if (stateStr !== lastStateRef.current) {
            lastStateRef.current = stateStr;
            setRoom(data.room);
          }
        }
      } catch {
        // Polling errors are non-critical
      }
    }

    poll(); // Initial fetch
    pollRef.current = setInterval(poll, 800);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [roomCode]);

  const handleClick = useCallback(
    async (index: number) => {
      if (!isMyTurn || winner || isDraw) return;
      if (gameState.board[index] !== null) return;

      // Optimistic update
      const optimisticBoard = [...gameState.board];
      optimisticBoard[index] = role;
      setRoom((prev) =>
        prev
          ? { ...prev, state: JSON.stringify({ ...gameState, board: optimisticBoard }), currentPlayer: role === 'X' ? 'O' : 'X' }
          : prev
      );

      try {
        const res = await fetch(`/api/rooms/${roomCode}/move`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ index }),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'Move failed.');
          // Revert optimistic update on next poll
          return;
        }

        const data = await res.json();
        if (data.room) {
          lastStateRef.current = JSON.stringify(data.room);
          setRoom(data.room);
        }
      } catch {
        setError('Network error. Try again.');
      }
    },
    [isMyTurn, winner, isDraw, gameState, role, roomCode]
  );

  const resetGame = useCallback(() => {
    // In multiplayer, reset isn't supported mid-game
  }, []);

  return {
    board: gameState.board,
    currentPlayer,
    winner,
    isDraw,
    winningLine: gameState.winningLine,
    myRole: role,
    isMyTurn,
    opponentName,
    status,
    error,
    handleClick,
    resetGame,
  };
}
