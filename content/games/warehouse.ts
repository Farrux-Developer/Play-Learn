// Warehouse-Server's missions: their floors, traffic, starters, solutions and rules, the same in
// every language (docs/superpowers/specs/2026-12-11-warehouse-server-design.md). The words are in
// content/<language>/games/warehouse.ts. A mission's id is saved as progress: never rename one.
// tests/content/warehouse-solutions.test.ts runs every solution (it wins), every starter and the
// likely half-fixes (they do not) through the real engines.

import type {
  BossMission,
  BuildMission,
  CodeMission,
  RaceMission,
  SqlMission,
  WarehouseMission,
} from "@/content/warehouse-schema";
import { type Blueprint, DOCK, chain } from "@/lib/games/warehouse/layout";
import { ADMIN, type Arrival, USERS, headersFor } from "@/lib/games/warehouse/traffic";

const code = (...rows: string[]) => rows.join("\n");

// Hand-made traffic: one request every `ticks`, from `from`.
const every = (ticks: number, list: readonly Omit<Arrival, "tick">[], from = 0): Arrival[] =>
  list.map((arrival, index) => ({ ...arrival, tick: from + index * ticks }));

const user = (n: number) => USERS[n % USERS.length] ?? USERS[0];
const customer = (n: number) => headersFor(user(n), "customer");

// World 1, the dock: requests, routes, statuses and guards.

const firstGate: BuildMission = {
  id: "warehouse-first-gate",
  world: "dock",
  kind: "build",
  keyLines: [],
  blueprint: {
    cols: 5,
    rows: 3,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 1 },
      {
        id: "users",
        kind: "desk",
        col: 4,
        row: 1,
        name: "users",
        settings: { functions: [], body: '["Ali","Vali","Gulnora"]' },
      },
    ],
    pads: [
      {
        id: "gate",
        col: 2,
        row: 1,
        accepts: ["gate"],
        settings: { functions: [], routes: [] },
        fields: ["routes"],
      },
    ],
    belts: chain(DOCK, "gate", "users"),
    tray: ["gate"],
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(2, [
        { client: user(0), path: "/users" },
        { client: user(1), path: "/orders" },
        { client: user(2), method: "POST", path: "/users" },
        { client: user(3), path: "/users" },
        { client: user(4), path: "/users/5" },
        { client: user(5), method: "DELETE", path: "/users" },
        { client: user(0), path: "/users" },
      ]),
    },
  },
  starter: { pieces: [] },
  solution: {
    pieces: [{ pad: "gate", kind: "gate" }],
    values: { gate: { routes: [{ method: "GET", path: "/users", to: "users" }] } },
  },
  rules: [
    { kind: "floor" },
    { kind: "status", where: { method: "GET", path: "/users" }, status: 200 },
    { kind: "status", unless: { method: "GET", path: "/users" }, status: 404 },
  ],
};

const routes: CodeMission = {
  id: "warehouse-routes",
  world: "dock",
  kind: "code",
  edits: ["gate"],
  keyLines: ["parts.length === 3", 'return "create";'],
  blueprint: {
    cols: 5,
    rows: 3,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 1 },
      ...["orders", "order", "create"].map((name, row) => ({
        id: name,
        kind: "desk" as const,
        col: 4,
        row,
        name,
        settings: { functions: [], body: name },
      })),
    ],
    pads: [{ id: "gate", col: 2, row: 1, accepts: ["gate"] }],
    belts: [
      [DOCK, "gate"],
      ["gate", "orders"],
      ["gate", "order"],
      ["gate", "create"],
    ],
    tray: ["gate"],
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(1, [
        { client: user(0), path: "/orders" },
        { client: user(1), method: "POST", path: "/orders" },
        { client: user(2), path: "/orders/12" },
        { client: user(3), path: "/orders/7" },
        { client: user(4), method: "POST", path: "/orders" },
        { client: user(5), path: "/orders/3" },
        { client: user(0), method: "DELETE", path: "/orders/7" },
        { client: user(1), path: "/users" },
        { client: user(2), method: "PUT", path: "/orders/3" },
        { client: user(3), path: "/orders/12/items" },
        { client: user(4), path: "/orders" },
      ]),
    },
  },
  starter: {
    pieces: [{ pad: "gate", kind: "gate" }],
    code: {
      gate: code(
        "function route(request) {",
        '  if (request.path === "/orders") return "orders";',
        '  return "none";',
        "}",
      ),
    },
  },
  solution: {
    pieces: [{ pad: "gate", kind: "gate" }],
    code: {
      gate: code(
        "function route(request) {",
        '  const parts = request.path.split("/");',
        '  if (parts[1] !== "orders") return "none";',
        '  if (parts.length === 2 && request.method === "GET") return "orders";',
        '  if (parts.length === 2 && request.method === "POST") return "create";',
        '  if (parts.length === 3 && request.method === "GET") return "order";',
        '  return "none";',
        "}",
      ),
    },
  },
  rules: [{ kind: "reference" }],
};

