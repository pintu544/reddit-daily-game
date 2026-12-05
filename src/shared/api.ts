import type { ChainEntry, DailySeed } from './game';

export type GameState = {
  seed: DailySeed;
  chain: ChainEntry[];
  username: string;
  myMovesToday: number;
  streak: number;
  totalPoints: number;
  leaderboard: Array<{ username: string; points: number }>;
};
export type InitResponse = { type: 'init'; state: GameState };
export type MoveResponse = { type: 'move'; state: GameState; points: number };
export type ErrorResponse = { status: 'error'; message: string };
