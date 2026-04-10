'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { UltimateTTTState, MiniBoardState } from '@/lib/gameLogic';
import type { MacroBoardCell, MiniBoard } from '@/types';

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

export interface UseMultiplayerTTTacReturn {
  macroBoard: MacroBoardCell[];
  currentPlayer: Player;
  activeBoardIndex: number | null;
  winner: Player;
  isDraw: boolean;
  macroWinningLine: number[] | null;
  myRole: 'X' | 'O' | null;
  isMyTurn: boolean;
  opponentName: string | null;
  status: string;
  error: string | null;
  handleCellClick: (macroIndex: number, cellIndex: number) => void;
  resetGame: () => void;
  isBoardPlayable: (macroIndex: number) => boolean;
}

function createEmptyMacroBoard(): MacroBoardCell[] {
  return Array.from({ length: 9 }, () => ({
    cells: Array(9).fill(null) as MiniBoard,
    winner: null,
    isDraw: false,
  }));
}

export function useMultiplayerTTTac(roomCode: string, role: 'X' | 'O'): UseMultiplayerTTTacReturn {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastStateRef = useRef<string>('');

  const gameState: UltimateTTTState = room?.state
    ? JSON.parse(room.state)
    : { macroBoard: createEmptyMacroBoard(), activeBoardIndex: null, macroWinningLine: null };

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
          const stateStr = JSON.stringify(data.room);
          if (stateStr !== lastStateRef.current) {
            lastStateRef.current = stateStr;
            setRoom(data.room);
          }
        }
      } catch {
        // Non-critical
      }
    }

    poll();
    pollRef.current = setInterval(poll, 800);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [roomCode]);

  const isBoardPlayable = useCallback(
    (macroIndex: number): boolean => {
      if (winner || isDraw || !isMyTurn) return false;
      const cell = gameState.macroBoard[macroIndex];
      if (!cell || cell.winner || cell.isDraw) return false;
      if (gameState.activeBoardIndex === null) return true;
      return macroIndex === gameState.activeBoardIndex;
    },
    [gameState, winner, isDraw, isMyTurn]
  );

  const handleCellClick = useCallback(
    async (macroIndex: number, cellIndex: number) => {
      if (!isMyTurn || winner || isDraw) return;
      if (!isBoardPlayable(macroIndex)) return;
      if (gameState.macroBoard[macroIndex]?.cells[cellIndex] !== null) return;

      try {
        const res = await fetch(`/api/rooms/${roomCode}/move`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ macroIndex, cellIndex }),
        });

        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'Move failed.');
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
    [isMyTurn, winner, isDraw, isBoardPlayable, gameState, roomCode]
  );

  const resetGame = useCallback(() => {}, []);

  // Convert MiniBoardState to MacroBoardCell for the UI
  const macroBoard: MacroBoardCell[] = (gameState.macroBoard as MiniBoardState[]).map((mb) => ({
    cells: mb.cells as unknown as MiniBoard,
    winner: mb.winner,
    isDraw: mb.isDraw,
  }));

  return {
    macroBoard,
    currentPlayer,
    activeBoardIndex: gameState.activeBoardIndex,
    winner,
    isDraw,
    macroWinningLine: gameState.macroWinningLine,
    myRole: role,
    isMyTurn,
    opponentName,
    status,
    error,
    handleCellClick,
    resetGame,
    isBoardPlayable,
  };
}
