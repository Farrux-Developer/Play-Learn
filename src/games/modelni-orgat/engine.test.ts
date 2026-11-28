import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateKnnModel } from './engine';
import { getKnnLevels } from './levels';

test('all 12 k-NN levels reach 100% accuracy and balanced datasets on referenceAdditions', () => {
  const levels = getKnnLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = evaluateKnnModel(lvl, lvl.referenceAdditions);
    assert.equal(res.solved, true, `Level ${lvl.id} acc=${res.accuracyPct}% balanced=${res.balanced}`);
  }
});

test('imbalanced dataset without class B fails bias check', () => {
  const lvl4 = getKnnLevels('2026-11-28')[3]!;
  const skewed = evaluateKnnModel(lvl4, [{ x: 1, y: 5, label: 'A' }]);
  assert.equal(skewed.solved, false);
  assert.equal(skewed.balanced, false);
});
