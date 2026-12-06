import type { Lesson } from "@/content/schema";

const matchRouteCode = `function matchRoute(pattern, path) {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = path.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith(":")) params[expected.slice(1)] = decodeURIComponent(actual);
    else if (expected !== actual) return null;
  }

  return params;
}
`;

const routerCode = `function createRouter() {
  const routes = [];

  return {
    add(method, pattern, handler) {
      routes.push({ method, pattern, handler });
    },
    handle(method, path, body) {
      let pathMatched = false;
      for (const route of routes) {
        const params = matchRoute(route.pattern, path);
        if (params === null) continue;
        pathMatched = true;
        if (route.method === method) return route.handler({ params, body });
      }

      return pathMatched
        ? { status: 405, body: { error: "Method Not Allowed" } }
        : { status: 404, body: { error: "Not Found" } };
    },
  };
}
`;

export const restRouting: Lesson = {
  id: "backend-rest-routing",
  slug: "rest-routing",
  title: "REST APIs and routing",
  summary:
    "How to design the addresses and methods of an API, and how a server chooses which code to run for a request.",
  minutes: 55,
  tasks: [
    {
      id: "backend-rest-routing-1",
      type: "code",
      language: "javascript",
      title: "Matching an address against a pattern",
      prompt: `Servers describe addresses with patterns: \`/users/:id/posts/:postId\`. The parts with a colon are **parameters**. Write
\`matchRoute(pattern, path)\`: if the address \`path\` fits the pattern, return an object of the parameters (the values are strings), and otherwise \`null\`.
For example, \`matchRoute("/users/:id", "/users/42")\` gives \`{ id: "42" }\`. The values of the parameters have to be decoded
with the function \`decodeURIComponent\`. The address and the pattern must have the same number of parts; ignore extra “/” at the edges.`,
      hints: [
        'Split both addresses into parts: `pattern.split("/").filter(Boolean)`.',
        "If the numbers of parts differ, it is `null` at once. Then compare pair by pair: a part of the pattern with `:` is a parameter, and otherwise the parts have to be the same.",
        "The name of a parameter is the part without the colon: `expected.slice(1)`.",
      ],
      starter:
        "function matchRoute(pattern, path) {\n  // Return an object of the parameters or null\n}\n",
      solution: matchRouteCode,
      tests: [
        {
          name: "One parameter",
          code: 'expect(matchRoute("/users/:id", "/users/42")).toEqual({ id: "42" });',
        },
        {
          name: "Several parameters",
          code: 'expect(matchRoute("/users/:id/posts/:postId", "/users/7/posts/15")).toEqual({ id: "7", postId: "15" });',
        },
        {
          name: "No match: a different part or a different length",
          code: 'expect(matchRoute("/users/:id", "/posts/42")).toBeNull(); expect(matchRoute("/users/:id", "/users/42/posts")).toBeNull(); expect(matchRoute("/users/:id", "/users")).toBeNull();',
        },
        {
          name: "The root, and addresses without parameters",
          code: 'expect(matchRoute("/", "/")).toEqual({}); expect(matchRoute("/health", "/health/")).toEqual({});',
        },
        {
          name: "A parameter with an accented letter is decoded",
          code: 'expect(matchRoute("/users/:name", "/users/Ren%C3%A9e")).toEqual({ name: "Renée" });',
        },
      ],
    },
    {
      id: "backend-rest-routing-2",
      type: "code",
      language: "javascript",
      title: "A router",
      prompt: `The function \`matchRoute\` is already there. Write \`createRouter()\`: it returns an object with two methods:
- \`add(method, pattern, handler)\`: register a route;
- \`handle(method, path, body)\`: find the route and call its \`handler({ params, body })\`; return what the handler returned.

If no address fits at all, return \`{ status: 404, body: { error: "Not Found" } }\`. If an address fits but
has no such method, return \`{ status: 405, body: { error: "Method Not Allowed" } }\`.`,
      hints: [
        "The routes can be kept in an array of objects `{ method, pattern, handler }`.",
        "Go through the routes: for each, call `matchRoute(route.pattern, path)`. Remember that the address matched (`pathMatched = true`) even if the method is different.",
        "If both the address and the method match, `return route.handler({ params, body })`.",
      ],
      starter: `${matchRouteCode}
function createRouter() {
  // Return { add, handle }
}
`,
      solution: `${matchRouteCode}
${routerCode}`,
      tests: [
        {
          name: "It calls the right handler with the parameters",
          code: 'const router = createRouter(); router.add("GET", "/hello/:name", ({ params }) => ({ status: 200, body: "Hello, " + params.name })); expect(router.handle("GET", "/hello/Anna")).toEqual({ status: 200, body: "Hello, Anna" });',
        },
        {
          name: "It passes the body of the request on",
          code: 'const router = createRouter(); router.add("POST", "/echo", ({ body }) => ({ status: 201, body })); expect(router.handle("POST", "/echo", { a: 1 })).toEqual({ status: 201, body: { a: 1 } });',
        },
        {
          name: "An unknown address gives 404",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200 })); expect(router.handle("GET", "/b")).toEqual({ status: 404, body: { error: "Not Found" } });',
        },
        {
          name: "The address is known and the method is wrong: 405",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200 })); expect(router.handle("DELETE", "/a")).toEqual({ status: 405, body: { error: "Method Not Allowed" } });',
        },
        {
          name: "One address, different methods",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200, body: "reading" })); router.add("POST", "/a", () => ({ status: 201, body: "creating" })); expect(router.handle("POST", "/a").body).toBe("creating"); expect(router.handle("GET", "/a").body).toBe("reading");',
        },
      ],
    },
    {
      id: "backend-rest-routing-3",
      type: "code",
      language: "javascript",
      title: "A REST API of users",
      prompt: `Put together a real mini API. \`createRouter\` and \`matchRoute\` are already written. Write \`createUsersApi()\`: it returns a function
\`(method, path, body) => response\` that keeps users in memory (with the identifiers 1, 2, 3, …) and supports:
- \`GET /users\` → \`200\`, and the body is an array of all the users \`{ id, name }\`;
- \`POST /users\` with the body \`{ name }\` → \`201\`, and the body is the created user; if \`name\` is not a string or is empty, \`400\` and \`{ error: "name is required" }\`;
- \`GET /users/:id\` → \`200\` and the user, and if there is none, \`404\` and \`{ error: "User not found" }\`;
- \`DELETE /users/:id\` → \`204\` with no body (\`body\` is not set), and if there is no such user, \`404\` and the same message.

Let the router deal with everything else (other addresses and methods).`,
      hints: [
        "Start with `const users = [];` and `let nextId = 1;`, then register four routes with `router.add(...)`.",
        "A parameter of the address arrives as a string: compare with `Number(params.id)`.",
        "Return a function that simply passes the request to the router: `(method, path, body) => router.handle(method, path, body)`.",
      ],
      starter: `${matchRouteCode}
${routerCode}
function createUsersApi() {
  // Return a function (method, path, body) => response
}
`,
      solution: `${matchRouteCode}
${routerCode}
function createUsersApi() {
  const router = createRouter();
  const users = [];
  let nextId = 1;

  router.add("GET", "/users", () => ({ status: 200, body: [...users] }));

  router.add("POST", "/users", ({ body }) => {
    const name = body?.name;
    if (typeof name !== "string" || name.trim() === "") {
      return { status: 400, body: { error: "name is required" } };
    }
    const user = { id: nextId++, name: name.trim() };
    users.push(user);

    return { status: 201, body: user };
  });

  router.add("GET", "/users/:id", ({ params }) => {
    const user = users.find((item) => item.id === Number(params.id));

    return user ? { status: 200, body: user } : { status: 404, body: { error: "User not found" } };
  });

  router.add("DELETE", "/users/:id", ({ params }) => {
    const index = users.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return { status: 404, body: { error: "User not found" } };
    users.splice(index, 1);

    return { status: 204 };
  });

  return (method, path, body) => router.handle(method, path, body);
}
`,
      tests: [
        {
          name: "Creating and reading users",
          code: 'const api = createUsersApi(); expect(api("GET", "/users")).toEqual({ status: 200, body: [] }); expect(api("POST", "/users", { name: "Anna" })).toEqual({ status: 201, body: { id: 1, name: "Anna" } }); expect(api("POST", "/users", { name: "Ben" }).body.id).toBe(2); expect(api("GET", "/users").body).toEqual([{ id: 1, name: "Anna" }, { id: 2, name: "Ben" }]);',
        },
        {
          name: "Reading one user, and the 404 error",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Anna" }); expect(api("GET", "/users/1")).toEqual({ status: 200, body: { id: 1, name: "Anna" } }); expect(api("GET", "/users/99")).toEqual({ status: 404, body: { error: "User not found" } });',
        },
        {
          name: "Checking the name on creation",
          code: 'const api = createUsersApi(); expect(api("POST", "/users", {})).toEqual({ status: 400, body: { error: "name is required" } }); expect(api("POST", "/users", { name: "   " }).status).toBe(400); expect(api("GET", "/users").body).toEqual([]);',
        },
        {
          name: "Deleting",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Anna" }); api("POST", "/users", { name: "Ben" }); const removed = api("DELETE", "/users/1"); expect(removed.status).toBe(204); expect(removed.body).toBeUndefined(); expect(api("GET", "/users").body).toEqual([{ id: 2, name: "Ben" }]); expect(api("DELETE", "/users/1").status).toBe(404);',
        },
        {
          name: "Identifiers are not reused after a deletion",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Anna" }); api("DELETE", "/users/1"); expect(api("POST", "/users", { name: "Ben" }).body.id).toBe(2);',
        },
        {
          name: "The router rejects methods that are not supported",
          code: 'const api = createUsersApi(); expect(api("PUT", "/users").status).toBe(405); expect(api("GET", "/groups").status).toBe(404);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What does the REST principle “resources are nouns” mean?",
      options: [
        "The address names an object (`/users/42`), and the action is expressed by the HTTP method",
        "A verb is written in the address: `/getUser`",
        "Addresses must contain only digits",
        "HTTP methods are not used",
      ],
      correct: 0,
      explanation:
        "Instead of `/getUser?id=42` and `/deleteUser?id=42`, in REST you write `GET /users/42` and `DELETE /users/42`: the object is in the address, and the action is in the method.",
    },
    {
      prompt: "Which request creates a new user in a REST API?",
      options: ["`POST /users`", "`GET /users/new`", "`PUT /users/create`", "`DELETE /users`"],
      correct: 0,
      explanation:
        "Creating is a `POST` to the collection (`/users`). The server assigns the identifier itself and returns `201 Created` with the new record.",
    },
    {
      prompt:
        "Which response code fits after a resource is deleted successfully, if no response body is needed?",
      options: ["204 No Content", "201 Created", "404 Not Found", "301 Moved Permanently"],
      correct: 0,
      explanation:
        "“It worked, but there is nothing to return” is 204. And 404 is needed if there was nothing to delete.",
    },
    {
      prompt: "What does the code 405 Method Not Allowed mean?",
      options: [
        "There is such an address, but it may not be called with this method",
        "The address does not exist",
        "The server has gone down",
        "You have to sign in",
      ],
      correct: 0,
      explanation:
        "If `GET` and `DELETE` are allowed at the address `/users/1`, then `POST` gets 405. The difference from 404: the address is known.",
    },
    {
      prompt:
        "What is the best way to pass filters and a page number to an API, for example “only the active ones, page 2”?",
      options: [
        "In the query parameters: `GET /users?active=true&page=2`",
        "In the body of a `GET` request",
        "In the name of the method",
        "In a separate header for every filter",
      ],
      correct: 0,
      explanation:
        "The query parameters are the standard place for filters, sorting and paging: the address stays clear, and the link can be saved.",
    },
  ],
};
