import test from 'node:test';
import assert from 'node:assert/strict';
import { bitsToNumber, isOptimalBitRun, numberToBits, numberToHexByte } from './engine';
import { getBitLevels } from './levels';

test('numberToBits round-trips back to targetByte across all 15 levels cleanly', () => {
  const levels = getBitLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const lvl of levels) {
    const bits = numberToBits(lvl.targetByte);
    assert.equal(bits.length, 8);
    assert.equal(bitsToNumber(bits), lvl.targetByte);
    assert.equal(isOptimalBitRun(lvl.parMoves, lvl.targetByte), true);
  }
  assert.equal(numberToHexByte(0xf5), 'F5');
});