// The orders the desk of mission 3 starts with.
const firstOrders = {
  "/orders/1": { id: 1, item: "lamp", qty: 1 },
  "/orders/2": { id: 2, item: "rug", qty: 2 },
  "/orders/3": { id: 3, item: "tea", qty: 5 },
};

const status: CodeMission = {
  id: "warehouse-status",
  world: "dock",
  kind: "code",
  edits: ["desk"],
  keyLines: ["status: 404", "status: 201", "status: 400"],
  blueprint: {
    cols: 5,
    rows: 3,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 1 },
      { id: "desk", kind: "desk", col: 2, row: 1, name: "orders" },
      { id: "rack", kind: "rack", col: 4, row: 1, settings: { data: firstOrders } },
    ],
    pads: [],
    belts: chain(DOCK, "desk", "rack"),
    tray: [],
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(2, [
        { client: user(0), path: "/orders/1" },
        { client: user(1), path: "/orders/9" },
        { client: user(2), method: "POST", path: "/orders", body: { item: "cup", qty: 2 } },
        { client: user(3), method: "POST", path: "/orders", body: { item: "rug" } },
        { client: user(4), path: "/orders/4" },
        { client: user(5), method: "POST", path: "/orders", body: { qty: 3 } },
        { client: user(0), path: "/orders/2" },
        { client: user(1), method: "POST", path: "/orders", body: { item: "tea", qty: 0 } },
        { client: user(2), path: "/orders/12" },
        { client: user(3), method: "POST", path: "/orders", body: { item: "kettle", qty: 1 } },
        { client: user(4), path: "/orders/5" },
        { client: user(5), method: "POST", path: "/orders" },
        { client: user(0), method: "POST", path: "/orders", body: { item: "lamp", qty: "two" } },
        { client: user(1), path: "/orders/3" },
      ]),
    },
  },
  starter: {
    pieces: [],
    code: {
      desk: code(
        "function respond(request, db) {",
        "  const order = db.get(request.path);",
        "  return { status: 200, body: order };",
        "}",
      ),
    },
  },
  solution: {
    pieces: [],
    code: {
      desk: code(
        "function respond(request, db) {",
        '  if (request.method === "GET") {',
        "    const order = db.get(request.path);",
        "    if (order === null) return { status: 404 };",
        "    return { status: 200, body: order };",
        "  }",
        "  const order = request.body;",
        '  if (!order || typeof order.item !== "string" || !(order.qty > 0)) {',
        "    return { status: 400 };",
        "  }",
        '  const id = db.keys("/orders/").length + 1;',
        "  const saved = { id: id, item: order.item, qty: order.qty };",
        '  db.set("/orders/" + id, saved);',
        "  return { status: 201, body: saved };",
        "}",
      ),
    },
  },
  rules: [
    { kind: "reference", where: { method: "GET" }, answer: 200 },
    { kind: "reference", where: { method: "GET" }, answer: 404 },
    { kind: "reference", where: { method: "POST" }, answer: 201 },
    { kind: "reference", where: { method: "POST" }, answer: 400 },
  ],
};

