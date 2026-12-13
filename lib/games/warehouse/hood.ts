// "Code under the hood": the floor the learner built, as the server it stands for would be written
// with Node.js and Express. Code only, the same in every language.

import { type Floor, type FloorNode, nodeOf, onward } from "@/lib/games/warehouse/layout";

const identifier = (name: string) =>
  name.replace(/[^A-Za-z0-9]+(.)?/g, (_, next: string | undefined) => (next ?? "").toUpperCase());

const namesOf = (nodes: readonly (FloorNode | undefined)[]) =>
  nodes.flatMap((node) => (node ? [identifier(node.name)] : [])).join(", ");

function linesOf(floor: Floor, node: FloorNode): string[] {
  const ahead = onward(floor, node.id).map((id) => nodeOf(floor, id));
  const name = identifier(node.name);
  const { functions = [], routes = [], capacity, body } = node.settings;
  switch (node.kind) {
    case "gate":
      if (functions.includes("route")) {
        return [
          `const desks = { ${namesOf(ahead)} };`,
          "app.use((request) => desks[route(request)]);",
        ];
      }

      return routes.map(
        ({ method, path, to }) => `app.${method.toLowerCase()}("${path}", ${identifier(to)});`,
      );
    case "guard":
      return functions.includes("allow")
        ? ["const counts = new Map();", "app.use((request) => allow(request, counts) || 429);"]
        : ["app.use((request) => authorize(request));"];
    case "desk":
      if (functions.includes("send")) {
        return [`const ${name} = (request) => send(request.body, supplier);`];
      }
      if (functions.includes("respond")) {
        return [`const ${name} = (request) => respond(request, db);`];
      }

      return [`const ${name} = () => ({ status: 200, body: ${JSON.stringify(body ?? "")} });`];
    case "cache":
      return [
        "const cache = new Map();",
        `const ${name} = (request) => handle(request, cache, db);`,
      ];
    case "queue":
      return [
        `const queue = new Queue({ capacity: ${String(capacity ?? 0)} });`,
        "app.use((request) => queue.push(request) || 503);",
        `for (const worker of [${namesOf(ahead)}]) worker.take(queue);`,
      ];
    case "balancer":
      return [
        `const servers = [${namesOf(ahead)}];`,
        `const ${name} = (request) => servers[pick(servers, request)].send(request);`,
      ];
    case "rack":
      return ["const db = await connect(process.env.DATABASE_URL);"];
    case "worker":
    case "replica":
      return [`const ${name} = startServer({ port: ${String(4000 + node.col * 10 + node.row)} });`];
    case "dock":
      return [];
  }
}

// What must be declared before what uses it.
const ORDER = ["rack", "worker", "replica", "desk", "cache", "balancer", "guard", "gate", "queue"];

export function hoodOfFloor(floor: Floor): string {
  const nodes = floor.nodes
    .filter((node) => node.kind !== "dock")
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));

  return [
    'import express from "express";',
    "",
    "const app = express();",
    ...nodes.flatMap((node) => linesOf(floor, node)),
    "app.use(() => 404);",
    "app.listen(3000);",
  ].join("\n");
}

const quoted = (sql: string) =>
  `\`\n${sql
    .trim()
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n")}\n  \``;

// The learner's SQL as a server would send it to its database.
export const hoodOfQuery = (sql: string): string =>
  [
    'import express from "express";',
    'import { Pool } from "pg";',
    "",
    "const app = express();",
    "const db = new Pool({ connectionString: process.env.DATABASE_URL });",
    "",
    'app.get("/orders", async (request, response) => {',
    `  const { rows } = await db.query(${quoted(sql)});`,
    "  response.json(rows);",
    "});",
  ].join("\n");

// The same for an order that two robots may send at once: each request runs it on its own.
export const hoodOfOrders = (sql: string): string =>
  [
    'app.post("/orders", async (request, response) => {',
    "  const client = await db.connect();",
    "  try {",
    `    await client.query(${quoted(sql)});`,
    "    response.sendStatus(201);",
    "  } catch {",
    '    await client.query("ROLLBACK");',
    "    response.sendStatus(409);",
    "  } finally {",
    "    client.release();",
    "  }",
    "});",
  ].join("\n");
