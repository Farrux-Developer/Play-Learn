import type { Lesson } from "@/content/schema";

const validationError = `class ValidationError extends Error {
  constructor(errors) {
    super("Validation failed");
    this.errors = errors;
  }
}
`;

export const validationErrors: Lesson = {
  id: "backend-validation-errors",
  slug: "validation-errors",
  title: "Checking data, errors and middleware",
  summary:
    "Why a server must not trust incoming data, how to check it, and how to build the handling of a request out of a chain of links.",
  minutes: 55,
  tasks: [
    {
      id: "backend-validation-errors-1",
      type: "code",
      language: "javascript",
      title: "Checking a sign-up",
      prompt: `Write \`validateUser(data)\`: it checks sign-up data and returns an **array of errors**. An error is an object
\`{ field, message }\`, where \`field\` is the name of the field and \`message\` is an explanation a person can understand (make the text up yourself).
For correct data an empty array has to be returned. The rules:
- \`name\` is a string that has **no fewer than two characters** once the spaces at its edges are removed;
- \`email\` is a string like “something@something.something” with no spaces (the regular expression \`/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/\` will do);
- \`age\` is an optional field: if it **is there** (not \`undefined\`), it has to be a whole number from 0 to 120.

The errors come in the order of the fields: \`name\`, \`email\`, \`age\`.`,
      hints: [
        'Start with `const errors = [];` and add an object for every field: `errors.push({ field: "name", message: "…" })`.',
        'A type is checked with the operator `typeof`: `typeof data.name === "string"`. For whole numbers, `Number.isInteger(data.age)`.',
        "Do not forget that `data` may arrive as an empty object `{}`: then `name` and `email` are `undefined`.",
      ],
      starter:
        "function validateUser(data) {\n  // Return an array of errors { field, message }\n}\n",
      solution: `function validateUser(data) {
  const errors = [];

  if (typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push({ field: "name", message: "The name must have at least 2 characters" });
  }
  if (typeof data.email !== "string" || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(data.email)) {
    errors.push({ field: "email", message: "The email address is not valid" });
  }
  if (data.age !== undefined && !(Number.isInteger(data.age) && data.age >= 0 && data.age <= 120)) {
    errors.push({ field: "age", message: "The age is a whole number from 0 to 120" });
  }

  return errors;
}
`,
      tests: [
        {
          name: "Correct data gives no errors",
          code: 'expect(validateUser({ name: "Anna", email: "anna@example.com", age: 30 })).toEqual([]);',
        },
        {
          name: "The age is optional",
          code: 'expect(validateUser({ name: "Anna", email: "anna@example.com" })).toEqual([]);',
        },
        {
          name: "An empty object: errors for the name and the email",
          code: "expect(validateUser({}).map((error) => error.field)).toEqual(['name', 'email']);",
        },
        {
          name: "A name that is too short, padded with spaces",
          code: 'expect(validateUser({ name: "  a ", email: "a@b.cc" }).map((e) => e.field)).toEqual(["name"]);',
        },
        {
          name: "A bad email",
          code: 'expect(validateUser({ name: "Anna", email: "anna@example" }).map((e) => e.field)).toEqual(["email"]); expect(validateUser({ name: "Anna", email: "a b@c.dd" }).map((e) => e.field)).toEqual(["email"]);',
        },
        {
          name: "A bad age: a fraction, a negative number, a string, too large",
          code: 'for (const age of [3.5, -1, "30", 121, null]) { expect(validateUser({ name: "Anna", email: "a@b.cc", age }).map((e) => e.field), String(age)).toEqual(["age"]); }',
        },
        {
          name: "Every error has a clear message",
          code: 'for (const error of validateUser({})) { expect(typeof error.message).toBe("string"); expect(error.message.length).toBeGreaterThan(5); }',
        },
      ],
    },
    {
      id: "backend-validation-errors-2",
      type: "code",
      language: "javascript",
      title: "A chain of middleware",
      prompt: `The handling of a request on a server is put together from links, **middleware** (handlers in between). Every link is a function
\`(ctx, next)\`: it does something with the context of the request \`ctx\`, and then calls \`next()\` to pass control to the next link.
After \`next()\` returns, actions can be done “on the way back”.

Write \`runMiddleware(middlewares, ctx)\`: it runs the links in turn, giving each \`ctx\` and its own \`next\`,
and returns a promise (it is an \`async\` function). Links may be asynchronous: \`await next()\` has to wait for the whole rest of the chain.
If a link did not call \`next\`, the chain goes no further.`,
      hints: [
        "Make an inner function `dispatch(index)`: if there are no more links, return, and otherwise call `middlewares[index](ctx, () => dispatch(index + 1))`.",
        "The result of calling a link has to be waited for: `await middlewares[index](ctx, …)`.",
        "Start the chain with `return dispatch(0);`.",
      ],
      starter: "async function runMiddleware(middlewares, ctx) {\n  // Your code\n}\n",
      solution: `async function runMiddleware(middlewares, ctx) {
  async function dispatch(index) {
    if (index >= middlewares.length) return;
    await middlewares[index](ctx, () => dispatch(index + 1));
  }

  return dispatch(0);
}
`,
      tests: [
        {
          name: "The links go like an “onion”: in, in, out, out",
          code: 'const log = []; await runMiddleware([async (ctx, next) => { log.push("1 before"); await next(); log.push("1 after"); }, async (ctx, next) => { log.push("2 before"); await next(); log.push("2 after"); }, async () => { log.push("handler"); }], {}); expect(log).toEqual(["1 before", "2 before", "handler", "2 after", "1 after"]);',
        },
        {
          name: "Links share data through the context",
          code: 'const ctx = {}; await runMiddleware([(ctx, next) => { ctx.user = "Anna"; return next(); }, (ctx) => { ctx.greeting = "Hello, " + ctx.user; }], ctx); expect(ctx.greeting).toBe("Hello, Anna");',
        },
        {
          name: "A link can stop the chain by not calling next",
          code: 'const log = []; await runMiddleware([() => { log.push("the check failed"); }, () => { log.push("this will not be reached"); }], {}); expect(log).toEqual(["the check failed"]);',
        },
        {
          name: "Asynchronous links wait for each other",
          code: 'const log = []; await runMiddleware([async (ctx, next) => { await wait(5); log.push("slow"); await next(); }, async () => { log.push("fast"); }], {}); expect(log).toEqual(["slow", "fast"]);',
        },
        { name: "An empty chain does not fail", code: "await runMiddleware([], {});" },
      ],
    },
    {
      id: "backend-validation-errors-3",
      type: "code",
      language: "javascript",
      title: "Errors go out without needless secrets",
      prompt: `The class \`ValidationError\` (it keeps an array \`errors\`) is already there. Write \`safeHandler(handler)\`: it wraps
a request handler and returns a new \`async\` function \`(request) => response\`:
- if the handler returned a response, return it as it is;
- if it threw a \`ValidationError\`, return \`{ status: 400, body: { errors: error.errors } }\`;
- if it threw **any other** error, return \`{ status: 500, body: { error: "Internal Server Error" } }\`.
The details of an internal error (its text, passwords, paths) must not be shown to the client: let them stay in the server's log.`,
      hints: [
        "Wrap the call in `try … catch`: `return await handler(request);` inside the `try`.",
        "The type of an error is checked with `error instanceof ValidationError`.",
        "For the other errors you can call `console.error(error)`: that is “writing to the log” for the developer.",
      ],
      starter: `${validationError}
function safeHandler(handler) {
  // Return an async function (request) => response
}
`,
      solution: `${validationError}
function safeHandler(handler) {
  return async (request) => {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof ValidationError) {
        return { status: 400, body: { errors: error.errors } };
      }
      console.error(error);

      return { status: 500, body: { error: "Internal Server Error" } };
    }
  };
}
`,
      tests: [
        {
          name: "A normal response passes as it is",
          code: "const handler = safeHandler(async () => ({ status: 200, body: { ok: true } })); expect(await handler({})).toEqual({ status: 200, body: { ok: true } });",
        },
        {
          name: "A validation error turns into 400 with a list",
          code: 'const errors = [{ field: "email", message: "Invalid address" }]; const handler = safeHandler(async () => { throw new ValidationError(errors); }); expect(await handler({})).toEqual({ status: 400, body: { errors } });',
        },
        {
          name: "An internal error is 500 with no details",
          code: 'const handler = safeHandler(async () => { throw new Error("database password: qwerty123"); }); const response = await handler({}); expect(response.status).toBe(500); expect(JSON.stringify(response.body)).not.toContain("qwerty123"); expect(response.body).toEqual({ error: "Internal Server Error" });',
        },
        {
          name: "It works with ordinary (not async) handlers too",
          code: "const handler = safeHandler(() => ({ status: 204 })); expect(await handler({})).toEqual({ status: 204 });",
        },
        {
          name: "The request is passed to the handler",
          code: "const handler = safeHandler(async (request) => ({ status: 200, body: request.id })); expect((await handler({ id: 7 })).body).toBe(7);",
        },
      ],
    },
    {
      id: "backend-validation-errors-4",
      type: "choice",
      title: "Which code to return",
      prompt:
        "A user has signed in but is trying to delete somebody else's record, to which they have no rights. Which status code fits the response?",
      options: ["200 OK", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
      correct: [2],
      explanation:
        "The server knows who you are (so it is not 401), and the resource exists, but the action is forbidden to you: that is 403. Sometimes, so as not to reveal that other people's records exist, a server answers 404 on purpose, but “by the book” 403 is the one that fits.",
    },
  ],
  quiz: [
    {
      prompt:
        "Why does data have to be checked on the server even if the form on the site has already checked it?",
      options: [
        "The check in the browser can be bypassed: an attacker will send a request directly, going round your form",
        "Servers do not trust browsers because of their speed",
        "Browsers cannot check data",
        "It is a formal requirement with no reason",
      ],
      correct: 0,
      explanation:
        "The check in the browser is there for the person's convenience. It is no protection: a request can be put together with any program. The real check is done by the server.",
    },
    {
      prompt: "What does the code 400 Bad Request mean?",
      options: [
        "The request is put together wrongly: the data did not pass the check, for example",
        "The server has broken down",
        "You have to sign in",
        "The resource has moved",
      ],
      correct: 0,
      explanation:
        "It is a client error: repeating the same request is pointless, and the data has to be corrected. It is useful to add to the response what exactly is wrong.",
    },
    {
      prompt:
        'What is dangerous in this code?\n```\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'")\n```',
      options: [
        "The email string is put straight into the query: that is an SQL injection",
        "The query is too long",
        "The column `email` does not exist",
        "There is nothing dangerous",
      ],
      correct: 0,
      explanation:
        "If the email turns out to be `x' OR '1'='1`, the condition becomes always true. Values have to be passed as **query parameters** (`WHERE email = ?`), so that the database never takes them for commands.",
    },
    {
      prompt: "What does middleware do in the chain of handling a request?",
      options: [
        "It does a shared job (the log, checking the sign-in, parsing the body) and passes control on by calling `next()`",
        "It stores the users' data",
        "It draws the interface",
        "It replaces the database",
      ],
      correct: 0,
      explanation:
        "Shared steps (logging, authorisation, timing) are moved into separate links, and each handler does not repeat them.",
    },
    {
      prompt: "What should the client be given on an unexpected internal error of the server?",
      options: [
        "The code 500 and a general message, with the details written to the server's log",
        "The full text of the error and the path to the file",
        "The password of the database, so that the client can sort it out",
        "Nothing: the server has to restart",
      ],
      correct: 0,
      explanation:
        "Internal details (the text of an error, the structure of tables, paths) tell an attacker how the system is built. For the client, keep it short; for the developer, in the log, make it detailed.",
    },
  ],
};
