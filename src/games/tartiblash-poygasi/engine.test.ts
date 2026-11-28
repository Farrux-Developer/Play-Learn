import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBubbleSwaps, computeMinSwaps, isSortedAsc, swapIndices } from './engine';
import { getSortLevels } from './levels';

test('computeMinSwaps matches known optimal swaps and never exceeds bubble sort inversions', () => {
  const levels = getSortLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const lvl of levels) {
    assert.ok(lvl.parSwaps >= 1, `Level ${lvl.id} must need >= 1 swap`);
    assert.ok(lvl.parSwaps <= lvl.bubbleSwaps, `Level ${lvl.id} min swaps <= bubble swaps`);
  }
  assert.equal(computeMinSwaps([30, 24, 18, 12, 6]), 2);
  assert.equal(computeBubbleSwaps([30, 24, 18, 12, 6]), 10);
});

test('swapIndices sorts level 1 in 1 swap', () => {
  const lvl1 = getSortLevels('2026-11-28')[0]!;
  const sorted = swapIndices(lvl1.initial, 1, 2);
  assert.equal(isSortedAsc(sorted), true);
});
