import test from 'node:test';
import assert from 'node:assert/strict';
import { runBugHunterTests } from './engine';
import { getBugLevels } from './levels';

test('all 15 bug hunter levels pass unit tests with reference patch and fail on buggy code', () => {
  const levels = getBugLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const lvl of levels) {
    const buggyRes = runBugHunterTests(lvl, lvl.buggyCode);
    assert.equal(buggyRes.allPassed, false, `Level ${lvl.id} buggyCode should fail tests`);
    const patch = lvl.patchOptions.find((p) => p.id === lvl.referencePatchId)!;
    const fixedRes = runBugHunterTests(lvl, patch.patchedCode);
    assert.equal(fixedRes.allPassed, true, `Level ${lvl.id} fixedCode should pass all tests`);
  }
});
