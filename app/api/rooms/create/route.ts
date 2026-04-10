import { db } from '@/db';
import { rooms } from '@/db/schema';
import { auth } from '@/lib/auth';
import { createInitialTTTState, createInitialUltimateTTTState } from '@/lib/gameLogic';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I/1/O/0 to avoid confusion
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.name) {
      return Response.json({ error: 'You must be signed in to create a room.' }, { status: 401 });
    }

    const body = await req.json();
    const { game } = body;

    if (!['tictactoe', 'tictoetak'].includes(game)) {
      return Response.json({ error: 'Invalid game type.' }, { status: 400 });
    }

    const code = generateCode();
    const initialState = game === 'tictactoe'
      ? createInitialTTTState()
      : createInitialUltimateTTTState();

    await db.insert(rooms).values({
      code,
      game,
      state: JSON.stringify(initialState),
      hostId: session.user.id,
      hostName: session.user.name,
      status: 'waiting',
      currentPlayer: 'X',
    });

    return Response.json({ code });
  } catch (error) {
    console.error('Room creation error:', error);
    return Response.json({ error: 'Failed to create room.' }, { status: 500 });
  }
}
