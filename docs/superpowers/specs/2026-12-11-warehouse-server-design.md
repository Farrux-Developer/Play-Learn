# Warehouse-Server (Склад-Сервер, Ombor-server): the Backend island's game

Date: 2026-12-11. Status: steps W1 to W3 of the redesign's Appendix B are done. That covers this
document, `content/warehouse-schema.ts`, every engine in `lib/games/warehouse/` (traffic, layout,
simulation, race, rack SQL, shifts, judge, timeline, and the worker with its runner and protocol)
with their tests in `tests/lib/games/warehouse/`, and the sixteen missions in
`content/games/warehouse.ts` with `tests/content/warehouse-solutions.test.ts`. Steps W4 to W9
follow the build order at the end.

Warehouse-Server replaces Server Dispatcher (`docs/superpowers/specs/2026-12-07-island-games-design.md`)
at the same address, `/game/backend`. The redesign that asks for it is
`docs/superpowers/specs/2026-12-11-redesign-design.md`: sections 1, 5 and 7, and Appendix B, which
this document carries out. Where the two disagree, this document records the decision and the
reason (section 9).

## 1. The game in one paragraph

The learner runs a warehouse built into a brick caravanserai that floats on the Backend island. It
is a low-poly diorama in the island's terracotta (`--island-backend`), entered through the gate the
hero shows. Customers' requests arrive at the dock as parcels, one colour per HTTP method. They ride
conveyors through gates, guards, desks, cache shelves, queue belts, balancers, workers and racks.
The learner is the backend architect. They put machines on the marked pads of a blueprint and
program each one with real code: a gate's route, a guard's rule, a desk's JavaScript handler, a
rack's SQL. Then they run a shift and watch it play out. Answers light status lamps at the dock by
shape as well as colour, each with its number: a pistachio ● for 2xx, a citron ▲ for 4xx, a
pomegranate ■ for 5xx. A robot either walks every aisle (no index) or goes straight to the shelf
(with an index). Overloaded machines warm from bone to saffron to pomegranate, with their load as a
number beside them. Each world ends with the warehouse surviving something worse. The boss, "Black
Friday", sends ten times the traffic, with bots, a replica that dies halfway and double-clicked
payments.

There is no XP, no points, no stars, no streaks, no timer and no sound. The only progress is the
set of missions done. The shared mission store (`store/mission-store.ts`, key
`play-learn:warehouse`, prefix `warehouse-`) keeps it in this browser, and the HUD lays it as glazed
tiles in its tile row (redesign, section 8). Every hint is free. The old `quest-backend-*` facts
stay stored, untouched and no longer shown.

## 2. What the learner controls

### The camera (3D, step W7)

The camera is orthographic and isometric. `lib/games/warehouse/view.ts` holds its numbers, after
`lib/games/city/view.ts`, and the SVG picture and the scene both read them. It uses the shared rig
(`components/three/kit/camera-rig.tsx`) in its quarter-turn mode.

- Mouse: dragging pans within the floor's bounds, and the wheel zooms from 0.75 to 1.6.
- Keyboard, on the focused canvas: the arrows or WASD pan, `+` and `-` zoom, `Q` and `E` rotate in
  eased 90° steps, `F` focuses the selected machine, `Home` resets.
- Touch: one finger pans and a pinch zooms. On-screen 44 px buttons rotate and reset. The canvas
  keeps `touch-action: pan-y`.
- Under reduced motion every camera move jumps instead of easing.

### Building on pads

- Each mission's blueprint has marked pads, not a free grid. The owner approved pads in step 0.
  They keep the check deterministic and work with the keyboard.
- The tray holds the machines the mission offers: Gate, Guard, Desk, Cache shelf, Queue belt,
  Worker, Balancer, Replica, Rack. The learner picks one, then clicks a pad or presses Enter on it.
  `R` rotates it (how it looks, never what it does) and Delete removes it.
- Belts are the blueprint's. A belt runs once both of its ends hold a machine, so conveyors "join
  on their own".
- A mission has a budget, for example "at most 3 workers", so the lesson cannot be dodged by adding
  machines. It may also need machines: "place a guard".
- A DOM twin of the floor is always present, and it is the control surface. Each pad is a list item
  holding a `button` that says what stands on it, and the tray is a radio group. Every move is
  announced, after the pattern of `components/challenge/blocks-board.tsx`. The scene is
  `aria-hidden`.

### Programming

Clicking a machine in the scene, or its row in the list, opens its inspector in the right-hand
panel, with the lesson's `CodeEditor`.

- JavaScript is written for gates (`route`), guards (`authorize`, `allow`), desks (`respond`,
  `send`), cache shelves (`handle`) and balancers (`pick`).
- SQL is written for racks, on rack missions.
- Plain fields are used for a gate's route table (mission 1), a queue belt's capacity and a cache's
  time to live.
- The shared annotation callout (`lib/games/annotate.ts`) names the machine and shows the first line
  of its current code, such as `cache.get(key)`.

Code runs only on "Run shift" and "Check", never while the learner types.

### Running a shift

- "Run shift" plays the precomputed run as a timeline, with play and pause, a scrub slider and
  speeds of 1×, 2× and 4×.
- "Follow a parcel" makes the camera track one request from the dock to its answer, through the
  packet's `trail`.
- Load missions add a slider for requests a second, which runs the simulation again. The check runs
  at fixed rates (`LoadSlider.checkAt`), so the slider can show a failure but cannot hide one.
- Chaos missions add "Pull the plug" on any machine. A pulled machine becomes a `Failure` from the
  moment it is pulled.
