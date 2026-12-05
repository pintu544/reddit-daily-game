import assert from 'node:assert/strict';
import test from 'node:test';
import { dailySeed, nextStreak, scoreWord, validateMove } from './game.ts';

test('daily seed is deterministic per date', () => {
  assert.deepEqual(dailySeed(new Date('2026-12-09T10:00:00Z')), dailySeed(new Date('2026-12-09T23:00:00Z')));
});
test('move must start with last letter of previous word', () => {
  assert.equal(validateMove('apple', [], 'banana').ok, true);
  assert.equal(validateMove('berry', [], 'banana').ok, false);
});
test('duplicates and short words rejected', () => {
  const chain = [{ word: 'apple', username: 'a', points: 5, at: 0 }];
  assert.equal(validateMove('apple', chain, 'banana').ok, false);
  assert.equal(validateMove('ox', [], 'zoo').ok, false);
});
test('rare letters score bonus', () => {
  assert.ok(scoreWord('jazz') > scoreWord('jazz'.replace(/z/g, 'a')));
});
test('streak increments only on consecutive days', () => {
  assert.equal(nextStreak('2026-12-08', 4, '2026-12-09'), 5);
  assert.equal(nextStreak('2026-12-09', 5, '2026-12-09'), 5);
  assert.equal(nextStreak('2026-12-01', 9, '2026-12-09'), 1);
});
