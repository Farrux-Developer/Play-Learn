import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAiHumanInspection } from './engine';
import { getAiHumanLevels } from './levels';

test('all 12 AI-vs-Human levels pass when matching cues and source verdict are selected', () => {
  const levels = getAiHumanLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const matchedIds = lvl.cues.filter((c) => c.matches).map((c) => c.id);
    const res = evaluateAiHumanInspection(lvl, matchedIds, lvl.source, 0);
    assert.equal(res.solved, true, `Level ${lvl.id} error: ${res.error}`);
    assert.equal(res.parMet, true);
  }
});