- Clicking a rack shows its table as an HTML table.

## 3. Worlds and missions

Ids are `warehouse-<slug>`. Never rename one, because progress is saved under it. There are 15
missions plus the boss (16, as many as Coder City has). Each check is a list of rules, and the
checklist has one sentence per rule. The rule kinds are in `content/warehouse-schema.ts`. In the
table below, "ref" means the `reference` rule: every request gets the solution floor's status and
body on the same traffic.

| #   | id                       | World       | Kind  | Taught                             | Learner does                                                             | Rules                                                                            |
| --- | ------------------------ | ----------- | ----- | ---------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 1   | `warehouse-first-gate`   | dock        | build | request = method + path            | places a Gate on the dock pad and fills its table with `GET /users`      | `floor`; `status` GET /users 200; `status` the rest 404                          |
| 2   | `warehouse-routes`       | dock        | code  | REST routes, `:id`                 | writes `route(request)` for `GET/POST /orders` and `GET /orders/:id`     | `reference`                                                                      |
| 3   | `warehouse-status`       | dock        | code  | 200, 201, 400, 404, 500            | writes the desk's `respond(request, db)` returning `{ status, body }`    | `reference` with `answer` 200, 404 (GET), 201, 400 (POST)                        |
| 4   | `warehouse-guards`       | dock        | code  | authentication, tokens, roles      | places a Guard and writes `authorize(request)`                           | `floor`; 200 customer at /shop; 200 admin; 401 no token; 403; `never`            |
| 5   | `warehouse-select`       | racks       | sql   | `SELECT … WHERE … ORDER BY`        | the rack's query; the robot fetches the boxes                            | `result`                                                                         |
| 6   | `warehouse-join`         | racks       | sql   | `JOIN`                             | joins orders with customers; the robot walks two racks                   | `result`                                                                         |
| 7   | `warehouse-write`        | racks       | sql   | `INSERT`, `UPDATE`, `DELETE`       | a `POST /orders` writes a row, a cancel deletes one                      | `result` (through `check`)                                                       |
| 8   | `warehouse-index`        | rush        | sql   | `CREATE INDEX`                     | adds an index; the load slider shows the rack cooling                    | `plan` on the probe; `result`                                                    |
| 9   | `warehouse-cache`        | rush        | code  | a cache with a `Map`               | places a Cache shelf and writes `handle(request, cache, db)`             | `floor`; `reference`; `meanMs`; `queries`                                        |
| 10  | `warehouse-invalidate`   | rush        | code  | stale cache, invalidation (bug)    | fixes the handler so a `POST` price change deletes the key               | `reference`; `fresh`; `queries` ≤ 12                                             |
| 11  | `warehouse-queue`        | rush        | build | queues absorb peaks                | places a Queue belt and workers (budget 3) and sets the capacity         | `floor`; `dropped` 0; `p95Ms` ≤ 2000 (checked at 6 and 10 a second)              |
| 12  | `warehouse-balance`      | rush        | code  | load balancing                     | places a Balancer and writes `pick(servers, request)` (least waiting)    | `floor`; `dropped` 0; `p95Ms` ≤ 600                                              |
| 13  | `warehouse-transaction`  | reliability | race  | a race; atomic update, transaction | rewrites the robots' SQL as `UPDATE … WHERE qty > 0` or `BEGIN … COMMIT` | `sequential`; `invariant`                                                        |
| 14  | `warehouse-retry`        | reliability | code  | retries, backoff, idempotency key  | writes `send(order, supplier)` against a flaky supplier                  | `allPaid`; `chargedOnce`; `calls`                                                |
| 15  | `warehouse-chaos`        | reliability | code  | replicas, health checks            | adds a Replica, makes `pick` skip `down` servers, and pulls plugs        | `floor`; `survives` each server                                                  |
| B   | `warehouse-black-friday` | boss        | boss  | everything                         | `allow`, the cache, a stock check, a health-aware `pick`, idempotency    | `served` customers' GETs ≥ 95; `stock`; `chargedOnce`; `allPaid`; `p95Ms` ≤ 1500 |

Aggregation (`GROUP BY`) is left out to keep the count at 16. That is Appendix B's open question 4;
`warehouse-report` is the name it would take. The boss plays its waves in the scene, with no clock
to lose to: "Check" runs the whole shift. Beating the boss draws the khatam at the centre of the
island's girih star.

### What each mission's floor is

The blueprints are in `content/games/warehouse.ts` (W3). The engine tests build smaller versions
of these floors by hand (`tests/lib/games/warehouse/simulate.test.ts`); the numbers measured on the
missions themselves are in section 5, "Measured on the missions".

- **1, first gate.** The dock, one gate pad and a fixed Users desk without code (`body` set). The
  gate pad's settings take its code away (`functions: []`), and its only field is `routes`. Seven
  requests: three `GET /users`, then `GET /orders`, `POST /users`, `GET /users/5` and
  `DELETE /users`, which must all be 404.
- **2, routes.** The dock, a gate pad, and three desks named `orders`, `order` and `create`. The
  gate's code names a desk, and a name no belt leads to is a 404 that carries the name. Eleven
  requests, among them `DELETE /orders/7`, `PUT /orders/3` and `GET /orders/12/items`, which the
  solution sends nowhere.
- **3, status.** One desk with `respond`, belted to a rack of three orders. A body that is not valid
  (no item, no quantity, a quantity of 0 or "two", no body) is a 400, an unknown id is a 404, and a
  new order is a 201 whose number is the count of orders plus one; later reads of the new orders
  must find them.
