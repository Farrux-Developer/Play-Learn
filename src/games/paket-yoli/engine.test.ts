import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPacketMission } from './engine';
import { getPacketLevels } from './levels';

test('all 12 packet routing levels resolve DNS and pass shortest-hop route verification', () => {
  const levels = getPacketLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    const targetIp = lvl.dnsRecords.find((r) => r.domain === lvl.domain)!.ip;
    const res = verifyPacketMission(lvl, targetIp, lvl.referenceRoute);
    assert.equal(res.ok, true, `Level ${lvl.id} error: ${res.error}`);
    assert.equal(res.parMet, true);
  }
});