// The shop's own desk and the administrator's, behind the gate that mission 4's guard stands in
// front of.
const guards: CodeMission = {
  id: "warehouse-guards",
  world: "dock",
  kind: "code",
  edits: ["guard"],
  keyLines: ['request.headers.role !== "admin"', "return 401;"],
  blueprint: {
    cols: 6,
    rows: 3,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 1 },
      {
        id: "gate",
        kind: "gate",
        col: 3,
        row: 1,
        settings: {
          functions: [],
          routes: [
            { method: "GET", path: "/admin", to: "admin" },
            { method: "GET", path: "/shop", to: "shop" },
          ],
        },
      },
      {
        id: "admin",
        kind: "desk",
        col: 5,
        row: 0,
        name: "admin",
        settings: { functions: [], body: '{"sales":1280}' },
      },
      {
        id: "shop",
        kind: "desk",
        col: 5,
        row: 2,
        name: "shop",
        settings: { functions: [], body: '["lamp","rug","tea"]' },
      },
    ],
    pads: [{ id: "guard", col: 1, row: 1, accepts: ["guard"] }],
    belts: [
      [DOCK, "guard"],
      ["guard", "gate"],
      ["gate", "admin"],
      ["gate", "shop"],
    ],
    tray: ["guard"],
    needs: { guard: 1 },
  },
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: every(2, [
        { client: user(0), path: "/shop", headers: customer(0) },
        { client: user(1), path: "/shop" },
        { client: user(2), path: "/admin", headers: customer(2) },
        { client: user(3), path: "/admin" },
        { client: ADMIN, path: "/admin", headers: headersFor(ADMIN, "admin") },
        { client: user(4), path: "/admin", headers: customer(4) },
        { client: user(5), path: "/shop", headers: customer(5) },
        { client: ADMIN, path: "/shop", headers: headersFor(ADMIN, "admin") },
        { client: user(0), path: "/shop" },
        { client: user(1), path: "/admin", headers: customer(1) },
      ]),
    },
  },
  starter: {
    pieces: [],
    code: { guard: code("function authorize(request) {", "  return true;", "}") },
  },
  solution: {
    pieces: [{ pad: "guard", kind: "guard" }],
    code: {
      guard: code(
        "function authorize(request) {",
        "  if (!request.headers.token) return 401;",
        '  if (request.path === "/admin" && request.headers.role !== "admin") return 403;',
        "  return true;",
        "}",
      ),
    },
  },
  rules: [
    { kind: "floor" },
    { kind: "status", where: { path: "/shop", role: "customer" }, status: 200 },
    { kind: "status", where: { role: "admin" }, status: 200 },
    { kind: "status", where: { role: "none" }, status: 401 },
    { kind: "status", where: { path: "/admin", role: "customer" }, status: 403 },
    { kind: "never", where: { role: "customer" }, reaches: "admin" },
  ],
};

// World 2, the racks: SQL. The same warehouse database for missions 5 to 8: four customers and
// sixty orders, whose totals all differ, so that an order by total is one order.
const warehouseDb = `CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);
INSERT INTO customers VALUES
  (1, 'Ali', 'Tashkent'),
  (2, 'Vali', 'Samarkand'),
  (3, 'Gulnora', 'Bukhara'),
  (4, 'Dilnoza', 'Khiva');
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  item TEXT NOT NULL,
  total INTEGER NOT NULL
);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 60)
INSERT INTO orders (id, customer_id, item, total)
SELECT
  i,
  1 + i % 4,
  CASE i % 5 WHEN 0 THEN 'lamp' WHEN 1 THEN 'rug' WHEN 2 THEN 'tea' WHEN 3 THEN 'cup' ELSE 'kettle' END,
  15 * i + i % 7
FROM n;
`;

const select: SqlMission = {
  id: "warehouse-select",
  world: "racks",
  kind: "sql",
  keyLines: ["WHERE customer_id = 2", "ORDER BY total DESC"],
  setup: warehouseDb,
  starter: "SELECT * FROM orders;\n",
  solution: "SELECT id, item, total\nFROM orders\nWHERE customer_id = 2\nORDER BY total DESC;\n",
  ordered: true,
  rules: [{ kind: "result" }],
};

const join: SqlMission = {
  id: "warehouse-join",
  world: "racks",
  kind: "sql",
  keyLines: ["JOIN customers ON customers.id = orders.customer_id"],
  setup: warehouseDb,
  starter: "SELECT id, customer_id, total\nFROM orders\nWHERE total > 800;\n",
  solution: code(
    "SELECT orders.id, customers.name, orders.total",
    "FROM orders",
    "JOIN customers ON customers.id = orders.customer_id",
    "WHERE orders.total > 800;",
    "",
  ),
  rules: [{ kind: "result" }],
};