- **4, guards.** The dock, a guard pad, and a gate that sends `/admin` to an admin desk and the
  rest to a shop desk. `never` names the admin desk, so a guard that lets a customer through fails
  even when the desk answers 200. Two `status` 200 rules (a customer at the shop, the
  administrator anywhere) fail a guard that turns everyone away.
- **5 to 8, racks.** One database: four customers and sixty orders, whose totals all differ (so an
  order by total is one order). 5: Vali's orders, most expensive first (`ordered`). 6: the orders
  over 800 with the customer's name. 7: insert an order, change order 12 to a rug, cancel order 7,
  read back by a `check` that counts orders, money, rugs and the new order; its `probe` makes the
  robot go to the two shelves it changed. 8: the probe `SELECT id, total FROM orders WHERE
customer_id = 2` and the `plan` rule on `orders`.
- **9 and 10, cache.** The dock, a cache pad named after the shop, and a rack with prices. Mission
  9's starter has no shelf on the pad. Mission 10's starter is someone else's `handle`, which
  caches but never deletes. Its 29 requests send `POST /prices/tea` and later `POST /prices/cake`
  between reads, so stale answers follow; its `queries` rule keeps the cache from being dropped.
- **11, queue.** The dock, a queue pad with a `capacity` field, and three worker pads under a budget
  of 3. Generated orders at the slider's rate for 4 s, six times as many from 1 s to 1.5 s (the
  peak). The slider goes from 2 to 20 a second; the check runs at 6 and 10. The starter is the queue
  with one worker.
- **12 and 15, balancer.** The dock, a balancer pad, and three server pads. The third is an old
  machine at 6 ticks a parcel. Mission 12: 48 parcels, one a tick; the starter has the servers but
  no balancer, and a `pick` that answers 0. Mission 15's third pad takes a replica (`needs` one),
  40 parcels come one every 2 ticks, and its `survives` rule pulls each server in turn from tick 10.
- **14, retry.** The dock and one fixed desk with `send`. The supplier is seeded (busy 0.3, lost
  0.15) and answers only "busy" from tick 30 to 55 (an outage of 2.5 s), so a retry without a pause
  spends its tries inside the outage. Thirty per cent of the payments are double-clicked with the
  same idempotency key.
- **Boss.** A guard with `allow`, the shop's gate (fixed code), a cache shelf `items` on the stock
  rack, a `buy` desk that sells from the same rack, a `pay` desk, and a balancer `orders` over two
  workers and a replica, all at 1 tick a parcel; the rack answers in 1 tick. The replica stands
  first among the balancer's belts and dies at 30 s. Traffic runs for 60 s at 4 a second from 400
  customers (items 6, orders 2, buys 1, payments 1), ten times as many from 10 to 25 s and from 35
  to 50 s, four bots at 20 a second each on `/orders/7` from 12 to 28 s, and 20% double clicks.
  The supplier is busy 0.2 and lost 0.1. Stock: lamp 40, rug 25, tea 80, kettle 30, so two items
  sell out. The starter is the shop as it was: `allow` lets everyone in, the shelf asks the rack
  every time, `buy` sells without looking, `pay` charges once without a key, and `pick` is the
  least-waiting one of mission 12, blind to `down`.

## 4. The 3D scene (steps W7 and W8)

- **Art.** The lantern-lit miniature of the redesign's section 5.
  - The island's cut-away brick strata lie under a courtyard floor with painted aisle lines. The
    caravanserai's arcade and gate are the dock (the gate comes from `lib/landmarks/`). There are
    steel racks, safety stripes in saffron, and a sardoba dome over the database.
  - `MeshToonMaterial` with the shared gradient map and vertex colours, ambient occlusion baked into
    the vertex colours, and blob shadows as instanced quads. There are no real-time shadows.
  - Emissive light appears only where it carries information: the status lamps, the heat and the
    selected pad. The owner's "industrial cyberpunk" is read as a restrained brick yard with
    working lamps.
  - The scene follows the theme through `useDayRef` and `SceneLights`. By night it is a night shift
    by lantern light, by day a skylit courtyard.
- **What moves.**
  - Parcels are one `InstancedMesh` of capacity 512, coloured by method.
  - The status lamps are three instanced meshes, one per shape (● ▲ ■).
  - The conveyor rollers move by a UV scroll on one material.
  - Robots, at most 6, are built from instanced parts. They follow the plan's path on rack
    missions, and the cache's and the queue's moves on the others.
  - Each machine's heat is its instance colour, from the run's `meters[id].load`, going from bone
    to saffron to pomegranate. The DOM list shows the load as a number.
  - Placed machines rise out of the floor (the measured ease, with no overshoot). A machine that
    went down goes dark with a ■ lamp.
- **Mutation, not re-render.** The timeline is mutated in `useFrame` from typed arrays, never
  through React state per frame.
- **Budget.** At most 100 draw calls and 60k triangles, one canvas, `dpr` [1, 1.5]. `frameloop` is
  "demand" when no shift is playing and "always" only while one plays. `PerformanceMonitor` drops
  the effects and the lamp glow, then sets `dpr` to 1. The effects are the shared lazy chunk:
  bloom only (threshold ≥ 0.9) and no tilt-shift, so the warehouse looks different from the city.
- **Fallback.** `warehouse-picture.tsx` draws an SVG of the same floor through the same camera
  numbers, with parcels as dots at the scrubbed moment. The server renders it as the first look,
  and it stays without WebGL 2, under reduced motion, after a lost context, or if the chunk fails
  (`SceneErrorBoundary`). A visually hidden live region says what happened, for example: "Shift: 48
  requests, 45 answered 200, 3 dropped at worker 3 (line full). Rack users at 96% load."

