import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeRowRle, isOptimalPixelRun, isPixelGridMatch } from './engine';
import { getPixelLevels } from './levels';

test('pixel levels all match targetRows when grid matches and RLE encodes cleanly', () => {
  const levels = getPixelLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    assert.equal(lvl.targetRows.length, 8);
    const solvedGrid = lvl.targetRows.map((r) => r.split('').map((c) => c === '1'));
    assert.equal(isPixelGridMatch(solvedGrid, lvl.targetRows), true);
    assert.equal(isOptimalPixelRun(lvl.parClicks, lvl.targetRows), true);
  }
  assert.equal(encodeRowRle('00111100'), '2O 4B 2O');
});