const write: SqlMission = {
  id: "warehouse-write",
  world: "racks",
  kind: "sql",
  keyLines: ["DELETE FROM orders WHERE id = 7", "WHERE id = 12"],
  setup: warehouseDb,
  starter: "SELECT * FROM orders WHERE id IN (7, 12);\n",
  solution: code(
    "INSERT INTO orders (customer_id, item, total) VALUES (3, 'lamp', 120);",
    "UPDATE orders SET item = 'rug' WHERE id = 12;",
    "DELETE FROM orders WHERE id = 7;",
    "",
  ),
  // What the three statements leave: one order more and one less, order 12 a rug, nothing else
  // changed.
  check: code(
    "SELECT",
    "  (SELECT COUNT(*) FROM orders) AS orders,",
    "  (SELECT SUM(total) FROM orders) AS money,",
    "  (SELECT COUNT(*) FROM orders WHERE item = 'rug') AS rugs,",
    "  (SELECT COUNT(*) FROM orders WHERE customer_id = 3 AND item = 'lamp' AND total = 120) AS new_order,",
    "  (SELECT item FROM orders WHERE id = 12) AS order_12,",
    "  (SELECT COUNT(*) FROM orders WHERE id = 7) AS order_7;",
  ),
  // The robot goes to the two shelves the statements changed.
  probe: "SELECT * FROM orders WHERE id IN (7, 12)",
  rules: [{ kind: "result" }],
};

// World 3, rush hour: an index, a cache, a queue, a balancer.

const indexProbe = "SELECT id, total FROM orders WHERE customer_id = 2";

const index: SqlMission = {
  id: "warehouse-index",
  world: "rush",
  kind: "sql",
  keyLines: ["CREATE INDEX", "ON orders (customer_id)"],
  setup: warehouseDb,
  // The empty line is the place for what has to come first.
  starter: `\n${indexProbe};\n`,
  solution: `CREATE INDEX orders_by_customer ON orders (customer_id);\n${indexProbe};\n`,
  probe: indexProbe,
  rules: [{ kind: "plan", table: "orders" }, { kind: "result" }],
};

// A cache shelf before a rack of prices (missions 9 and 10).
const shelf: Blueprint = {
  cols: 5,
  rows: 3,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 1 },
    {
      id: "rack",
      kind: "rack",
      col: 4,
      row: 1,
      settings: { data: { "/prices/tea": 8, "/prices/cake": 15, "/menu": "tea, cake" } },
    },
  ],
  pads: [{ id: "shelf", col: 2, row: 1, accepts: ["cache"], name: "shop" }],
  belts: chain(DOCK, "shelf", "rack"),
  tray: ["cache"],
};

const askRack = code(
  "function handle(request, cache, db) {",
  "  return db.get(request.path);",
  "}",
);

// Caches what it reads, and writes a new price to the rack, but forgets to forget.
const keepsStale = code(
  "function handle(request, cache, db) {",
  '  if (request.method === "POST") {',
  "    db.set(request.path, request.body);",
  "    return request.body;",
  "  }",
  "  if (cache.has(request.path)) return cache.get(request.path);",
  "  const answer = db.get(request.path);",
  "  cache.set(request.path, answer);",
  "  return answer;",
  "}",
);

const cache: CodeMission = {
  id: "warehouse-cache",
  world: "rush",
  kind: "code",
  edits: ["shelf"],
  keyLines: ["cache.set(request.path, answer);", "if (cache.has(request.path))"],
  blueprint: shelf,
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 5,
        seconds: 4,
        rps: 10,
        mix: [{ path: "/menu" }, { path: "/prices/tea" }, { path: "/prices/cake" }],
      },
    },
  },
  starter: { pieces: [], code: { shelf: askRack } },
  solution: {
    pieces: [{ pad: "shelf", kind: "cache" }],
    code: {
      shelf: code(
        "function handle(request, cache, db) {",
        "  if (cache.has(request.path)) return cache.get(request.path);",
        "  const answer = db.get(request.path);",
        "  cache.set(request.path, answer);",
        "  return answer;",
        "}",
      ),
    },
  },
  rules: [
    { kind: "floor" },
    { kind: "reference" },
    { kind: "meanMs", atMost: 600 },
    { kind: "queries", atMost: 6 },
  ],
};

