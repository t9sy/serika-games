import { db } from '@/db';
import { scores, users } from '@/db/schema';
import { auth } from '@/lib/auth';
import { eq, sql, desc } from 'drizzle-orm';
import { NextRequest } from 'next/server';

// POST — Submit a game score (authenticated only)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { game, result, value } = body;

    // Validate game
    const validGames = ['wordle', 'tictactoe', 'tictoetak'];
    if (!validGames.includes(game)) {
      return Response.json({ error: 'Invalid game type.' }, { status: 400 });
    }

    // Validate result
    const validResults = ['win', 'loss', 'draw'];
    if (!validResults.includes(result)) {
      return Response.json({ error: 'Invalid result.' }, { status: 400 });
    }

    // Validate value (optional, for Wordle guess count)
    if (value !== undefined && value !== null) {
      if (typeof value !== 'number' || value < 1 || value > 6) {
        return Response.json({ error: 'Invalid value.' }, { status: 400 });
      }
    }

    await db.insert(scores).values({
      userId: session.user.id,
      game,
      result,
      value: value ?? null,
    });

    return Response.json({ message: 'Score submitted.' }, { status: 201 });
  } catch (error) {
    console.error('Score submission error:', error);
    return Response.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

// GET — Fetch leaderboard data
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const game = url.searchParams.get('game') || 'wordle';

    const validGames = ['wordle', 'tictactoe', 'tictoetak'];
    if (!validGames.includes(game)) {
      return Response.json({ error: 'Invalid game type.' }, { status: 400 });
    }

    // Aggregate stats per user for the given game
    const leaderboard = await db
      .select({
        userId: scores.userId,
        userName: users.name,
        played: sql<number>`COUNT(*)`.as('played'),
        wins: sql<number>`SUM(CASE WHEN ${scores.result} = 'win' THEN 1 ELSE 0 END)`.as('wins'),
        losses: sql<number>`SUM(CASE WHEN ${scores.result} = 'loss' THEN 1 ELSE 0 END)`.as('losses'),
        draws: sql<number>`SUM(CASE WHEN ${scores.result} = 'draw' THEN 1 ELSE 0 END)`.as('draws'),
        avgValue: sql<number>`AVG(CASE WHEN ${scores.result} = 'win' AND ${scores.value} IS NOT NULL THEN ${scores.value} END)`.as('avg_value'),
      })
      .from(scores)
      .innerJoin(users, eq(scores.userId, users.id))
      .where(eq(scores.game, game as 'wordle' | 'tictactoe' | 'tictoetak'))
      .groupBy(scores.userId, users.name)
      .orderBy(
        desc(sql`SUM(CASE WHEN ${scores.result} = 'win' THEN 1 ELSE 0 END)`),
        sql`AVG(CASE WHEN ${scores.result} = 'win' AND ${scores.value} IS NOT NULL THEN ${scores.value} END) ASC`
      )
      .limit(50);

    return Response.json({ leaderboard, game });
  } catch (error) {
    console.error('Leaderboard fetch error:', error);
    return Response.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
