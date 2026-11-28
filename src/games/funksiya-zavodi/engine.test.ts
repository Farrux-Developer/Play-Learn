import test from 'node:test';
import assert from 'node:assert/strict';
import { checkFunctionLevel } from './engine';
import { getFunctionLevels } from './levels';

test('all 12 function factory levels match expectedOutputs on referencePipeline with 3 stars', () => {
  const levels = getFunctionLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = checkFunctionLevel(lvl, lvl.referencePipeline);
    assert.equal(res.solved, true, `Level ${lvl.id} mismatch: ${res.actual.join(',')}`);
    assert.equal(res.stars, 3);
  }
});

test('composition order matters (f(g(x)) != g(f(x)))', () => {
  const levels = getFunctionLevels('2026-11-28');
  const lvl2 = levels[1]!; // add1 -> mul2
  const reversed = checkFunctionLevel(lvl2, ['mul2', 'add1']);
  assert.equal(reversed.solved, false);
});