## 5. Engines (pure, no React, no Three.js, deterministic)

Everything in `lib/games/warehouse/` imports nothing from React or Three.js and uses no
`Math.random`, so Node tests it and the worker runs it as it is. The three engines of W1 are copies
of Server Dispatcher's (`lib/games/backend/`), which stays until W5 deletes it, grown into one
graph.

### Done in W1

- **`traffic.ts`.** `TICK_MS = 100`. A request is `{ id, time, client, method, path, headers, body }`,
  where `method` is GET, POST, PUT or DELETE and `headers` holds `{ token?, role?, idempotencyKey? }`.
  - `random(seed)` is mulberry32. It is a local copy until step G0 creates the shared
    `lib/random.ts`.
  - `requests(arrivals, seed)` is the old game's: hand-made arrivals, with the same tick shuffled
    by the seed and numbered in order.
  - `headersFor(client, role)` makes a customer's token, an admin's, or none. `isBot` tells bots by
    their range (`172.16.`), and the learner's code sees only the address.
  - `trafficFor(spec, rps)` generates a whole shift: Poisson arrivals per tick from the seed, a
    weighted mix of asks (`:id` drawn from a range), a share of anonymous requests, waves that
    multiply the rate, bots that keep an even beat inside a window, and payments. A payment gets an
    order of its own, an amount and an idempotency key, and a share of them is sent twice 1 to 3
    ticks apart. `rps` overrides the description's own rate, which is what the load slider sets.
- **`layout.ts`.** The floor as data.
  - A `Blueprint` has fixtures (the `dock` always, and fixed machines), pads (what kinds they
    accept, a name, settings, editable fields), belts in order, the tray, a `budget` (at most) and
    `needs` (at least).
  - A `Piece` is `{ pad, kind, rotation? }`. `FieldValues` holds the learner's routes, capacity and
    ttl, clamped to `FIELD_LIMITS`.
  - `floorOf(blueprint, pieces, values)` gives the floor: the nodes, with each kind's defaults, the
    pad's settings and the fields; the belts with a machine at both ends; and `next`, where each
    node's belts lead.
  - Machines are named by the pad, or by their kind and a number counted along the pads
    (`worker-2`). A gate routes by these names.
  - `problemsOf(blueprint, pieces, values)` lists what stands between the floor and a shift that can
    run, in the order a learner would fix it:
    - placement: `unknownPad`, `padTaken`, `notInTray`, `notAccepted`;
    - counts: `overBudget`, `needs`;
    - fields: `field`;
    - belts: `unreachable`, `noExit`, `fork`, `noTarget`.
      The judge turns each problem into a sentence.
  - `matchPath` matches `:id` parts. `chain` writes belts. The constants are in ticks: a worker 2,
    a desk 1, a cache shelf 1, a rack query 4. A worker holds 4, the one at work included, and a
    queue belt has 8 places unless the learner sets them.
- **`simulate.ts`.** A discrete simulation driven by events, tick by tick, over the floor.
  - It compiles each machine's code once a run, with `lib/games/compile.ts` in strict mode. Code
    that is missing, does not compile, or lacks its function stops the run before it starts, with
    `error: { node, error }`.
  - The learner's functions get `structuredClone` copies of the request.
  - The machines:
    - a gate routes by code or by its table;
    - a guard runs `allow` (429) and then `authorize` (true, false = 403, or a status);
    - a balancer's `pick` sees `{ name, waiting, speed, down }`;
    - a cache shelf's `handle(request, cache, db)` gets a `Map` that forgets after `ttl`;
    - a desk runs `respond(request, db)`, which must return `{ status, body }`, or
      `send(order, supplier)`;
    - workers and replicas have lanes and lines, a queue belt feeds its workers' lanes, and a rack
      answers its queries one at a time.
  - `db` is the rack as a key-value store: `get`/`query`, `has`, `set`, `delete`, `keys(prefix)`.
    Each call is a query that the parcel waits for.
  - The supplier is seeded. A call may fail as `busy`, or it may charge and then time out (`lost`),
    so the caller never hears of the charge. During an outage every call is busy. With the same
    idempotency key a call returns the first receipt. `wait(ms)` takes time. At most 20 calls a
    payment are allowed, and at most 100 ticks a wait.
  - `failures` take a machine down from a tick. Parcels in its line are lost with 503 `down`, and
    parcels sent to it are lost too.
  - A run gives:
    - each packet's status, body, cause and machine, and its `trail` of visits (`at`, `start`,
      `end`), which the timeline and "Follow a parcel" play;
    - the queries it made, and whether a cache answer was stale;
    - `meters` per machine and tick, as typed arrays (`held: Uint16Array`, `load: Float32Array`),
      which the heat and the live region read;
    - the racks' final contents, the supplier's ledger (charges and calls per order), and `end`.
  - `compareWith(run, reference)` and `matches(packet)` serve the `reference` rule.
  - It generalises the old game's `routeRun`, `cacheRun` and `balanceRun`. The old `QUEUE_LIMIT`
    and its servers at 2, 2 and 6 ticks are kept as defaults and as pad settings.

### Measured on the hand-made floors (Node, `simulate.test.ts`)

