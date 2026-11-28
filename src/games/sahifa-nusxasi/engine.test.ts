import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSafeSrcDoc, evaluateWebPageLevel } from './engine';
import { getWebLevels } from './levels';

test('all 12 HTML/CSS levels pass assertions on referenceHtml/referenceCss', () => {
  const levels = getWebLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const res = evaluateWebPageLevel(lvl, lvl.referenceHtml, lvl.referenceCss);
    assert.equal(
      res.passed,
      true,
      `Level ${lvl.id} failed: ${res.results.filter((r) => !r.ok).map((r) => r.label).join(', ')}`
    );
  }
});

test('buildSafeSrcDoc strips any <script> tags defensively', () => {
  const doc = buildSafeSrcDoc('<p>Salom</p><script>alert(1)</script>', 'p{color:red}');
  assert.equal(doc.includes('<script'), false);
});
