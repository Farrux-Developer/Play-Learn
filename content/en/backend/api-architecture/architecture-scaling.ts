import type { Lesson } from "@/content/schema";

export const architectureScaling: Lesson = {
  id: "backend-architecture-scaling",
  slug: "architecture-scaling",
  title: "Architecture: layers, the cache and protection from overload",
  summary:
    "How to build a server application so that it is clear, fast and stands up to load.",
  minutes: 60,
  tasks: [
    {
      id: "backend-architecture-scaling-1",
      type: "code",
      language: "javascript",
      title: "A cache that pushes out what is old",
      prompt: `Data that is asked for often is handy to keep in fast memory, a **cache**. But memory is limited, so when the cache is full,
something old has to go. A popular rule is **LRU** (*least recently used*): what goes is whatever **has not been used for the longest time**.

Write a class \`LruCache\`:
- \`constructor(capacity)\`: the capacity;
- \`get(key)\`: return the value (or \`undefined\` if there is none) and mark the key as “just used”;
- \`set(key, value)\`: write the value (if the key was already there, update it) and mark it as fresh too; if there are now more keys than the capacity, delete the least recently used one;
- the property \`size\`: how many keys are kept.

A hint: a \`Map\` remembers the order of insertion, and the oldest key is the first one (\`map.keys().next().value\`).`,
      hints: [
        "On every use “refresh” the key: delete it from the `Map` and write it again, and it will be the last.",
        "In `set`, after writing, check `if (this.#map.size > this.#capacity)` and delete the first key: `this.#map.delete(this.#map.keys().next().value)`.",
        "In `get`, check `this.#map.has(key)` first, and otherwise return `undefined`.",
      ],
      starter: "class LruCache {\n  // Your code\n}\n",
      solution: `class LruCache {
  #capacity;
  #map = new Map();

  constructor(capacity) {
    this.#capacity = capacity;
  }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);

    return value;
  }

  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#capacity) {
      this.#map.delete(this.#map.keys().next().value);
    }
  }

  get size() {
    return this.#map.size;
  }
}
`,
      tests: [
        {
          name: "It keeps values and gives them back",
          code: "const cache = new LruCache(2); cache.set('a', 1); expect(cache.get('a')).toBe(1); expect(cache.get('none')).toBeUndefined();",
        },
        {
          name: "It pushes out the oldest",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('b', 2); cache.set('c', 3); expect(cache.get('a')).toBeUndefined(); expect(cache.get('b')).toBe(2); expect(cache.get('c')).toBe(3); expect(cache.size).toBe(2);",
        },
        {
          name: "Reading refreshes a key",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('b', 2); cache.get('a'); cache.set('c', 3); expect(cache.get('b')).toBeUndefined(); expect(cache.get('a')).toBe(1);",
        },
        {
          name: "Writing again updates the value and does not increase the size",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('a', 10); expect(cache.get('a')).toBe(10); expect(cache.size).toBe(1);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-2",
      type: "code",
      language: "javascript",
      title: "A request limiter",
      prompt: `So that one client (or an attacker) does not swamp the server with requests, **rate limiting** is brought in.
Write \`createRateLimiter(limit, windowMs)\`: it returns an object with the method \`allow(clientId, now)\`, which gives \`true\` if the request may
be processed and \`false\` if the client has gone over the limit. \`now\` is the current time in milliseconds.

The “fixed window” rule: every client has a window of its own, which starts with the client's first request and lasts \`windowMs\`.
No more than \`limit\` requests are allowed in a window. When \`windowMs\` or more has passed since the start of the window, a new window begins, and the count starts again.`,
      hints: [
        "For every client keep an object `{ start, count }` in a `Map`.",
        "If there is no record, or `now - start >= windowMs`, start a new window: `{ start: now, count: 0 }`.",
        "Increase the counter and return `count <= limit`.",
      ],
      starter:
        "function createRateLimiter(limit, windowMs) {\n  // Return { allow(clientId, now) }\n}\n",
      solution: `function createRateLimiter(limit, windowMs) {
  const clients = new Map();

  return {
    allow(clientId, now) {
      let entry = clients.get(clientId);
      if (!entry || now - entry.start >= windowMs) {
        entry = { start: now, count: 0 };
        clients.set(clientId, entry);
      }
      entry.count += 1;

      return entry.count <= limit;
    },
  };
}
`,
      tests: [
        {
          name: "It lets through no more than limit requests in a window",
          code: "const limiter = createRateLimiter(3, 1000); expect([0, 100, 200, 300, 400].map((t) => limiter.allow('a', t))).toEqual([true, true, true, false, false]);",
        },
        {
          name: "In a new window the count starts again",
          code: "const limiter = createRateLimiter(2, 1000); limiter.allow('a', 0); limiter.allow('a', 10); expect(limiter.allow('a', 20)).toBe(false); expect(limiter.allow('a', 1000)).toBe(true);",
        },
        {
          name: "Every client has a counter of its own",
          code: "const limiter = createRateLimiter(1, 1000); expect(limiter.allow('a', 0)).toBe(true); expect(limiter.allow('b', 1)).toBe(true); expect(limiter.allow('a', 2)).toBe(false);",
        },
        {
          name: "The edge of a window: exactly windowMs is already a new window",
          code: "const limiter = createRateLimiter(1, 500); limiter.allow('a', 100); expect(limiter.allow('a', 599)).toBe(false); expect(limiter.allow('a', 600)).toBe(true);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-3",
      type: "code",
      language: "javascript",
      title: "Paging",
      prompt: `A million records must not be given to a client in one response. Data is handed out in **pages**. Write
\`paginate(items, page, pageSize)\`: pages are numbered **from one**. Return an object:
\`{ items, page, pageSize, total, totalPages, hasNext, hasPrevious }\`, where \`items\` are the elements of this page, \`total\` is how many
records there are in all, \`totalPages\` is how many pages there are (rounded up), and \`hasNext\` and \`hasPrevious\` say whether there are neighbouring pages.
For a page outside the range \`items\` is an empty array (no error is needed).`,
      hints: [
        "The start of a page: `(page - 1) * pageSize`. The elements: `items.slice(start, start + pageSize)`.",
        "The number of pages: `Math.ceil(items.length / pageSize)`.",
        "`hasNext` — `page < totalPages`, `hasPrevious` — `page > 1`.",
      ],
      starter:
        "function paginate(items, page, pageSize) {\n  // Return { items, page, pageSize, total, totalPages, hasNext, hasPrevious }\n}\n",
      solution: `function paginate(items, page, pageSize) {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
}
`,
      tests: [
        {
          name: "The first page",
          code: "expect(paginate([1, 2, 3, 4, 5], 1, 2)).toEqual({ items: [1, 2], page: 1, pageSize: 2, total: 5, totalPages: 3, hasNext: true, hasPrevious: false });",
        },
        {
          name: "The last page, not full",
          code: "expect(paginate([1, 2, 3, 4, 5], 3, 2)).toEqual({ items: [5], page: 3, pageSize: 2, total: 5, totalPages: 3, hasNext: false, hasPrevious: true });",
        },
        {
          name: "A page outside the range is empty",
          code: "const result = paginate([1, 2, 3], 9, 2); expect(result.items).toEqual([]); expect(result.hasNext).toBe(false);",
        },
        {
          name: "An empty list",
          code: "const result = paginate([], 1, 10); expect(result.items).toEqual([]); expect(result.totalPages).toBe(0); expect(result.hasNext).toBe(false);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-4",
      type: "order",
      title: "The path of a request through the layers",
      prompt:
        "Put the participants in the order in which a user's request passes through the layers of a server application: from the client to the data.",
      items: [
        "The client (a browser or an application)",
        "The router",
        "The controller (parsing the request and checking the data)",
        "The service (business logic)",
        "The repository (working with the storage)",
        "The database",
      ],
      explanation:
        "Every layer answers for its own job: the router chooses a handler, the controller parses and checks the request, the service holds the rules of the subject area, the repository hides the details of storage, and the database stores. The response goes back along the same chain.",
    },
  ],
  quiz: [
    {
      prompt: "Why split an application into layers (controller, service, repository)?",
      options: [
        "Every layer has its own responsibility: the code is easier to understand, test and change",
        "So that the code runs faster",
        "So that a database cannot be used",
        "The HTTP protocol requires it",
      ],
      correct: 0,
      explanation:
        "If the business rules are not mixed with SQL and with parsing the request, they are easy to check with tests, and the database can be replaced without rewriting the logic.",
    },
    {
      prompt: "What does a “stateless” server mean?",
      options: [
        "The server does not keep the data of a particular client in memory between requests: everything needed comes with the request or lies in a shared database",
        "The server never changes data",
        "The server works without the internet",
        "The server has no database",
      ],
      correct: 0,
      explanation:
        "Such servers are interchangeable: any of ten can answer any request. So the load can be shared simply by adding new machines.",
    },
    {
      prompt: "What is horizontal scaling?",
      options: [
        "Adding new servers, among which a balancer shares out the requests",
        "Buying a more powerful server",
        "Making the font larger",
        "Removing needless code",
      ],
      correct: 0,
      explanation:
        "Vertical scaling is buying a more powerful machine (it soon hits a limit). Horizontal scaling is adding machines: it is almost unlimited, but it needs stateless servers.",
    },
    {
      prompt: "What problem does a cache solve?",
      options: [
        "What is already known does not have to be worked out or asked for again every time: the answer is taken from fast memory",
        "It protects against break-ins",
        "It keeps the data always fresh",
        "It replaces the database",
      ],
      correct: 0,
      explanation:
        "Reading from memory is thousands of times faster than a query to a database. The price is that data may go stale, so records in a cache have a time to live (TTL) and rules for renewing them.",
    },
    {
      prompt: "What is a job queue used for in server applications?",
      options: [
        "So that long tasks (letters, processing video) run in the background and the user gets an answer at once",
        "So that requests run in a random order",
        "To store passwords",
        "To sort the database",
      ],
      correct: 0,
      explanation:
        "If a letter takes 3 seconds to send, there is no point in making the user wait. The server puts the job in a queue and answers at once, and a background worker does it later.",
    },
  ],
};
