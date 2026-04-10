import { db } from '@/db';
import { rooms } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const room = await db.query.rooms.findFirst({
      where: eq(rooms.code, code.toUpperCase()),
    });

    if (!room) {
      return Response.json({ error: 'Room not found.' }, { status: 404 });
    }

    return Response.json({ room });
  } catch (error) {
    console.error('Room poll error:', error);
    return Response.json({ error: 'Failed to fetch room.' }, { status: 500 });
  }
}
