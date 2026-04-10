// Helper to submit scores to the API (only when logged in)
export async function submitScore(
  game: 'wordle' | 'tictactoe' | 'tictoetak',
  result: 'win' | 'loss' | 'draw',
  value?: number
): Promise<void> {
  try {
    await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, result, value }),
    });
  } catch {
    // Silently fail — score submission is non-critical
  }
}