const readPrices = (from: number, count: number) =>
  every(
    2,
    Array.from({ length: count }, (_, n) => ({
      client: user(n),
      path: ["/prices/tea", "/prices/cake", "/menu"][n % 3] ?? "/menu",
    })),
    from,
  );

const invalidate: CodeMission = {
  id: "warehouse-invalidate",
  world: "rush",
  kind: "code",
  isBug: true,
  edits: ["shelf"],
  keyLines: ["cache.delete(request.path);"],
  blueprint: shelf,
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: [
        ...readPrices(0, 9),
        { tick: 19, client: ADMIN, method: "POST", path: "/prices/tea", body: 9 },
        ...readPrices(21, 9),
        { tick: 39, client: ADMIN, method: "POST", path: "/prices/cake", body: 17 },
        ...readPrices(41, 9),
      ],
    },
  },
  starter: { pieces: [{ pad: "shelf", kind: "cache" }], code: { shelf: keepsStale } },
  solution: {
    pieces: [{ pad: "shelf", kind: "cache" }],
    code: {
      shelf: keepsStale.replace(
        "    db.set(request.path, request.body);",
        "    db.set(request.path, request.body);\n    cache.delete(request.path);",
      ),
    },
  },
  rules: [{ kind: "reference" }, { kind: "fresh" }, { kind: "queries", atMost: 12 }],
};

const queue: BuildMission = {
  id: "warehouse-queue",
  world: "rush",
  kind: "build",
  keyLines: [],
  blueprint: {
    cols: 5,
    rows: 3,
    fixtures: [{ id: DOCK, kind: "dock", col: 0, row: 1 }],
    pads: [
      { id: "queue", col: 2, row: 1, accepts: ["queue"], fields: ["capacity"] },
      { id: "w1", col: 4, row: 0, accepts: ["worker"] },
      { id: "w2", col: 4, row: 1, accepts: ["worker"] },
      { id: "w3", col: 4, row: 2, accepts: ["worker"] },
    ],
    belts: [
      [DOCK, "queue"],
      ["queue", "w1"],
      ["queue", "w2"],
      ["queue", "w3"],
    ],
    tray: ["queue", "worker"],
    budget: { worker: 3 },
    needs: { queue: 1 },
  },
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 11,
        seconds: 4,
        rps: 8,
        mix: [{ method: "POST", path: "/orders" }],
        // The peak: for half a second, six times as many.
        waves: [{ from: 1, to: 1.5, factor: 6 }],
      },
    },
    load: { min: 2, max: 20, step: 2, checkAt: [6, 10] },
  },
  starter: {
    pieces: [
      { pad: "queue", kind: "queue" },
      { pad: "w2", kind: "worker" },
    ],
  },
  solution: {
    pieces: [
      { pad: "queue", kind: "queue" },
      { pad: "w1", kind: "worker" },
      { pad: "w2", kind: "worker" },
      { pad: "w3", kind: "worker" },
    ],
    values: { queue: { capacity: 30 } },
  },
  rules: [{ kind: "floor" }, { kind: "dropped", atMost: 0 }, { kind: "p95Ms", atMost: 2000 }],
};

// A balancer over three servers; the third is an old machine, three times as slow.
const servers = (third: "worker" | "replica"): Blueprint => ({
  cols: 5,
  rows: 3,
  fixtures: [{ id: DOCK, kind: "dock", col: 0, row: 1 }],
  pads: [
    { id: "balancer", col: 2, row: 1, accepts: ["balancer"] },
    { id: "s1", col: 4, row: 0, accepts: ["worker"] },
    { id: "s2", col: 4, row: 1, accepts: ["worker"] },
    { id: "s3", col: 4, row: 2, accepts: [third], settings: { ticks: 6 } },
  ],
  belts: [
    [DOCK, "balancer"],
    ["balancer", "s1"],
    ["balancer", "s2"],
    ["balancer", "s3"],
  ],
  tray: third === "worker" ? ["balancer", "worker"] : ["balancer", "worker", "replica"],
  ...(third === "replica" ? { needs: { replica: 1 } } : {}),
});

const leastWaiting = code(
  "function pick(servers, request) {",
  "  let best = 0;",
  "  for (let i = 1; i < servers.length; i++) {",
  "    if (servers[i].waiting < servers[best].waiting) best = i;",
  "  }",
  "  return best;",
  "}",
);

