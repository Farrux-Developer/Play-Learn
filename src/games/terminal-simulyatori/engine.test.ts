import test from 'node:test';
import assert from 'node:assert/strict';
import { runTerminalScript } from './engine';
import { getTerminalLevels } from './levels';

test('all 12 terminal missions pass when running referenceCommands', () => {
  const levels = getTerminalLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = runTerminalScript(lvl, lvl.referenceCommands);
    assert.equal(res.solved, true, `Level ${lvl.id} failed`);
  }
});
