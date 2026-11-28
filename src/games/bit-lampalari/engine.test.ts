import test from 'node:test';
import assert from 'node:assert/strict';
import { bitsToNumber, gradeBitRun, numberToBits, numberToHexByte } from './engine';
import { getBitLevels } from './levels';

test('numberToBits round-trips back to targetByte across all 15 levels with 3 stars', () => {
  const levels = getBitLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const lvl of levels) {
    const bits = numberToBits(lvl.targetByte);
    assert.equal(bits.length, 8);
    assert.equal(bitsToNumber(bits), lvl.targetByte);
    assert.equal(gradeBitRun(lvl.parMoves, lvl.targetByte), 3);
  }
  assert.equal(numberToHexByte(0xf5), 'F5');
});
