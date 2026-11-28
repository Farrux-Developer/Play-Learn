import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyLogicLevel } from './engine';
import { getLogicLevels } from './levels';

test('all 15 logic gate levels pass 100% truth-table verification with 3 stars', () => {
  const levels = getLogicLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const lvl of levels) {
    const res = verifyLogicLevel(lvl, lvl.referenceKinds, lvl.parMoves);
    assert.equal(res.solved, true, `Level ${lvl.id} should solve`);
    assert.equal(res.stars, 3, `Level ${lvl.id} should earn 3 stars at parMoves`);
  }
});

test('half-adder fails truth table when CARRY uses YOKI instead of VA', () => {
  const levels = getLogicLevels('2026-11-28');
  const halfAdder = levels.find((l) => l.id === '12')!;
  const bad = verifyLogicLevel(
    halfAdder,
    { G1: 'YOKI', CARRY: 'YOKI', G3: 'EMAS', SUM: 'VA' },
    4
  );
  assert.equal(bad.solved, false);
});
