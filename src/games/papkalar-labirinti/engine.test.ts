import test from 'node:test';
import assert from 'node:assert/strict';
import { TREE_FOLDERS, verifyFolderDelivery } from './engine';
import { getFolderLevels } from './levels';

test('all 12 folder maze levels pass referencePath verification', () => {
  const levels = getFolderLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = verifyFolderDelivery(lvl, lvl.referencePath, TREE_FOLDERS);
    assert.equal(res.ok, true, `Level ${lvl.id} error: ${res.error}`);
    assert.equal(res.resolved, lvl.targetDir);
  }
});

test('mode mismatch between absolute and relative is caught clearly', () => {
  const lvl1 = getFolderLevels('2026-11-28')[0]!;
  const bad = verifyFolderDelivery(lvl1, 'uy/hujjatlar', TREE_FOLDERS);
  assert.equal(bad.ok, false);
});
