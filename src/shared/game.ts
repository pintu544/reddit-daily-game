export type ChainEntry = { word: string; username: string; points: number; at: number };
export type DailySeed = { date: string; startWord: string; theme: string; goal: number };

const SEEDS: Array<[string, string]> = [
  ['sunshine','things that make a morning better'],['garden','growing and green things'],
  ['rocket','space, speed and big dreams'],['picnic','food, friends and outdoors'],
  ['harbor','water, boats and journeys'],['lantern','light in the dark'],
  ['meadow','nature and open skies'],['compass','finding your way'],
  ['rainbow','colour after the rain'],['library','stories and quiet places'],
  ['festival','music, colour and celebration'],['mountain','climbing higher'],
  ['butterfly','small wonders'],['campfire','warmth and stories'],
  ['ocean','deep blue everything'],['workshop','making things by hand'],
  ['stadium','games and cheering crowds'],['bakery','warm bread and sweet things'],
  ['journey','roads, rails and far places'],['garden','growing and green things'],
  ['sparkle','tiny bright moments'],['village','neighbours and home'],
  ['thunder','storms and loud skies'],['pillow','rest and cosy corners'],
  ['market','busy streets and bargains'],['forest','trees and wild paths'],
  ['kite','wind and flying things'],['museum','old treasures, new eyes'],
  ['bridge','connecting two sides'],['melody','songs you cannot shake'],
  ['harvest','fields and full baskets'],
];

export function dailySeed(now = new Date()): DailySeed {
  const date = now.toISOString().slice(0, 10);
  let hash = 0;
  for (const ch of date) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const [startWord, theme] = SEEDS[hash % SEEDS.length]!;
  return { date, startWord, theme, goal: 25 };
}

export function normaliseWord(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z]/g, '');
}

const RARE = new Set('jqxz'.split(''));
export function scoreWord(word: string): number {
  let points = word.length;
  for (const ch of word) if (RARE.has(ch)) points += 3;
  if (word.length >= 8) points += 5;
  return points;
}

export function validateMove(raw: string, chain: ChainEntry[], seedWord: string):
  { ok: true; word: string; points: number } | { ok: false; error: string } {
  const word = normaliseWord(raw);
  if (word.length < 3) return { ok: false, error: 'Use at least 3 letters.' };
  if (word.length > 14) return { ok: false, error: 'Keep it to 14 letters or fewer.' };
  const last = chain.length ? chain[chain.length - 1]!.word : seedWord;
  const needed = last[last.length - 1]!;
  if (word[0] !== needed) return { ok: false, error: `Your word must start with “${needed.toUpperCase()}” (end of ${last}).` };
  if (word === seedWord || chain.some((e) => e.word === word))
    return { ok: false, error: 'That word is already in today’s chain.' };
  return { ok: true, word, points: scoreWord(word) };
}

export function nextStreak(lastPlayedDate: string | undefined, streak: number, today: string): number {
  if (lastPlayedDate === today) return Math.max(streak, 1);
  const yesterday = new Date(`${today}T00:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return lastPlayedDate === yesterday.toISOString().slice(0, 10) ? streak + 1 : 1;
}
