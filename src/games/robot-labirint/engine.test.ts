import test from 'node:test';
import assert from 'node:assert/strict';
import { runRobotProgram } from './engine';
import { getRobotLevels, HANDCRAFTED_ROBOT_LEVELS } from './levels';

test('Robot maze has >= 36 handcrafted levels across 6 worlds', () => {
  assert.ok(HANDCRAFTED_ROBOT_LEVELS.length >= 36);
  const worlds = new Set(HANDCRAFTED_ROBOT_LEVELS.map((l) => l.world));
  assert.equal(worlds.size, 6);
});

test('Every Robot maze level referenceCode and referencePython solve the level', () => {
  const levels = getRobotLevels('2026-11-29');
  for (const lvl of levels) {
    const res = runRobotProgram(lvl, lvl.referenceCode);
    assert.equal(res.solved, true, `Algo reference failed on level ${lvl.id}: ${res.error}`);
    assert.equal(res.crashed, false);

    if (lvl.referencePython) {
      const pyRes = runRobotProgram(lvl, lvl.referencePython);
      assert.equal(pyRes.solved, true, `Python reference failed on level ${lvl.id}: ${pyRes.error}`);
    }
  }
});

test('Robot maze stops with clear error on wall crash and locked door', () => {
  const lvl5 = HANDCRAFTED_ROBOT_LEVELS.find((l) => l.id === '5')!;
  const locked = runRobotProgram(lvl5, 'yur()\nyur()\nyur()\nyur()');
  assert.equal(locked.solved, false);
  assert.equal(locked.crashed, true);
  assert.match(locked.error ?? '', /Eshik yopiq/);
});
