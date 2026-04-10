import { db } from '@/db';
import { rooms } from '@/db/schema';
import { auth } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.name) {
      return Response.json({ error: 'You must be signed in to join a room.' }, { status: 401 });
    }

    const body = await req.json();
    const { code } = body;

    if (!code || typeof code !== 'string') {
      return Response.json({ error: 'Room code is required.' }, { status: 400 });
    }

    const room = await db.query.rooms.findFirst({
      where: eq(rooms.code, code.toUpperCase()),
    });

    if (!room) {
      return Response.json({ error: 'Room not found.' }, { status: 404 });
    }

    if (room.hostId === session.user.id) {
      // Host is rejoining their own room
      return Response.json({ room, role: 'X' });
    }

    if (room.status === 'waiting') {
      // Join as guest
      await db
        .update(rooms)
        .set({
          guestId: session.user.id,
          guestName: session.user.name,
          status: 'playing',
        })
        .where(eq(rooms.code, room.code));

      const updatedRoom = await db.query.rooms.findFirst({
        where: eq(rooms.code, room.code),
      });

      return Response.json({ room: updatedRoom, role: 'O' });
    }

    if (room.guestId === session.user.id) {
      // Guest is rejoining
      return Response.json({ room, role: 'O' });
    }

    if (room.status === 'playing') {
      return Response.json({ error: 'Room is full.' }, { status: 409 });
    }

    return Response.json({ error: 'Room is no longer available.' }, { status: 410 });
  } catch (error) {
    console.error('Room join error:', error);
    return Response.json({ error: 'Failed to join room.' }, { status: 500 });
  }
}
