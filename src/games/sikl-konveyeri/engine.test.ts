import test from 'node:test';
import assert from 'node:assert/strict';
import { runConveyorProgram } from './engine';
import { getConveyorLevels } from './levels';

test('all 15 Sikl konveyeri levels solve cleanly with reference solutions', () => {
  const levels = getConveyorLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const level of levels) {
    const res = runConveyorProgram(level, level.referenceCode);
    assert.equal(res.solved, true, `Level ${level.id} failed: ${res.error ?? 'unknown'}`);
    assert.equal(res.correctCount, res.totalCount);
    assert.equal(res.parMet, true, `Expected parMet on par for level ${level.id}`);
  }
});

test('wrong threshold routes parcel to wrong bin and fails check cleanly', () => {
  const levels = getConveyorLevels('2026-11-28');
  const lvl2 = levels[1]!;
  const res = runConveyorProgram(lvl2, 'agar (yuk > 5) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}');
  assert.equal(res.solved, false);
  assert.equal(res.correctCount, 3);
  assert.equal(res.totalCount, 4);
});