const skipsDown = code(
  "function pick(servers, request) {",
  "  let best = -1;",
  "  for (let i = 0; i < servers.length; i++) {",
  "    if (servers[i].down) continue;",
  "    if (best < 0 || servers[i].waiting < servers[best].waiting) best = i;",
  "  }",
  "  return best;",
  "}",
);

const balance: CodeMission = {
  id: "warehouse-balance",
  world: "rush",
  kind: "code",
  edits: ["balancer"],
  keyLines: ["servers[i].waiting < servers[best].waiting"],
  blueprint: servers("worker"),
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: Array.from({ length: 48 }, (_, n) => ({
        tick: n,
        client: user(n),
        path: "/menu",
      })),
    },
  },
  starter: {
    pieces: [
      { pad: "s1", kind: "worker" },
      { pad: "s2", kind: "worker" },
      { pad: "s3", kind: "worker" },
    ],
    code: { balancer: code("function pick(servers, request) {", "  return 0;", "}") },
  },
  solution: {
    pieces: [
      { pad: "balancer", kind: "balancer" },
      { pad: "s1", kind: "worker" },
      { pad: "s2", kind: "worker" },
      { pad: "s3", kind: "worker" },
    ],
    code: { balancer: leastWaiting },
  },
  rules: [{ kind: "floor" }, { kind: "dropped", atMost: 0 }, { kind: "p95Ms", atMost: 600 }],
};

// World 4, reliability: a race, retries, a server that dies.

const raceSetup = `CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER NOT NULL);
INSERT INTO stock VALUES ('lamp', 1);
CREATE TABLE notes (robot INTEGER PRIMARY KEY, seen INTEGER);
CREATE TABLE sales (item TEXT);
CREATE TRIGGER sold AFTER UPDATE OF qty ON stock WHEN NEW.qty < OLD.qty
BEGIN
  INSERT INTO sales VALUES (NEW.item);
END;
`;

const transaction: RaceMission = {
  id: "warehouse-transaction",
  world: "reliability",
  kind: "race",
  isBug: true,
  keyLines: ["AND qty > 0"],
  setup: raceSetup,
  // The robot notes what it saw, then takes the lamp if it saw one: between the two, the other
  // robot may take it.
  starter: code(
    "INSERT INTO notes (robot, seen)",
    "SELECT :robot, qty FROM stock WHERE item = 'lamp';",
    "UPDATE stock SET qty = qty - 1",
    "WHERE item = 'lamp' AND (SELECT seen FROM notes WHERE robot = :robot) > 0;",
    "",
  ),
  solution: "UPDATE stock SET qty = qty - 1\nWHERE item = 'lamp' AND qty > 0;\n",
  robots: [{ robot: 1 }, { robot: 2 }],
  rules: [
    {
      kind: "sequential",
      query:
        "SELECT (SELECT qty FROM stock WHERE item = 'lamp') = 0 AND (SELECT COUNT(*) FROM sales) = 1",
    },
    {
      kind: "invariant",
      query:
        "SELECT (SELECT qty FROM stock WHERE item = 'lamp') >= 0 AND (SELECT COUNT(*) FROM sales) <= 1",
    },
  ],
};

const chargeOnce = code(
  "function send(order, supplier) {",
  "  return supplier.charge(order.id, order.amount);",
  "}",
);

// Tries again after a pause that doubles, and names the payment with its key, so that the
// supplier charges it once however often it is asked.
const retryWithKey = code(
  "function send(order, supplier) {",
  "  for (let attempt = 1; ; attempt++) {",
  "    try {",
  "      return supplier.charge(order.id, order.amount, order.key);",
  "    } catch (error) {",
  "      if (attempt === 6) throw error;",
  "      supplier.wait(100 * 2 ** attempt);",
  "    }",
  "  }",
  "}",
);