| Floor                                                                               | Starter or half-fix                                                                           | Solution                                                                                                              |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Cache: 33 reads of 3 prices, rack 4 ticks a query                                   | no shelf: 33 queries, mean 5,588 ms                                                           | shelf: 3 queries, mean 382 ms, same answers                                                                           |
| Queue: 30 parcels in 5 ticks into 3 workers                                         | capacity 4: 17 of 30 dropped (503)                                                            | capacity 30: 0 dropped                                                                                                |
| Balancer: 48 parcels, one a tick, servers at 2, 2 and 6 ticks                       | always server 0: 21 of 48 dropped                                                             | least waiting: 0 dropped                                                                                              |
| Chaos: 40 parcels, one every 2 ticks, server 1 down at tick 10                      | least waiting, blind to `down`: 36 of 40 lost                                                 | skips `down`: 39 of 40 served                                                                                         |
| Supplier: 45 payments for 33 orders (busy 0.3, lost 0.15, 30% double click)         | charge once: 28 of 45 answered; retry without a key: 45 answered, but 16 orders charged twice | retry with the key: 45 answered, 0 charged twice, at most 10 calls a payment                                          |
| Limiter: customers at 4 a second, 2 bots at 10 a second for 4 s, 4 a second allowed | –                                                                                             | 48 of the bots' 80 turned away (429), every customer 200                                                              |
| Boss-sized floor: 60 s, waves ×10, 4 bots, replica down at 30 s                     | –                                                                                             | 2,935 parcels in 101 ms; 1,681 of 1,735 customers 2xx (96.9%); 840 of 1,200 bot requests 429; customers' p95 1,600 ms |

Two of these teach on their own. A dead server looks idle, because its line is empty, so a
least-waiting `pick` that ignores `down` sends it nearly everything (36 of 40 lost). And retrying
without an idempotency key turns lost answers into double charges. The boss-sized run shows that
risk 5 (about 3,000 requests) holds: 0.1 s in Node is far inside the worker's 5 s. W3 tunes the
boss's floor and traffic to the brief's p95 of 1.5 s, which this ad hoc floor misses at 1.6 s.

### Done in W2

