import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeBlocksToAlgo, traceAlgo, type AlgoBlock } from './algo';

test('traces variable reassignment and chopEt output frame-by-frame', () => {
  const res = traceAlgo(`
    ball = 5
    ball = ball + 3
    chopEt(ball)
  `);
  assert.equal(res.ok, true);
  assert.deepEqual(res.output, ['8']);
  assert.equal(res.finalVars.ball, 8);
  assert.equal(res.frames.length, 3);
  assert.equal(res.frames[0]?.vars.ball, 5);
  assert.equal(res.frames[1]?.vars.ball, 8);
});

test('evaluates Uzbek conditionals and loops accurately', () => {
  const res = traceAlgo(`
    yigindi = 0
    uchun i = 1 dan 4 gacha {
      agar (i > 2) {
        yigindi = yigindi + i
      } aks holda {
        yigindi = yigindi + 0
      }
    }
    chopEt(yigindi)
  `);
  assert.equal(res.ok, true);
  assert.deepEqual(res.output, ['7']);
  assert.equal(res.finalVars.yigindi, 7);
});

test('stops infinite toki loops cleanly at maxSteps limit', () => {
  const res = traceAlgo(
    `
    x = 1
    toki (x > 0) {
      x = x + 1
    }
  `,
    { maxSteps: 25 }
  );
  assert.equal(res.ok, false);
  assert.equal(res.haltedByLimit, true);
  assert.match(res.error ?? '', /25 qadam/);
});

test('serializes visual Algo blocks into runnable text AST', () => {
  const blocks: AlgoBlock[] = [
    {
      id: 'b1',
      type: 'repeat',
      count: 3,
      body: [
        { id: 'b2', type: 'call', name: 'yur', args: [] },
        {
          id: 'b3',
          type: 'if',
          condition: 'oldindaTanga()',
          thenBody: [{ id: 'b4', type: 'call', name: 'ol', args: [] }],
        },
      ],
    },
  ];
  const code = serializeBlocksToAlgo(blocks);
  const res = traceAlgo(code, {
    envFunctions: {
      oldindaTanga: () => true,
    },
  });
  assert.equal(res.ok, true);
  assert.equal(
    res.actions.filter((a) => a.name === 'yur').length,
    3
  );
  assert.equal(
    res.actions.filter((a) => a.name === 'ol').length,
    3
  );
});
