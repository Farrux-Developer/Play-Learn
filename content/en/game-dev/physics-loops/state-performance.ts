import type { Lesson } from "@/content/schema";

// The hero's states, shared by the state machine tests.
const heroTable = `const table = { idle: { move: 'run', jump: 'jump' }, run: { stop: 'idle', jump: 'jump' }, jump: { land: 'idle' } };`;

const buildGridCode = `function buildGrid(items, cellSize) {
  const grid = new Map();
  for (const item of items) {
    const key = Math.floor(item.x / cellSize) + "," + Math.floor(item.y / cellSize);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(item);
  }

  return grid;
}
`;

// Six points on a grid of 10-unit cells: p's cell is (1, 1).
const nearbyScene = `const items = [{ id: 'p', x: 15, y: 15 }, { id: 'a', x: 12, y: 18 }, { id: 'b', x: 5, y: 5 }, { id: 'c', x: 25, y: 15 }, { id: 'd', x: 35, y: 15 }, { id: 'e', x: 15, y: 45 }]; const [p, a, b, c, d, e] = items; const ids = (list) => list.map((item) => item.id).sort();`;

export const statePerformance: Lesson = {
  id: "game-state-performance",
  slug: "state-performance",
  title: "States and performance",
  summary:
    "How to bring order to the hero's behaviour with a finite state machine, and keep the game from lagging: object pools and a grid of space.",
  minutes: 60,
  tasks: [
    {
      id: "game-state-performance-1",
      type: "code",
      language: "javascript",
      title: "The hero's state machine",
      prompt: `Write \`createStateMachine(transitions, initial)\`. The table \`transitions\` describes from which state, on which event, which state can be reached, for example
\`{ idle: { move: "run" }, run: { stop: "idle" } }\`: from \`idle\`, on the event \`move\`, we go to \`run\`. The function returns an object that can do three things:
- \`state\` is the current state (already written);
- \`can(event)\` is \`true\` if there is a transition from the current state on this event;
- \`send(event)\` makes the transition if it is allowed (otherwise the event is ignored) and returns **the current state**.`,
      hints: [
        "The next state: `transitions[current]?.[event]`. If it is `undefined`, there is no transition.",
        "`can` returns `transitions[current]?.[event] !== undefined`; `send` changes `current` only when the transition exists.",
      ],
      starter: `function createStateMachine(transitions, initial) {
  let current = initial;

  return {
    get state() {
      return current;
    },
    can(event) {
      // Is there a transition on this event?
    },
    send(event) {
      // Make the transition and return the current state
    },
  };
}
`,
      solution: `function createStateMachine(transitions, initial) {
  let current = initial;

  return {
    get state() {
      return current;
    },
    can(event) {
      return transitions[current]?.[event] !== undefined;
    },
    send(event) {
      const next = transitions[current]?.[event];
      if (next !== undefined) current = next;

      return current;
    },
  };
}
`,
      tests: [
        {
          name: "The machine starts in the given state",
          code: `${heroTable} expect(createStateMachine(table, 'idle').state).toBe('idle');`,
        },
        {
          name: "An allowed event changes the state and returns it",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); expect(machine.send('jump')).toBe('jump'); expect(machine.state).toBe('jump');`,
        },
        {
          name: "A forbidden event is ignored",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); machine.send('jump'); expect(machine.send('move')).toBe('jump'); expect(machine.state).toBe('jump');`,
        },
        {
          name: "can says whether a transition is possible",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); expect(machine.can('move')).toBe(true); expect(machine.can('land')).toBe(false); expect(machine.can('something')).toBe(false);`,
        },
        {
          name: "A chain of transitions: a run, a jump, a landing",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); const path = ['move', 'jump', 'land', 'move', 'stop'].map((event) => machine.send(event)); expect(path).toEqual(['run', 'jump', 'idle', 'run', 'idle']);`,
        },
        {
          name: "Machines with one table do not affect each other",
          code: `${heroTable} const one = createStateMachine(table, 'idle'); const two = createStateMachine(table, 'idle'); one.send('jump'); expect(one.state).toBe('jump'); expect(two.state).toBe('idle');`,
        },
      ],
    },
    {
      id: "game-state-performance-2",
      type: "code",
      language: "javascript",
      title: "A pool of bullets",
      prompt: `When hundreds of bullets appear and vanish in a battle, constantly creating new objects loads the garbage collector, and the game starts to “hang”.
The way out is an **object pool**, which uses the same objects again and again. Finish \`createPool(create, reset)\`:
- \`acquire()\` takes an object from the list of free ones, \`free\` (\`free.pop()\`), and if the list is empty, **creates** a new one by calling \`create()\` and increases the counter \`created\`;
- \`release(item)\` brings the object back to its starting state by calling \`reset(item)\` and returns it to the list of free ones.

The properties \`created\` (how many objects have been created in all) and \`free\` (how many are free now) are already written.`,
      hints: [
        "In `acquire`: `if (free.length > 0) return free.pop();` then `created += 1; return create();`.",
        "In `release`: `reset(item); free.push(item);`.",
      ],
      starter: `function createPool(create, reset) {
  const free = [];
  let created = 0;

  return {
    acquire() {
      // Your code
    },
    release(item) {
      // Your code
    },
    get created() {
      return created;
    },
    get free() {
      return free.length;
    },
  };
}
`,
      solution: `function createPool(create, reset) {
  const free = [];
  let created = 0;

  return {
    acquire() {
      if (free.length > 0) return free.pop();
      created += 1;

      return create();
    },
    release(item) {
      reset(item);
      free.push(item);
    },
    get created() {
      return created;
    },
    get free() {
      return free.length;
    },
  };
}
`,
      tests: [
        {
          name: "From an empty pool objects are created",
          code: "const pool = createPool(() => ({ alive: false }), (bullet) => { bullet.alive = false; }); const first = pool.acquire(); const second = pool.acquire(); expect(first).not.toBe(second); expect(pool.created).toBe(2); expect(pool.free).toBe(0);",
        },
        {
          name: "A released object is used again",
          code: "const pool = createPool(() => ({ alive: false }), (bullet) => { bullet.alive = false; }); const bullet = pool.acquire(); pool.release(bullet); expect(pool.free).toBe(1); const again = pool.acquire(); expect(again).toBe(bullet); expect(pool.created).toBe(1); expect(pool.free).toBe(0);",
        },
        {
          name: "On release the object is reset",
          code: "let resets = 0; const pool = createPool(() => ({ alive: false }), (bullet) => { resets += 1; bullet.alive = false; }); const bullet = pool.acquire(); bullet.alive = true; pool.release(bullet); expect(resets).toBe(1); expect(bullet.alive).toBe(false);",
        },
        {
          name: "A thousand shots one after another make one created object",
          code: "const pool = createPool(() => ({ x: 0 }), (bullet) => { bullet.x = 0; }); for (let i = 0; i < 1000; i++) { const bullet = pool.acquire(); bullet.x = i; pool.release(bullet); } expect(pool.created).toBe(1);",
        },
        {
          name: "As many bullets are alive at once as were created",
          code: "const pool = createPool(() => ({}), () => {}); const live = [pool.acquire(), pool.acquire(), pool.acquire()]; live.forEach((bullet) => pool.release(bullet)); const again = [pool.acquire(), pool.acquire(), pool.acquire()]; expect(pool.created).toBe(3); expect(new Set(again).size).toBe(3);",
        },
      ],
    },
    {
      id: "game-state-performance-3",
      type: "code",
      language: "javascript",
      title: "A grid of space",
      prompt: `Going through all the pairs of things takes too long, so the world is divided into square **cells** of the size \`cellSize\`. A thing falls into a cell by its coordinates: the number of the cell along X is \`Math.floor(x / cellSize)\`, and the same along Y.
Write \`buildGrid(items, cellSize)\`. Every thing is \`{ id, x, y }\`. The function returns a \`Map\` in which the **key** is a string of the form \`"column,row"\` (for example, \`"0,0"\` or \`"-1,2"\`),
and the **value** is an array of the things of that cell, in their order in the input list.
For negative coordinates it has to be \`Math.floor\`: the number \`-0.1\` belongs to the cell \`-1\`, not to \`0\`.`,
      hints: [
        'The key: `Math.floor(item.x / cellSize) + "," + Math.floor(item.y / cellSize)`.',
        "If the cell is not in the `Map` yet, put an empty array there first: `if (!grid.has(key)) grid.set(key, []);`.",
      ],
      starter:
        'function buildGrid(items, cellSize) {\n  // Return a Map: the key "column,row" → an array of things\n}\n',
      solution: buildGridCode,
      tests: [
        {
          name: "The things are sorted into cells",
          code: "const a = { id: 'a', x: 1, y: 1 }; const b = { id: 'b', x: 9, y: 2 }; const c = { id: 'c', x: 12, y: 3 }; const grid = buildGrid([a, b, c], 10); expect(grid).toBeInstanceOf(Map); expect(grid.get('0,0')).toEqual([a, b]); expect(grid.get('1,0')).toEqual([c]); expect(grid.size).toBe(2);",
        },
        {
          name: "The number of the cell is worked out along both axes",
          code: "const a = { id: 'a', x: 25, y: 31 }; const grid = buildGrid([a], 10); expect(grid.get('2,3')).toEqual([a]);",
        },
        {
          name: "Negative coordinates fall into negative cells",
          code: "const a = { id: 'a', x: -1, y: -1 }; const b = { id: 'b', x: 1, y: 1 }; const grid = buildGrid([a, b], 10); expect(grid.get('-1,-1')).toEqual([a]); expect(grid.get('0,0')).toEqual([b]);",
        },
        { name: "An empty list is an empty grid", code: "expect(buildGrid([], 10).size).toBe(0);" },
        {
          name: "The size of the cell is taken into account",
          code: "const a = { id: 'a', x: 5, y: 5 }; const b = { id: 'b', x: 15, y: 5 }; expect(buildGrid([a, b], 10).size).toBe(2); expect(buildGrid([a, b], 20).size).toBe(1);",
        },
      ],
    },
    {
      id: "game-state-performance-4",
      type: "code",
      language: "javascript",
      title: "Neighbours in the grid",
      prompt: `The function \`buildGrid\` is already written. Now write \`getNearby(grid, item, cellSize)\`: it returns an array of all the things from the **three by three cells** round the thing's cell
(the cell itself and the eight next to it), **except \`item\` itself**. Only these things can be close enough for a collision. The order in the result does not matter.`,
      hints: [
        "Work out the thing's cell: `cx = Math.floor(item.x / cellSize)`, and `cy` likewise. Then two nested loops, `dx` and `dy`, from −1 to 1.",
        "A cell may be missing from the grid: `grid.get(key)` returns `undefined`, and such cells are skipped. Do not forget to leave out `item` itself (`other !== item`).",
      ],
      starter: `${buildGridCode}
function getNearby(grid, item, cellSize) {
  // Return an array of neighbours
}
`,
      solution: `${buildGridCode}
function getNearby(grid, item, cellSize) {
  const cx = Math.floor(item.x / cellSize);
  const cy = Math.floor(item.y / cellSize);
  const nearby = [];

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const cell = grid.get((cx + dx) + "," + (cy + dy));
      if (cell === undefined) continue;
      for (const other of cell) {
        if (other !== item) nearby.push(other);
      }
    }
  }

  return nearby;
}
`,
      tests: [
        {
          name: "Things from its own and the neighbouring cells are taken, but not distant ones",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(ids(getNearby(grid, p, 10))).toEqual(['a', 'b', 'c']);`,
        },
        {
          name: "The thing itself is not in the result",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(getNearby(grid, p, 10)).not.toContain(p);`,
        },
        {
          name: "A thing with no neighbours gets an empty list",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(getNearby(grid, e, 10)).toEqual([]);`,
        },
        {
          name: "A distant thing sees only its own neighbours",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(ids(getNearby(grid, d, 10))).toEqual(['c']);`,
        },
        {
          name: "Neighbourhood works across the zero line",
          code: "const left = { id: 'l', x: -5, y: -5 }; const right = { id: 'r', x: 3, y: 3 }; const far = { id: 'f', x: 30, y: 30 }; const grid = buildGrid([left, right, far], 10); expect(getNearby(grid, left, 10)).toEqual([right]); expect(getNearby(grid, right, 10)).toEqual([left]);",
        },
      ],
    },
    {
      id: "game-state-performance-5",
      type: "number",
      title: "The frame budget",
      prompt: `A game has to run at 60 frames a second. How many milliseconds are there for **everything**: updating the logic, the physics and drawing one frame?
Round the answer to tenths of a millisecond.`,
      answer: 16.7,
      tolerance: 0.1,
      explanation:
        "1000 ms ÷ 60 ≈ 16.7 ms. If a frame takes longer, the game skips frames and the frame rate falls: at 25 ms there are only 40 frames a second. For 120 frames the budget is half as large: 8.3 ms.",
    },
  ],
  quiz: [
    {
      prompt:
        "Why is a finite state machine better than a dozen boolean variables such as `isJumping`, `isRunning`, `isDead`?",
      options: [
        "At every moment it is in exactly one state, and the allowed transitions are described explicitly, so impossible combinations (“dead and jumping”) do not occur",
        "It takes up less memory",
        "It draws frames faster",
        "It is needed only for menus",
      ],
      correct: 0,
      explanation:
        "Ten flags give 1024 combinations, and most of them make no sense. A state machine leaves only the meaningful states and the transitions between them, which means fewer mistakes and easier extension.",
    },
    {
      prompt:
        "What does a state machine do if it is sent an event for which the current state has no transition?",
      options: [
        "It ignores the event and stays in the same state",
        "It crashes with an error",
        "It goes to a random state",
        "It restarts",
      ],
      correct: 0,
      explanation:
        "That is not a flaw but a useful property: a hero in a jump, for example, cannot “run” on the run command until they land. Needless presses simply have no effect.",
    },
    {
      prompt: "What problem does an object pool solve?",
      options: [
        "Creating and deleting objects often loads the garbage collector and causes hangs, and a pool uses objects again",
        "It speeds up the graphics card",
        "It makes pictures smaller",
        "It makes the game more beautiful",
      ],
      correct: 0,
      explanation:
        "The garbage collector sometimes stops the program to clear away objects that are not needed. If hardly any garbage is made (bullets and particles live in a pool), there are no such stops.",
    },
    {
      prompt: "How does a grid of space speed up the search for collisions?",
      options: [
        "Every thing is checked only against the things from its own and the neighbouring cells, not against all the others",
        "It makes the things smaller",
        "It replaces drawing",
        "It turns collisions off far from the camera",
      ],
      correct: 0,
      explanation:
        "Instead of n × (n − 1) / 2 checks there remain about n × (the number of neighbours). For a thousand things that is roughly ten times less work, and for large scenes the gain is greater still.",
    },
    {
      prompt: "The game is lagging. What is the right place to start?",
      options: [
        "Measure what the time of a frame goes on (the browser's profiler) and optimise the heaviest place",
        "Rewrite all the physics at once",
        "Remove all the pictures",
        "Halve the number of pixels on the screen at a guess",
      ],
      correct: 0,
      explanation:
        "The bottleneck is seldom where you expect it. Measure first, then fix what is really heavy, and measure again: that way you will not spend time on needless “improvements”.",
    },
  ],
};