- **`race.ts`** (`runRace(SQL, mission, source)`). It splits the learner's SQL with SQLite's own
  parser (`iterateStatements` and `getSQL`, on the setup, binding the first robot's values), and
  groups `BEGIN … COMMIT` (or `END`, `ROLLBACK`) into one step. At most `MAX_UNITS` = 3 steps a
  robot (risk 3); more, an open `BEGIN`, nothing to run, or SQL that does not run are errors of
  their own. Every robot shares one database, as connections to one server do. Each robot's
  parameters are bound statement by statement, under `:`, `$` and `@`. It plays the robots one
  after the other first (the `sequential` rules and the invariants), then every other order, in
  lexicographic order, each on a fresh database, and stops at the first that breaks an invariant.
  A block whose statement fails is rolled back, as a failing transaction is. The result has the
  checks, the count of orders and of those tried, and two plays with every table after each step:
  the sequential one and the one to show (the breaking order, or else the one that alternates
  most).
- **`sql-floor.ts`** (`runRackMission(SQL, mission, source, messages)`). The result is checked
  through `runSqlTask`, with the sandbox's words. Then, on a fresh database after the learner's
  statements, `EXPLAIN QUERY PLAN` of the mission's `probe` (or, without one, of the learner's last
  query) becomes the robot's walk: per table, `scan` or `search`, the index, and the rows touched
  (the table's size for a scan, the rows the query finds for a search). Aliases are read back to
  table names (`aliasesOf`). The `plan` rule holds when the table is searched through an index; a
  search by the row's own key (`INTEGER PRIMARY KEY`) is not an index the learner made.
- **`shift.ts`** (not in Appendix B's list). It turns a mission and a draft into shifts:
  `trafficOf`, `codeOf` (the starter's code with the learner's only for the machines in `edits`),
  `playShift` ("Run shift", at the slider's rate and with pulled plugs, compared with the solution
  when a rule asks), and `trialsOf` ("Check": one trial per rate of `checkAt`, each with a survival
  run per node of a `survives` rule). It keeps `judge.ts` free of running anything.
- **`judge.ts`**. `summarize` (2xx, 4xx, 5xx, dropped, limited, customers and their 2xx, mean, p95,
  the customers' p95, queries, stale answers, and the drops by machine and cause, most first),
  `percentile` (nearest rank), `isMatch` (a rule's `RequestMatch`). `judgeFloor(mission, trials)`
  gives the checklist (a rule holds when it holds at every rate), the problems of the first trial
  that fails, its rate, and progress from 0 to 100 (each rule's closeness to its goal, averaged; 100
  only when all hold). Code that does not compile or lacks its function stops the judging: only
  the `floor` rule can hold. Rules that speak of requests need at least one matching request.
  Problems carry three examples and a count of the rest. `judgeRack` and `judgeRace` give the
  same verdict shape for the SQL missions. `describeFault` explains a thrown error or a missing
  function through the `Sandbox` messages (`describeError`); an answer that is not one is the
  game's own words (W4).
- **`timeline.ts`** (not in Appendix B's list). A run as typed arrays for the page (risk 5): per
  parcel its arrival, finish, status, cause, method, customer flag and last machine, and its stops
  flattened with offsets, beside the meters. `stopsOf` reads one parcel's stops back.
- **`protocol.ts`**, **`warehouse.worker.ts`**, **`runner.ts`**. Four requests: `shift`, `check`,
  `sql`, `race`. `answerFloor` and `answerSql` do the work without the worker, so Node tests what
  it sends. The worker keeps `postMessage` before anything runs, calls `lockDown()` before the
  learner's code, and for SQL imports sql.js and its wasm first. `runInWarehouse` makes one worker
  per run, terminated when it answers or after `RUN_LIMIT_MS` = 5 s (`RunTimeout`). A failure that
  is not the learner's (sql.js did not load) comes back as `failed`.
- **`simulate.ts`** now records each payment's calls to the supplier on its packet (`calls`), so
  the `calls` rule counts per payment, not per order (a double click is two payments).

### Measured by the judge (Node, `judge.test.ts`)

| Mission floor                                     | Starter or half-fix                                                                | Solution                           |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------- |
| Routes, 7 requests, `reference`                   | starter: 5 of 7 wrong, progress 28                                                 | passes                             |
| Cache, 33 reads, mean ≤ 600 ms, ≤ 6 queries       | no shelf: mean 5,588 ms, 33 queries, progress 57                                   | passes (3 queries)                 |
| Queue, checked at 10 and 20 a second, 0 dropped   | capacity 2: passes at 10, 9 dropped at 20 (the verdict's rate), progress 70        | capacity 30: p95 500 and 900 ms    |
| Chaos, each of 3 servers down from tick 10, ≥ 90% | `pick` blind to `down`: 4 of 40 served without s1, progress 55                     | passes all three                   |
| Payments, all paid, charged once, ≤ 10 calls      | charge once: 5 orders unpaid, 7 charged twice; retry without key: 16 charged twice | passes                             |
| Race, two robots, one lamp                        | naive pair: oversold in order 0, 1, 0, 1 (the 2nd of 6), lamp at -1                | atomic update and transaction pass |

A double click charges twice even without any retry: only the key tells the two clicks apart, so
mission 14's starter already fails `chargedOnce`. Every check above takes 3 to 22 ms in Node.

### Done in W3

- **`content/games/warehouse.ts`**: the sixteen missions (`warehouseMissions`, `warehouseMissionIds`,
  `BOSS_WAREHOUSE`), with blueprints, traffic, starters, solutions, rules and key lines. Missions 10
  and 13 are bugs (`isBug`): someone else's code to fix.
- **`reference` grew `answer`** (schema and judge): a rule that speaks only of the requests the
  solution answers with that status, so mission 3 has one rule per status.
- **`matches` compares a success's body by what it says** (`sameBody` in `simulate.ts`): the same
  text, or JSON with the same keys and values in any order. An error is compared by its status
  alone, because its words are the learner's own (`404 "no such order"` answers as well as `404`).

### Measured on the missions (Node, `tests/content/warehouse-solutions.test.ts`)

Every solution wins and every starter fails. Each floor check takes 1 to 25 ms, the boss's about
0.2 s (2,673 parcels).

| #   | Starter or half-fix                                                                                                                                                                                                          | Solution                                                             |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | empty floor: 0 of 3 checks; gate with an empty table, or `POST /users`, or `GET /users/:id`: fails                                                                                                                           | 3 of 7 requests 200, the rest 404                                    |
| 2   | starter: 5 of 11 wrong, progress 54; a route by path alone: 5 wrong; `startsWith("/orders/")`: 1 wrong                                                                                                                       | passes                                                               |
| 3   | starter: 0 of 4 checks, progress 15; 201 written as 200; no check of the body; a new order not kept: fail                                                                                                                    | passes, also with its own error words and key order                  |
| 4   | no guard: layout; token only: 403 and `never` fail; role only: 401 fails; everyone but the admin 403: fails                                                                                                                  | passes                                                               |
| 5   | `SELECT *` (4 columns of 3); no `ORDER BY`; ascending; customer 1: fail                                                                                                                                                      | 15 rows, the robot scans 60                                          |
| 6   | starter's column names; no join condition (28 rows); `ON customers.id = orders.id`; no `WHERE`: fail                                                                                                                         | 7 rows; aliases pass too; the robot scans orders, searches customers |
| 7   | starter changes nothing; `DELETE` or `UPDATE` without `WHERE`; deleting order 12; a statement left out: fail                                                                                                                 | passes, also with an id of the learner's own                         |
| 8   | no index: `SCAN orders` (60 rows), progress 50; index on `total` or `(total, customer_id)`: fail                                                                                                                             | `SEARCH … USING INDEX` (15 rows); `(customer_id, total)` passes      |
| 9   | no shelf: layout; shelf asking the rack: 33 queries, mean 5,588 ms; set but never read; one key for all: fail                                                                                                                | 3 queries, mean 382 ms                                               |
| 10  | starter: 9 stale of 29, `reference` and `fresh` fail; no cache: 29 queries over 12; the wrong key: fail                                                                                                                      | 7 queries; write-through and `cache.clear()` pass too                |
| 11  | starter (1 worker): 9 dropped at 6/s, 34 at 10/s; 3 workers, capacity 8: drops; 2 workers, capacity 50: p95 over 2 s                                                                                                         | capacity 30: p95 700 ms at 6/s, 1,800 ms at 10/s                     |
| 12  | `return 0`: drops; taking turns (`request.id % servers.length`): drops at the old server                                                                                                                                     | 0 dropped, p95 600 ms                                                |
| 13  | naive pair oversells in order 0, 1, 0, 1; no `qty > 0`: sold twice even in turn; `BEGIN … COMMIT` round only the note: oversells                                                                                             | atomic update passes; the whole pair in one transaction passes       |
| 14  | charge once: 15 orders unpaid, 8 charged twice, progress 70; retry without key: double charges; key without retry, or retries without a pause (6 or 10 tries): unpaid in the outage; 30 tries without a pause: over 10 calls | 45 answered, all paid once, at most 5 calls                          |
| 15  | replica behind a blind `pick`: 4 of 40 served without s1; `pick` without the replica: layout                                                                                                                                 | 39 of 40 without s1, 40 of 40 without s2 or s3                       |
| B   | starter: every check fails, progress 50: 871 of 1,092 GETs served (79.8%), customers' p95 60,200 ms, rug at -15 and kettle at -5, 18 charged twice                                                                           | see below                                                            |

Black Friday's solution: 2,673 parcels, 1,393 of them customers'; 1,088 bot requests turned away
(429); 1,371 customers answered 2xx (98.4%, the sold-out buys being 409), 1,090 of their 1,092
GETs (99.8%); customers' p95 1,300 ms; 3 parcels dropped; stock left lamp 9, rug 0, tea 48,
kettle 0; no order charged twice; at most 5 calls a payment. Each of its fixes is needed, measured
by undoing one at a time:

| Undone                  | What fails                                                 |
| ----------------------- | ---------------------------------------------------------- |
| `allow` (lets all in)   | served: 1,015 of 1,092 GETs (92.9%), 905 dropped           |
| the cache               | p95: 58,800 ms, 1,069 queries at the rack                  |
| the stock check         | stock: rug at -15, kettle at -5                            |
| the retry and the key   | 18 orders charged twice, 24 unpaid                         |
| the key alone           | 43 orders charged twice                                    |
| the health-aware `pick` | served: 946 of 1,092 (86.6%), 144 lost at the dead replica |

A limit of 2 to 8 requests a customer a second passes; 1 turns away customers' own payments (7
orders unpaid).

### Still to write

- **`view.ts`** (W6), **`progress.ts`** (the tile record's excerpt), and the annotation table.

## 6. Words (step W4)

`content/{uz,ru,en}/games/warehouse.ts` is written Russian first, then English and Uzbek. It is
typed `WarehouseWords`: per mission, a title, a goal, two to four beats of at most 280 characters,
a success sentence, three hints that are questions without the key lines, one check sentence per
rule, and labels for the pads, fixtures and racks. The interface words are the `Game.warehouse`
message namespace. Words follow the course's rules: Uzbek in Latin with ʻ and ʼ, no Latin
letters beyond Latin-1, and currency in words.

## 7. Tests

- **Unit** (`tests/lib/games/warehouse/`, W1): traffic determinism, the mix, waves, bots, payments
  and double clicks; layout floors, names, fields, and every kind of problem in order; the
  simulation on hand-made floors. The floors cover routing by a table and by code, desks and
  guards, the rack's ticks, the cache and stale answers, the time to live, the queue's drops and
  workers, the balancer, failures, the limiter, the supplier and its key, the meters, and a run the
  size of the boss's.
- **Unit** (W2): `race.test.ts` and `sql-floor.test.ts` with the real sql.js; `judge.test.ts` on
  hand-made missions of every floor rule; `protocol.test.ts` for the timeline and what the worker
  answers. The worker itself and `runner.ts` need a browser (W9).
- **Content** (W3): `tests/content/warehouse-solutions.test.ts`, through the real engines and the
  real sql.js: sixteen missions with ids of their own in order of the worlds, key lines in the
  solution and not the starter, each floor laid out right by its solution and running only the
  code it should, every solution winning, every starter and the likely half-fixes failing (each
  with the checks it fails), other right answers winning, and the boss needing each of its fixes.
- **Still to come:** `tests/content/warehouse.test.ts` (W4, every language);
  `tests/e2e/warehouse-game.spec.ts` (W9).
  - The browser spec: every mission won in every language by typing and placing with the keyboard;
    an endless loop stopped after 5 s; the live region speaking; the picture shown without WebGL
    and under reduced motion; shapes and numbers on every status; no Three.js before the start
    rule; axe in both themes; 44 px targets.

## 8. Files

- **Created in W1:** this document; `content/warehouse-schema.ts`;
  `lib/games/warehouse/{traffic,layout,simulate}.ts`;
  `tests/lib/games/warehouse/{traffic,layout,simulate}.test.ts`.
- **Created in W2:** `lib/games/warehouse/{race,sql-floor,shift,judge,timeline,protocol,runner}.ts`
  and `warehouse.worker.ts`; `tests/lib/games/warehouse/{race,sql-floor,judge,protocol}.test.ts`.
- **Created in W3:** `content/games/warehouse.ts`; `tests/content/warehouse-solutions.test.ts`.
  Edited: `content/warehouse-schema.ts` (`answer`), `lib/games/warehouse/{simulate,judge}.ts`
  (`sameBody`, `matches`, `answer`), `tests/lib/games/warehouse/simulate.test.ts`.
- **To create:** `lib/games/warehouse/{view,progress}.ts`; `content/{uz,ru,en}/games/warehouse.ts`; `warehouseWordsIn` in
  `content/games.ts`; the `warehouse` instance of the mission store;
  `components/games/warehouse/*` and `components/three/warehouse-scene.tsx` with
  `components/three/warehouse/*`; the `Game.warehouse` messages.
- **To edit (W5):** `lib/games/islands.ts`, `registry.ts`, `components/games/game-picture.tsx`,
  `app/[locale]/game/[island]/page.tsx`, `lib/game/stages.ts`, the lobby; `CLAUDE.md` and `README.md`
  (W9).
- **To delete (W5):** `components/games/backend/`, `lib/games/backend/`,
  `content/games/backend.ts` and its words, `tests/lib/games/backend/`,
  `tests/e2e/backend-game.spec.ts`, and the backend entries of `tests/content/games.test.ts`.

## 9. Decisions and deviations from Appendix B

- **Copied, not moved.** The appendix says to move `traffic.ts` and `simulate.ts` from
  `lib/games/backend/`. In wave A the old game must keep working, so W1 copies them, and W5 deletes
  the old folder.
- **`random` stays in `traffic.ts`** until step G0 creates the shared `lib/random.ts`. W1 creates no
  file outside the game's own folders.
- **The floor's racks are key-value stores, not sql.js.** On floor missions the learner's
  JavaScript reads a rack through `db.get(key)`, and SQL is the rack missions' own (5 to 8, and
  13). A shift of 3,000 parcels then stays synchronous and fast (0.1 s), and sql.js loads only for
  rack missions.
- **No "no server over 100% load" rule.** A machine's load is the share of its lanes at work, which
  is never over 1 by definition. Mission 12's honest check is "0 dropped" and a p95, and the heat
  shows the load.
- **The rules live in the schema.** `FloorRule`, `SqlRule` and `RaceRule` are in
  `content/warehouse-schema.ts`, because the missions' data is written against them before
  `judge.ts` (W2) exists. Beyond the appendix's checks, the schema adds `floor` (no layout
  problems), `never` (mission 4's "no admin parcel gets past"), `stock` (the boss's "0 oversold"
  on the floor), and `allPaid`, `chargedOnce` and `calls` (mission 14's three numbers, separately).
- **Mission 13's naive SQL** is a note-then-update pair (section 5). A single SQL statement is
  atomic, so a race needs a robot that decides on what it read earlier.
- **`authorize` may return a status.** true passes, false is 403, and a status number below 300
  passes while any other is that answer. So mission 4 is written as `return 401` and `return 403`,
  as a real guard would be.
- **The words type** has `places`, labels for pads, fixtures and racks, which the DOM twin and the
  annotations need.
- **Two engines beyond Appendix B's list** (W2): `shift.ts` runs a mission's shifts so that
  `judge.ts` only judges, and `timeline.ts` turns a run into the typed arrays that risk 5 asks for.
- **The `plan` rule without a probe** reads the learner's last query, so mission 5's and 6's walks
  and mission 8's rule share one path.
- **The race's statements are split by SQLite**, not by hand: `getSQL` and `bind` are used beyond
  the parts `types/sql-js.d.ts` declares, through a type guard, because that file is shared.
- **No clock on the boss.** As in every game of the redesign, the boss's difficulty is its traffic.
- **The boss has no queue sizing** (W3). Appendix B lists it among the boss's fixes. On this floor a
  longer line at the servers never helps the customers: the lines fill with the bots' bursts, and a
  short line drops bots rather than customers. Measured with capacity fields on the server pads, a
  line of 1 lost 13 customer GETs of 1,092 and still passed. A field that changes nothing would
  mislead, so the boss's levers are the five that each fail a rule when undone: `allow`, the cache,
  the stock check, the idempotent retry and the health-aware `pick`. Queue sizing is mission 11's.
- **The boss's `served` rule judges the customers' GETs** (W3). A sold-out buy answers 409, which
  is right, and Black Friday sells two items out; counting those against "served" would fail the
  shop for being honest. Buys are judged by `stock`, payments by `allPaid` and `chargedOnce`.
- **The replica stands first among the boss's balancer's belts** (W3). A dead machine looks idle,
  and a least-waiting `pick` takes the first of equals: with the replica first, a `pick` blind to
  `down` sends it most orders once it dies, as mission 15 teaches. Behind two idle fast workers it
  was rarely chosen and the blind `pick` passed.
- **The boss's guard writes `allow` only.** Black Friday has no anonymous traffic to authorize, so
  `authorize` would be code that is never tested.
- **More rules than Appendix B in three missions** (W3): mission 4 adds two `status` 200 rules (so
  a guard that turns everyone away fails), mission 10 adds `queries` ≤ 12 (so dropping the cache
  does not pass), and mission 14's supplier has an outage (so backoff matters, not only retrying).
- **Error bodies are free** (W3). The `reference` rule compares a body only on a success; see "Done
  in W3".

## 10. Build order

1. **W1** (done): this document; `content/warehouse-schema.ts`;
   `lib/games/warehouse/{traffic,layout,simulate}.ts`, copied from `lib/games/backend/` and grown,
   with their unit tests.
2. **W2** (done): `race.ts`, `sql-floor.ts`, `shift.ts`, `judge.ts`, `timeline.ts`, then
   `warehouse.worker.ts`, `runner.ts` and `protocol.ts`, with unit tests.
3. **W3** (done): `content/games/warehouse.ts` (all 16 missions: blueprints, traffic, starters,
   solutions, rules, key lines) and `tests/content/warehouse-solutions.test.ts`.
4. **W4**: the words in `content/ru`, then `en` and `uz`, the `Game.warehouse` messages, and
   `tests/content/warehouse.test.ts`.
5. **W5** (wiring): the warehouse's mission store instance, `lib/game/stages.ts`, the lobby,
   `islands.ts`, `registry.ts` and `page.tsx`; delete the old backend game and fix the affected
   tests.
6. **W6**: the DOM game: host, HUD with the tile row, mission play, floor list, tray, inspector,
   shift controls, run log, live region, the SVG picture and `view.ts`.
7. **W7**: the 3D scene: floor, machines, parcels, lamps, robots, heat, the camera rig in
   quarter-turn mode, annotations, `PerformanceMonitor` and the shared effects.
8. **W8**: chaos mode, the load slider, "Follow a parcel", and Black Friday's waves in the scene.
9. **W9**: the browser spec, the axe and responsive passes, the `CLAUDE.md` and `README.md`
   sections, and the knip clean-up.
