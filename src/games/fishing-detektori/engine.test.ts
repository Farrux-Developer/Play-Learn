import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePhishingInspection } from './engine';
import { getPhishingLevels } from './levels';

test('all 12 phishing levels pass with exact red-flag selection and verdict', () => {
  const levels = getPhishingLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const redIds = lvl.parts.filter((p) => p.isRedFlag).map((p) => p.id);
    const res = evaluatePhishingInspection(lvl, redIds, lvl.isPhishing, 0);
    assert.equal(res.solved, true, `Level ${lvl.id} error: ${res.error}`);
    assert.equal(res.parMet, true);
  }
});

test('false positives lower parMet cleanly and wrong verdict fails', () => {
  const levels = getPhishingLevels('2026-11-28');
  const lvl1 = levels[0]!;
  const redIds = lvl1.parts.filter((p) => p.isRedFlag).map((p) => p.id);
  assert.equal(evaluatePhishingInspection(lvl1, redIds, true, 1).parMet, false);
  assert.equal(evaluatePhishingInspection(lvl1, redIds, false, 0).solved, false);
});
