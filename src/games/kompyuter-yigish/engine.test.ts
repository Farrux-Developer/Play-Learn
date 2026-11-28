import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePcBuild } from './engine';
import { getPcLevels } from './levels';

test('all 12 PC builder levels pass compatibility, power, and budget validation', () => {
  const levels = getPcLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = validatePcBuild(lvl.goal, lvl.referenceBuild);
    assert.equal(res.valid, true, `Level ${lvl.id} errors: ${res.errors.join('; ')}`);
  }
});

test('incompatible DDR4 RAM on DDR5 board produces clear error', () => {
  const lvl6 = getPcLevels('2026-11-28').find((l) => l.id === '6')!;
  const bad = validatePcBuild(lvl6.goal, {
    cpu: 'cpu-pro',
    ram: 'ram-16-d4',
    storage: 'ssd-256',
    psu: 'psu-500',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.some((e) => e.includes('DDR4')));
});
