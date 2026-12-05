import type { Lesson } from "@/content/schema";

const statusCode = `const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

const families = {
  1: "Informational",
  2: "Success",
  3: "Redirection",
  4: "Client Error",
  5: "Server Error",
};

function describeStatus(code) {
  const text = reasons[code] ?? families[Math.floor(code / 100)] ?? "Unknown";

  return \`\${code} \${text}\`;
}
`;

export const http: Lesson = {
  id: "backend-http",
  slug: "http",
  title: "HTTP: how a client and a server talk",
  summary: "What a request and a response are made of, and what methods and status codes mean.",
  minutes: 50,
  tasks: [
    {
      id: "backend-http-1",
      type: "code",
      language: "javascript",
      title: "Parsing the request line",
      prompt: `The first line of any HTTP request looks like this: \`GET /users/42?active=true&page=2 HTTP/1.1\`. It holds the method, the address
(with the parameters after “?”) and the version of the protocol. Write \`parseRequestLine(line)\`, which returns an object
\`{ method, path, query, version }\`: \`path\` is the address without the parameters, \`query\` is an object of the parameters (the values are strings),
and \`version\` is, for example, \`"HTTP/1.1"\`. With no parameters \`query\` is an empty object.`,
      hints: [
        'Split the line at the spaces: `const [method, target, version] = line.split(" ");`.',
        '`new URL(target, "http://localhost")` can take an address with parameters apart: it has `pathname` and `searchParams`.',
        "`Object.fromEntries(url.searchParams)` turns the parameters into an object.",
      ],
      starter:
        "function parseRequestLine(line) {\n  // Return { method, path, query, version }\n}\n",
      solution: `function parseRequestLine(line) {
  const [method, target, version] = line.split(" ");
  const url = new URL(target, "http://localhost");

  return { method, path: url.pathname, query: Object.fromEntries(url.searchParams), version };
}
`,
      tests: [
        {
          name: "A request with parameters",
          code: 'expect(parseRequestLine("GET /users/42?active=true&page=2 HTTP/1.1")).toEqual({ method: "GET", path: "/users/42", query: { active: "true", page: "2" }, version: "HTTP/1.1" });',
        },
        {
          name: "A request without parameters",
          code: 'expect(parseRequestLine("POST /users HTTP/1.1")).toEqual({ method: "POST", path: "/users", query: {}, version: "HTTP/1.1" });',
        },
        {
          name: "Letters with accents in the parameters are decoded",
          code: 'expect(parseRequestLine("GET /search?q=caf%C3%A9 HTTP/1.1").query).toEqual({ q: "café" });',
        },
      ],
    },
    {
      id: "backend-http-2",
      type: "code",
      language: "javascript",
      title: "Reading a status code",
      prompt: `Every response of a server begins with a three-digit **status code**. The first digit gives the family: 1xx is informational,
2xx is success, 3xx is redirection, 4xx is a client error, 5xx is a server error. Write \`describeStatus(code)\`, which
returns a string like “404 Not Found”:
- for the known codes in the table \`reasons\` (it is already there), their official name;
- for the rest, the name of the family from the table \`families\` (for example, \`"418 Client Error"\`);
- and if there is no family either, the word \`Unknown\`.`,
      hints: [
        "The name by code: `reasons[code]`. If there is none, `undefined` comes back, and the operator `??` steps in.",
        "The family: `families[Math.floor(code / 100)]`; for 418, for example, that is `families[4]`.",
      ],
      starter: `const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

const families = {
  1: "Informational",
  2: "Success",
  3: "Redirection",
  4: "Client Error",
  5: "Server Error",
};

function describeStatus(code) {
  // Return a string like "404 Not Found"
}
`,
      solution: statusCode,
      tests: [
        {
          name: "Known codes",
          code: 'expect(describeStatus(200)).toBe("200 OK"); expect(describeStatus(404)).toBe("404 Not Found"); expect(describeStatus(500)).toBe("500 Internal Server Error");',
        },
        {
          name: "An unknown code gets the name of its family",
          code: 'expect(describeStatus(418)).toBe("418 Client Error"); expect(describeStatus(302)).toBe("302 Redirection"); expect(describeStatus(599)).toBe("599 Server Error");',
        },
        {
          name: "A completely unknown code",
          code: 'expect(describeStatus(999)).toBe("999 Unknown");',
        },
      ],
    },
    {
      id: "backend-http-3",
      type: "code",
      language: "javascript",
      title: "Building an HTTP response",
      prompt: `The function \`describeStatus\` is already written. Write \`buildResponse(status, body)\`: it puts together the text of an HTTP response.
The lines are separated by the characters “\\r\\n”:
1. \`HTTP/1.1 \` and the result of \`describeStatus(status)\`;
2. if there is a body: \`Content-Type: application/json; charset=utf-8\`;
3. \`Content-Length: N\`, the length of the body **in bytes** (a letter such as é takes two bytes; the number of bytes is given by
\`new TextEncoder().encode(text).length\`);
4. an empty line;
5. the body, \`JSON.stringify(body)\`.

If \`body\` was not passed (\`undefined\`), there is no \`Content-Type\` header, \`Content-Length\` is 0, and the body is empty.`,
      hints: [
        'Gather the lines in an array and join them: `lines.join("\\r\\n")`.',
        'The body: `const text = body === undefined ? "" : JSON.stringify(body);`.',
        'The empty line between the headers and the body is simply an empty element of the array, `""`.',
      ],
      starter: `${statusCode.split("\nfunction buildResponse")[0]}
function buildResponse(status, body) {
  // Return the text of the response
}
`,
      solution: `${statusCode}
function buildResponse(status, body) {
  const text = body === undefined ? "" : JSON.stringify(body);
  const lines = [\`HTTP/1.1 \${describeStatus(status)}\`];
  if (body !== undefined) lines.push("Content-Type: application/json; charset=utf-8");
  lines.push(\`Content-Length: \${new TextEncoder().encode(text).length}\`, "", text);

  return lines.join("\\r\\n");
}
`,
      tests: [
        {
          name: "A response with a JSON body",
          code: 'expect(buildResponse(200, { ok: true })).toBe("HTTP/1.1 200 OK\\r\\nContent-Type: application/json; charset=utf-8\\r\\nContent-Length: 11\\r\\n\\r\\n{\\"ok\\":true}");',
        },
        {
          name: "The length is counted in bytes, not in letters",
          code: 'expect(buildResponse(201, { a: "é" })).toContain("Content-Length: 10\\r\\n");',
        },
        {
          name: "A response without a body",
          code: 'expect(buildResponse(204)).toBe("HTTP/1.1 204 No Content\\r\\nContent-Length: 0\\r\\n\\r\\n");',
        },
      ],
    },
    {
      id: "backend-http-4",
      type: "choice",
      title: "Safe repeats",
      prompt:
        "A method is called **idempotent** if repeating it (after a dropped connection, for example) gives the same result as running it once. Choose all the idempotent methods.",
      options: [
        "GET: read",
        "POST: create a new record",
        "PUT: replace a record as a whole",
        "DELETE: delete a record",
      ],
      correct: [0, 2, 3],
      explanation:
        "A record can be read or replaced as many times as you like, and the result is the same. Deleting what is already deleted brings nothing new either. But a repeated POST creates a second record: that is why a payment, for example, is protected with separate idempotency keys.",
    },
  ],
  quiz: [
    {
      prompt: "What is an HTTP request made of?",
      options: [
        "A method and an address, headers and (optionally) a body",
        "Only an address",
        "A picture and a text",
        "A login and a password",
      ],
      correct: 0,
      explanation:
        "The method says what to do, the address says with what, the headers carry service information (the type of the data, authorisation), and the body carries data, a form or JSON for example.",
    },
    {
      prompt: "Which method fits creating a new record by its meaning?",
      options: ["GET", "POST", "DELETE", "HEAD"],
      correct: 1,
      explanation:
        "`POST` sends the data from which the server creates a new resource. `GET` only reads and must not change anything.",
    },
    {
      prompt: "What does the status code 404 mean?",
      options: [
        "The requested resource was not found",
        "The request succeeded",
        "An internal error happened on the server",
        "You have to sign in",
      ],
      correct: 0,
      explanation:
        "4xx are client errors: the client asked in the wrong place or in the wrong way. 404 is “there is nothing at this address”.",
    },
    {
      prompt: "How do the codes 401 and 403 differ?",
      options: [
        "401: the client has not introduced itself (has not signed in); 403: the client is known but has no rights",
        "They are the same thing",
        "401 is a server error, and 403 is a client error",
        "403: the client has not signed in; 401: there are no rights",
      ],
      correct: 0,
      explanation:
        "The name “Unauthorized” (401) is historical: in essence it means “not authenticated”. And “Forbidden” (403) is “you are known, but you may not”.",
    },
    {
      prompt: "How does HTTPS differ from HTTP?",
      options: [
        "The data between the client and the server is encrypted, and the server proves that it is genuine with a certificate",
        "HTTPS works faster",
        "HTTPS does not use headers",
        "HTTPS can be used only for pictures",
      ],
      correct: 0,
      explanation:
        "The letter S stands for secure. Without encryption passwords and data can be intercepted on the network, so modern sites work over HTTPS only.",
    },
  ],
};
