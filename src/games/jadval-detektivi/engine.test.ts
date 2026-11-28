import test from 'node:test';
import assert from 'node:assert/strict';
import { runSqlQuery, verifySqlLevel } from './engine';
import { getSqlLevels } from './levels';

test('all 12 SQL detective levels match expectedIds on referenceSql', () => {
  const levels = getSqlLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const check = verifySqlLevel(lvl, lvl.referenceSql);
    assert.equal(check.solved, true, `Level ${lvl.id} error: ${check.res.error}`);
    assert.ok(lvl.expectedIds.length >= 1);
  }
});

test('invalid SQL fails cleanly without throwing', () => {
  const bad = runSqlQuery('DROP TABLE jadval');
  assert.equal(bad.ok, false);
});