const retry: CodeMission = {
  id: "warehouse-retry",
  world: "reliability",
  kind: "code",
  edits: ["desk"],
  keyLines: ["order.key", "supplier.wait("],
  blueprint: {
    cols: 5,
    rows: 3,
    fixtures: [
      { id: DOCK, kind: "dock", col: 0, row: 1 },
      { id: "desk", kind: "desk", col: 2, row: 1, name: "pay", settings: { functions: ["send"] } },
    ],
    pads: [],
    belts: [[DOCK, "desk"]],
    tray: [],
  },
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 9,
        seconds: 10,
        rps: 3,
        mix: [{ method: "POST", path: "/pay", pay: true }],
        doubleClick: 0.3,
      },
    },
    // For two and a half seconds the supplier answers nothing but "busy".
    supplier: { seed: 4, busy: 0.3, lost: 0.15, outages: [{ from: 30, to: 55 }] },
  },
  starter: { pieces: [], code: { desk: chargeOnce } },
  solution: { pieces: [], code: { desk: retryWithKey } },
  rules: [{ kind: "allPaid" }, { kind: "chargedOnce" }, { kind: "calls", atMost: 10 }],
};

const chaos: CodeMission = {
  id: "warehouse-chaos",
  world: "reliability",
  kind: "code",
  edits: ["balancer"],
  keyLines: ["if (servers[i].down) continue;"],
  blueprint: servers("replica"),
  shift: {
    traffic: {
      kind: "arrivals",
      arrivals: Array.from({ length: 40 }, (_, n) => ({
        tick: 2 * n,
        client: user(n),
        path: "/menu",
      })),
    },
  },
  starter: {
    pieces: [
      { pad: "balancer", kind: "balancer" },
      { pad: "s1", kind: "worker" },
      { pad: "s2", kind: "worker" },
    ],
    code: { balancer: leastWaiting },
  },
  solution: {
    pieces: [
      { pad: "balancer", kind: "balancer" },
      { pad: "s1", kind: "worker" },
      { pad: "s2", kind: "worker" },
      { pad: "s3", kind: "replica" },
    ],
    code: { balancer: skipsDown },
  },
  rules: [
    { kind: "floor" },
    { kind: "survives", nodes: ["s1", "s2", "s3"], fromTick: 10, atLeast: 90 },
  ],
};

// The boss, Black Friday: a minute of the shop at ten times its traffic in two waves, four bots
// hammering one order, a replica that dies halfway, and double-clicked payments. The guard, the
// cache shelf, the two desks, the balancer and the servers' lines are the learner's; the gate is
// the shop's.
const blackFridayFloor: Blueprint = {
  cols: 8,
  rows: 5,
  fixtures: [
    { id: DOCK, kind: "dock", col: 0, row: 2 },
    { id: "gate", kind: "gate", col: 2, row: 2 },
    {
      id: "stock",
      kind: "rack",
      col: 7,
      row: 0,
      settings: {
        ticks: 1,
        data: {
          "/items/1": { name: "lamp", price: 40 },
          "/items/2": { name: "rug", price: 95 },
          "/items/3": { name: "tea", price: 8 },
          "/items/4": { name: "kettle", price: 30 },
          "/stock/1": 40,
          "/stock/2": 25,
          "/stock/3": 80,
          "/stock/4": 30,
        },
      },
    },
    { id: "buy", kind: "desk", col: 5, row: 1, name: "buy" },
    { id: "pay", kind: "desk", col: 5, row: 2, name: "pay", settings: { functions: ["send"] } },
  ],
  pads: [
    { id: "guard", col: 1, row: 2, accepts: ["guard"], settings: { functions: ["allow"] } },
    { id: "cache", col: 5, row: 0, accepts: ["cache"], name: "items" },
    { id: "balancer", col: 4, row: 3, accepts: ["balancer"], name: "orders" },
    { id: "s1", col: 6, row: 3, accepts: ["worker"], settings: { ticks: 1 } },
    { id: "s2", col: 6, row: 4, accepts: ["worker"], settings: { ticks: 1 } },
    { id: "s3", col: 5, row: 4, accepts: ["replica"], settings: { ticks: 1 } },
  ],
  belts: [
    [DOCK, "guard"],
    ["guard", "gate"],
    ["gate", "cache"],
    ["gate", "buy"],
    ["gate", "pay"],
    ["gate", "balancer"],
    ["cache", "stock"],
    ["buy", "stock"],
    ["balancer", "s3"],
    ["balancer", "s1"],
    ["balancer", "s2"],
  ],
  tray: ["guard", "cache", "balancer", "worker", "replica"],
  needs: { guard: 1, cache: 1, balancer: 1, replica: 1 },
};

