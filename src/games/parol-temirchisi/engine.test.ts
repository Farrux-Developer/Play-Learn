import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePassword } from './engine';
import { getPasswordLevels } from './levels';

test('all 12 password smith levels pass reference passwords cleanly', () => {
  const levels = getPasswordLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = analyzePassword(lvl, lvl.referencePassword);
    assert.equal(
      res.allPassed,
      true,
      `Level ${lvl.id} failed checks: ${res.checks.filter((c) => !c.ok).map((c) => c.label).join(', ')}`
    );
  }
});

test('lengthy passphrase beats short symbol-heavy password in entropy', () => {
  const lvl = getPasswordLevels('2026-11-28')[5]!;
  const shortTricky = analyzePassword(lvl, 'P@r0l!');
  const longPhrase = analyzePassword(lvl, 'daraxt-bulut-73');
  assert.ok(longPhrase.entropyBits > shortTricky.entropyBits * 2);
});
