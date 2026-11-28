import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeBinarySearch, solveByBinarySearch } from './engine';
import { getBinaryLevels } from './levels';

test('optimal binary search solves all 12 levels within parGuesses and gets 3 stars', () => {
  const levels = getBinaryLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const guesses = solveByBinarySearch(lvl);
    assert.equal(guesses[guesses.length - 1], lvl.secret, `Level ${lvl.id} must find secret`);
    assert.ok(
      guesses.length <= lvl.parGuesses,
      `Level ${lvl.id}: ${guesses.length} > par ${lvl.parGuesses}`
    );
    assert.equal(gradeBinarySearch(guesses.length, lvl.parGuesses), 3);
  }
});
