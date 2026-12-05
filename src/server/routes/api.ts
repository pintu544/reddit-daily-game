import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import { dailySeed, nextStreak, validateMove, type ChainEntry } from '../../shared/game';
import type { ErrorResponse, GameState, InitResponse, MoveResponse } from '../../shared/api';

export const api = new Hono();
const MAX_MOVES_PER_USER = 3;

async function loadState(username: string): Promise<GameState> {
  const seed = dailySeed();
  const scope = context.subredditName ?? 'unknown';
  const chainRaw = await redis.get(`chain:${scope}:${seed.date}`);
  const chain: ChainEntry[] = chainRaw ? (JSON.parse(chainRaw) as ChainEntry[]) : [];
  const boardRaw = await redis.get(`board:${scope}:${seed.date}`);
  const board: Record<string, number> = boardRaw ? JSON.parse(boardRaw) : {};
  const streakRaw = await redis.get(`streak:${scope}:${username}`);
  const streakData = streakRaw ? JSON.parse(streakRaw) as { last: string; streak: number; total: number } : { last: '', streak: 0, total: 0 };
  return {
    seed, chain, username,
    myMovesToday: chain.filter((e) => e.username === username).length,
    streak: streakData.last === seed.date ? streakData.streak : 0,
    totalPoints: streakData.total,
    leaderboard: Object.entries(board).map(([u, points]) => ({ username: u, points }))
      .sort((a, b) => b.points - a.points).slice(0, 5),
  };
}

api.get('/init', async (c) => {
  try {
    const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
    return c.json<InitResponse>({ type: 'init', state: await loadState(username) });
  } catch (error) {
    console.error('init failed', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Could not load today’s chain.' }, 400);
  }
});

api.post('/move', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
  if (username === 'anonymous')
    return c.json<ErrorResponse>({ status: 'error', message: 'Log in to Reddit to add a word.' }, 401);
  const body = await c.req.json<{ word?: string }>().catch((): { word?: string } => ({}));
  const seed = dailySeed();
  const scope = context.subredditName ?? 'unknown';
  const chainKey = `chain:${scope}:${seed.date}`;
  const chainRaw = await redis.get(chainKey);
  const chain: ChainEntry[] = chainRaw ? JSON.parse(chainRaw) : [];
  if (chain.filter((e) => e.username === username).length >= MAX_MOVES_PER_USER)
    return c.json<ErrorResponse>({ status: 'error', message: `You have used your ${MAX_MOVES_PER_USER} words today — come back tomorrow to keep your streak.` }, 400);
  if (chain.length && chain[chain.length - 1]!.username === username)
    return c.json<ErrorResponse>({ status: 'error', message: 'Let someone else add the next word first — it is a community chain.' }, 400);
  const result = validateMove(body.word ?? '', chain, seed.startWord);
  if (!result.ok) return c.json<ErrorResponse>({ status: 'error', message: result.error }, 400);

  chain.push({ word: result.word, username, points: result.points, at: Date.now() });
  await redis.set(chainKey, JSON.stringify(chain), { expiration: new Date(Date.now() + 3 * 864e5) });

  const boardKey = `board:${scope}:${seed.date}`;
  const boardRaw = await redis.get(boardKey);
  const board: Record<string, number> = boardRaw ? JSON.parse(boardRaw) : {};
  board[username] = (board[username] ?? 0) + result.points;
  await redis.set(boardKey, JSON.stringify(board), { expiration: new Date(Date.now() + 3 * 864e5) });

  const streakKey = `streak:${scope}:${username}`;
  const streakRaw = await redis.get(streakKey);
  const prev = streakRaw ? JSON.parse(streakRaw) as { last: string; streak: number; total: number } : { last: '', streak: 0, total: 0 };
  await redis.set(streakKey, JSON.stringify({
    last: seed.date,
    streak: nextStreak(prev.last || undefined, prev.streak, seed.date),
    total: prev.total + result.points,
  }));

  return c.json<MoveResponse>({ type: 'move', state: await loadState(username), points: result.points });
});
