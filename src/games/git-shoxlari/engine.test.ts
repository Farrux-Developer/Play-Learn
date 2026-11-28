import test from 'node:test';
import assert from 'node:assert/strict';
import { execGitCommand } from './engine';
import { getGitLevels } from './levels';

test('all 12 git-shoxlari levels resolve cleanly with quickCommands', () => {
  const levels = getGitLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    let st = lvl.initialState;
    for (const cmd of lvl.quickCommands) {
      const res = execGitCommand(st, cmd);
      if (!res.error) st = res.nextState;
      if (lvl.checkSolved(st)) break;
    }
    assert.equal(lvl.checkSolved(st), true, `Level ${lvl.id} should be solvable`);
  }
});
