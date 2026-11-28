import test from 'node:test';
import assert from 'node:assert/strict';
import { caesarTransform, checkCipherAnswer, letterFrequencies } from './engine';
import { getCipherLevels } from './levels';

test('caesarTransform encrypts and decrypts cleanly across all 12 levels', () => {
  const levels = getCipherLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const encrypted = caesarTransform(lvl.plainText, lvl.shift);
    const decrypted = caesarTransform(encrypted, -lvl.shift);
    assert.equal(decrypted, lvl.plainText);
    assert.equal(checkCipherAnswer(lvl, lvl.shift), true);
  }
  const freqs = letterFrequencies('AAABBC');
  assert.equal(freqs[0]?.letter, 'A');
  assert.equal(freqs[0]?.count, 3);
});