const blackFridayPieces = [
  { pad: "guard", kind: "guard" },
  { pad: "cache", kind: "cache" },
  { pad: "balancer", kind: "balancer" },
  { pad: "s1", kind: "worker" },
  { pad: "s2", kind: "worker" },
  { pad: "s3", kind: "replica" },
] as const;

const shopGate = code(
  "function route(request) {",
  '  if (request.path.startsWith("/items/")) return "items";',
  '  if (request.path.startsWith("/buy/")) return "buy";',
  '  if (request.path === "/pay") return "pay";',
  '  return "orders";',
  "}",
);

const blackFriday: BossMission = {
  id: "warehouse-black-friday",
  world: "boss",
  kind: "boss",
  edits: ["guard", "cache", "buy", "pay", "balancer"],
  keyLines: ["return seen <= 3;", "if (left <= 0)", "if (servers[i].down) continue;", "order.key"],
  blueprint: blackFridayFloor,
  shift: {
    traffic: {
      kind: "generated",
      spec: {
        seed: 77,
        seconds: 60,
        rps: 4,
        clients: 400,
        mix: [
          { path: "/items/:id", ids: [1, 4], weight: 6 },
          { path: "/orders/:id", ids: [1, 99], weight: 2 },
          { method: "POST", path: "/buy/:id", ids: [1, 4], weight: 1 },
          { method: "POST", path: "/pay", pay: true, weight: 1 },
        ],
        waves: [
          { from: 10, to: 25, factor: 10 },
          { from: 35, to: 50, factor: 10 },
        ],
        bots: { count: 4, rps: 20, from: 12, to: 28, path: "/orders/7" },
        doubleClick: 0.2,
      },
    },
    // The replica dies at 30 s, halfway through the shift.
    failures: [{ node: "s3", fromTick: 300 }],
    supplier: { seed: 5, busy: 0.2, lost: 0.1 },
  },
  starter: {
    pieces: blackFridayPieces,
    code: {
      gate: shopGate,
      guard: code("function allow(request, counts) {", "  return true;", "}"),
      cache: askRack,
      buy: code(
        "function respond(request, db) {",
        '  const key = "/stock/" + request.path.split("/")[2];',
        "  db.set(key, db.get(key) - 1);",
        '  return { status: 200, body: "sold" };',
        "}",
      ),
      pay: chargeOnce,
      balancer: leastWaiting,
    },
  },
  solution: {
    pieces: blackFridayPieces,
    code: {
      guard: code(
        "function allow(request, counts) {",
        '  const key = request.client + " " + Math.floor(request.time / 1000);',
        "  const seen = (counts.get(key) ?? 0) + 1;",
        "  counts.set(key, seen);",
        "  return seen <= 3;",
        "}",
      ),
      cache: code(
        "function handle(request, cache, db) {",
        "  if (cache.has(request.path)) return cache.get(request.path);",
        "  const answer = db.get(request.path);",
        "  cache.set(request.path, answer);",
        "  return answer;",
        "}",
      ),
      buy: code(
        "function respond(request, db) {",
        '  const key = "/stock/" + request.path.split("/")[2];',
        "  const left = db.get(key);",
        '  if (left <= 0) return { status: 409, body: "sold out" };',
        "  db.set(key, left - 1);",
        '  return { status: 200, body: "sold" };',
        "}",
      ),
      pay: retryWithKey,
      balancer: skipsDown,
    },
  },
  rules: [
    { kind: "served", where: { bot: false, method: "GET" }, atLeast: 95 },
    { kind: "stock", rack: "stock", prefix: "/stock/" },
    { kind: "chargedOnce" },
    { kind: "allPaid" },
    { kind: "p95Ms", where: { bot: false }, atMost: 1500 },
  ],
};

export const warehouseMissions: readonly WarehouseMission[] = [
  firstGate,
  routes,
  status,
  guards,
  select,
  join,
  write,
  index,
  cache,
  invalidate,
  queue,
  balance,
  transaction,
  retry,
  chaos,
  blackFriday,
];

// The ids, in order: the lobby's stages and the HUD's tiles.
export const warehouseMissionIds: readonly string[] = warehouseMissions.map(
  (mission) => mission.id,
);

export const BOSS_WAREHOUSE = blackFriday.id;
