import test from 'node:test';
import assert from 'node:assert/strict';
import { runParsonsLines } from './engine';
import { getParsonsLevels } from './levels';

test('all 15 Parsons levels produce expectedOutput with referenceLines', () => {
  const levels = getParsonsLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const lvl of levels) {
    const res = runParsonsLines(lvl, lvl.referenceLines);
    assert.equal(res.solved, true, `Level ${lvl.id} error: ${res.error}`);
  }
});
