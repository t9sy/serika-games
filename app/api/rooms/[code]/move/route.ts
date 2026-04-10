import { db } from '@/db';
import { rooms } from '@/db/schema';
import { auth } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import {
  applyTTTMove,
  applyUltimateTTTMove,
  type TTTState,
  type UltimateTTTState,
} from '@/lib/gameLogic';
import { submitScore } from '@/lib/submitScore';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const { code } = await params;
    const room = await db.query.rooms.findFirst({
      where: eq(rooms.code, code.toUpperCase()),
    });

    if (!room) {
      return Response.json({ error: 'Room not found.' }, { status: 404 });
    }

    if (room.status !== 'playing') {
      return Response.json({ error: 'Game is not active.' }, { status: 400 });
    }

    // Determine which player this is
    let playerRole: 'X' | 'O';
    if (session.user.id === room.hostId) {
      playerRole = 'X';
    } else if (session.user.id === room.guestId) {
      playerRole = 'O';
    } else {
      return Response.json({ error: 'You are not in this room.' }, { status: 403 });
    }

    if (room.currentPlayer !== playerRole) {
      return Response.json({ error: 'Not your turn.' }, { status: 400 });
    }

    const body = await req.json();
    const currentState = JSON.parse(room.state);

    let newState: TTTState | UltimateTTTState;
    let winner: string | null = null;
    let isDraw = false;

    try {
      if (room.game === 'tictactoe') {
        const { index } = body;
        if (typeof index !== 'number') {
          return Response.json({ error: 'Invalid move format.' }, { status: 400 });
        }
        const result = applyTTTMove(currentState as TTTState, index, playerRole);
        newState = result.state;
        winner = result.winner;
        isDraw = result.isDraw;
      } else {
        const { macroIndex, cellIndex } = body;
        if (typeof macroIndex !== 'number' || typeof cellIndex !== 'number') {
          return Response.json({ error: 'Invalid move format.' }, { status: 400 });
        }
        const result = applyUltimateTTTMove(
          currentState as UltimateTTTState,
          macroIndex,
          cellIndex,
          playerRole
        );
        newState = result.state;
        winner = result.winner;
        isDraw = result.isDraw;
      }
    } catch (err) {
      return Response.json(
        { error: err instanceof Error ? err.message : 'Invalid move.' },
        { status: 400 }
      );
    }

    const isFinished = !!winner || isDraw;
    const nextPlayer = playerRole === 'X' ? 'O' : 'X';

    await db
      .update(rooms)
      .set({
        state: JSON.stringify(newState),
        currentPlayer: isFinished ? playerRole : nextPlayer,
        status: isFinished ? 'finished' : 'playing',
        winner: winner ? winner : isDraw ? 'draw' : null,
      })
      .where(eq(rooms.code, room.code));

    // Submit scores when game ends (server-side for both players)
    if (isFinished) {
      const gameName = room.game as 'tictactoe' | 'tictoetak';
      if (winner) {
        // Winner's score — submitted via the API internally
        // We handle this server-side so both players get credit
        const winnerIsHost = winner === 'X';
        await submitScoreForUser(winnerIsHost ? room.hostId : room.guestId, gameName, 'win');
        await submitScoreForUser(winnerIsHost ? room.guestId : room.hostId, gameName, 'loss');
      } else if (isDraw) {
        await submitScoreForUser(room.hostId, gameName, 'draw');
        await submitScoreForUser(room.guestId, gameName, 'draw');
      }
    }

    const updatedRoom = await db.query.rooms.findFirst({
      where: eq(rooms.code, room.code),
    });

    return Response.json({ room: updatedRoom });
  } catch (error) {
    console.error('Move error:', error);
    return Response.json({ error: 'Failed to apply move.' }, { status: 500 });
  }
}

// Server-side score submission (bypasses client-side auth check)
async function submitScoreForUser(
  userId: string | null,
  game: 'tictactoe' | 'tictoetak',
  result: 'win' | 'loss' | 'draw'
) {
  if (!userId) return;
  try {
    const { scores } = await import('@/db/schema');
    await db.insert(scores).values({
      userId,
      game,
      result,
    });
  } catch {
    // Non-critical
  }
}
