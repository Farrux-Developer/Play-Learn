import type { Island } from "@/content/island-schema";

export const backendIsland: Island = {
  track: "backend",
  name: "Backend Island",
  boss: {
    name: "Lost Query Bug",
    phases: [
      {
        kind: "debug",
        id: "island-backend-boss-1",
        title: "A query with a mistake",
        prompt:
          "The database answers with an error. Find the line with the mistake and choose its fix.",
        code: ["SELECT name", "FROM users", "WHERE age > 18", "ORDER name;"],
        bug: 3,
        fixes: ["ORDER BY name;", "SORT BY name;", "ORDER name BY;"],
        fix: 0,
        explanation: "Sorting in SQL takes two words, ORDER BY, followed by the column to sort by.",
      },
      {
        kind: "scheme",
        id: "island-backend-boss-2",
        title: "The server cache",
        prompt: "Put the steps in order: how a server with a cache answers a request.",
        slots: [
          { label: "Step 1", part: "A request comes in" },
          { label: "Step 2", part: "Look for the answer in the cache" },
          { label: "Step 3", part: "Not cached: ask the database" },
          { label: "Step 4", part: "Put the answer in the cache" },
        ],
        extras: ["Empty the database"],
        explanation:
          "A cache keeps ready answers close to the server. When the answer is not there, the server gets it from the database and keeps it, to answer faster next time.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-backend-1-1",
        title: "The way of a request",
        prompt: "Put in order what happens to a request to an API.",
        slots: [
          { label: "Step 1", part: "The client sends a request" },
          { label: "Step 2", part: "The server finds the route" },
          { label: "Step 3", part: "The handler reads the database" },
          { label: "Step 4", part: "The server answers with JSON" },
        ],
        extras: ["The client edits the database itself"],
        explanation:
          "A client never touches the database directly: it asks the server, the server finds the handler by the address, and the handler reads the database and returns the answer.",
      },
      {
        kind: "order",
        id: "island-backend-1-2",
        title: "Cheap products",
        prompt: "Build the query: names and prices of products under 100, cheapest first.",
        lines: ["SELECT name, price", "FROM products", "WHERE price < 100", "ORDER BY price;"],
        explanation:
          "The parts of a SELECT query come in a strict order: which columns, from which table, which rows, and how to sort them.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-backend-2-1",
        title: "An empty user",
        prompt:
          "The route /users/7 always finds nothing. Find the line with the mistake and choose its fix.",
        code: [
          'app.get("/users/:id", (req, res) => {',
          "  const id = req.params.name;",
          "  res.json(findUser(id));",
          "});",
        ],
        bug: 1,
        fixes: [
          "  const id = req.params.id;",
          "  const id = req.body.id;",
          "  const id = res.params.id;",
        ],
        fix: 0,
        explanation:
          "The part of the address :id lands in req.params under the same name, id. This route has no name parameter, so that one is empty.",
      },
      {
        kind: "scheme",
        id: "island-backend-2-2",
        title: "Status codes",
        prompt: "Match each meaning with its HTTP status code.",
        slots: [
          { label: "All good", part: "200" },
          { label: "Created", part: "201" },
          { label: "Not found", part: "404" },
          { label: "Server error", part: "500" },
        ],
        extras: ["301"],
        explanation:
          "Codes starting with 2 mean success, with 4 a client error, with 5 a server error. 301 says that the page has moved.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-backend-3-1",
        title: "Orders with names",
        prompt: "Build the query: names of customers and the totals of their orders over 500.",
        lines: [
          "SELECT users.name, orders.total",
          "FROM users",
          "JOIN orders ON orders.user_id = users.id",
          "WHERE orders.total > 500;",
        ],
        explanation:
          "JOIN joins the tables after FROM: each order's row is attached to the row of the user with the same id. The WHERE filter comes after the join.",
      },
    ],
  ],
};
