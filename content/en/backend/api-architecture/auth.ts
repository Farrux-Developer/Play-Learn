import type { Lesson } from "@/content/schema";

const fnv = `function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const symbol of text) {
    hash ^= symbol.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}
`;

const passwordCode = `function hashPassword(password, salt) {
  return fnv1a(salt + ":" + password);
}

function verifyPassword(password, salt, hash) {
  return hashPassword(password, salt) === hash;
}
`;

const tokenHelpers = `const encode = (value) => btoa(JSON.stringify(value));
const decode = (text) => JSON.parse(atob(text));
`;

export const auth: Lesson = {
  id: "backend-auth",
  slug: "auth",
  title: "Authentication and authorisation",
  summary:
    "How a server learns who you are, how it keeps passwords, and what you are allowed to do.",
  minutes: 60,
  tasks: [
    {
      id: "backend-auth-1",
      type: "code",
      language: "javascript",
      title: "A hash function",
      prompt: `A **hash function** turns any text into a short “fingerprint” string: the same text always gives the same fingerprint,
and the text cannot be restored from the fingerprint. Write a learning function \`fnv1a(text)\` (the FNV-1a algorithm, 32 bits):
1. \`hash = 0x811c9dc5\` (the starting number);
2. for every character of the text: \`hash ^= the character's code\`, then \`hash = Math.imul(hash, 0x01000193)\`;
3. return \`(hash >>> 0).toString(16).padStart(8, "0")\`, eight hexadecimal digits.

**This is a learning example, not protection!** Real systems use special slow algorithms (bcrypt, scrypt, Argon2).`,
      hints: [
        "`symbol.codePointAt(0)` gives the code of a character. Go through the characters with the loop `for (const symbol of text)`.",
        "`^=` is a bitwise “exclusive OR” with assignment, and `Math.imul` multiplies 32-bit whole numbers.",
        "`>>> 0` turns the result into a positive 32-bit number, and `.toString(16)` writes it in base 16.",
      ],
      starter: "function fnv1a(text) {\n  // Return a string of eight hexadecimal digits\n}\n",
      solution: fnv,
      tests: [
        {
          name: "The hash of an empty string is the starting value",
          code: 'expect(fnv1a("")).toBe("811c9dc5");',
        },
        { name: "The hash of the letter “a”", code: 'expect(fnv1a("a")).toBe("e40c292c");' },
        {
          name: "The hash of the word “foobar”",
          code: 'expect(fnv1a("foobar")).toBe("bf9cf968");',
        },
        {
          name: "Any change to the text changes the fingerprint",
          code: 'expect(fnv1a("password1")).not.toBe(fnv1a("password2")); expect(fnv1a("password1")).toBe(fnv1a("password1"));',
        },
      ],
    },
    {
      id: "backend-auth-2",
      type: "code",
      language: "javascript",
      title: "A password with salt",
      prompt: `Passwords are kept not as they are but as a hash. But if two people have the same password, the hashes will be the same, and an attacker
will work out the hashes of popular passwords beforehand. So a random string is added to the password, the **salt**, a different one for every user.
The function \`fnv1a\` is already there. Write:
- \`hashPassword(password, salt)\`: the hash of the string \`salt + ":" + password\`;
- \`verifyPassword(password, salt, hash)\`: \`true\` if the hash of the entered password with this salt is the same as the saved one.`,
      hints: [
        '`hashPassword` is a single line: `return fnv1a(salt + ":" + password);`.',
        "`verifyPassword` works out the hash of the entered password and compares it with the saved one using `===`.",
      ],
      starter: `${fnv}
function hashPassword(password, salt) {
  // Return the hash
}

function verifyPassword(password, salt, hash) {
  // Return true or false
}
`,
      solution: `${fnv}
${passwordCode}`,
      tests: [
        {
          name: "The same password with the same salt gives the same hash",
          code: 'expect(hashPassword("secret", "s1")).toBe(hashPassword("secret", "s1"));',
        },
        {
          name: "A different salt gives a different hash for the same password",
          code: 'expect(hashPassword("secret", "s1")).not.toBe(hashPassword("secret", "s2"));',
        },
        {
          name: "The hash does not contain the password",
          code: 'expect(hashPassword("secret", "s1")).not.toContain("secret");',
        },
        {
          name: "The right password is accepted, and a wrong one is rejected",
          code: 'const hash = hashPassword("OnlyMe0", "ab12"); expect(verifyPassword("OnlyMe0", "ab12", hash)).toBe(true); expect(verifyPassword("onlyme0", "ab12", hash)).toBe(false);',
        },
      ],
    },
    {
      id: "backend-auth-3",
      type: "code",
      language: "javascript",
      title: "A signed token",
      prompt: `After sign-in the server issues a **token**; by showing it, the client proves who it is. A token has two parts joined by a dot:
“data.signature”. The data is the \`payload\` turned into text by the function \`encode\`. The signature is \`fnv1a(data + secret)\`: only the server
can know the secret, so the signature cannot be forged. The functions \`fnv1a\`, \`encode\` and \`decode\` are already there. Write:
- \`createToken(payload, secret)\`: return the string “data.signature”;
- \`verifyToken(token, secret, now)\`: return the \`payload\` if the token is genuine, and \`null\` in all other cases: the signature did not match,
the token is damaged (parsing may throw an error), or it has **expired**: the \`payload\` has a field \`exp\` (seconds) and \`exp <= now\`.`,
      hints: [
        'For parsing use `token.split(".")`: there should be exactly two parts.',
        "Work the signature out again from the data you received with your secret, and compare it with the one sent.",
        "`decode` may throw an error on rubbish: wrap it in `try … catch` and return `null`.",
        "The expiry: `if (payload.exp !== undefined && payload.exp <= now) return null;`.",
      ],
      starter: `${fnv}
${tokenHelpers}
function createToken(payload, secret) {
  // Return "data.signature"
}

function verifyToken(token, secret, now) {
  // Return the payload or null
}
`,
      solution: `${fnv}
${tokenHelpers}
function createToken(payload, secret) {
  const data = encode(payload);

  return data + "." + fnv1a(data + secret);
}

function verifyToken(token, secret, now) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, signature] = parts;
  if (fnv1a(data + secret) !== signature) return null;

  let payload;
  try {
    payload = decode(data);
  } catch {
    return null;
  }
  if (payload.exp !== undefined && payload.exp <= now) return null;

  return payload;
}
`,
      tests: [
        {
          name: "A genuine token returns the data",
          code: 'const token = createToken({ userId: 7, role: "member" }, "secret"); expect(verifyToken(token, "secret", 1000)).toEqual({ userId: 7, role: "member" });',
        },
        {
          name: "Forged data is rejected",
          code: 'const token = createToken({ userId: 7, role: "member" }, "secret"); const signature = token.split(".")[1]; const forged = encode({ userId: 7, role: "admin" }) + "." + signature; expect(verifyToken(forged, "secret", 1000)).toBeNull();',
        },
        {
          name: "Someone else's secret does not fit",
          code: 'const token = createToken({ userId: 7 }, "secret"); expect(verifyToken(token, "other", 1000)).toBeNull();',
        },
        {
          name: "An expired token is rejected, and a valid one is accepted",
          code: 'const token = createToken({ userId: 7, exp: 2000 }, "k"); expect(verifyToken(token, "k", 1999)).toEqual({ userId: 7, exp: 2000 }); expect(verifyToken(token, "k", 2000)).toBeNull(); expect(verifyToken(token, "k", 5000)).toBeNull();',
        },
        {
          name: "Rubbish in place of a token does not cause an error",
          code: 'expect(verifyToken("rubbish", "k", 1)).toBeNull(); expect(verifyToken("a.b.c", "k", 1)).toBeNull(); expect(verifyToken("%%%." + fnv1a("%%%k"), "k", 1)).toBeNull();',
        },
      ],
    },
    {
      id: "backend-auth-4",
      type: "code",
      language: "javascript",
      title: "Access rights",
      prompt: `**Authorisation** decides what a person who is already known is **allowed** to do. Write \`canAccess(user, action, post)\`:
\`user\` is \`null\` (a guest) or \`{ id, role }\`; \`action\` is \`"read"\`, \`"edit"\` or \`"delete"\`; \`post\` is \`{ authorId, published }\`.
The rules:
- a **guest** can only read **published** posts;
- an **admin** can do everything;
- an **editor** can read and edit any posts, but delete only their own;
- a **member** can read published posts and any of their own, and edit and delete only their own.

Return \`true\` or \`false\`.`,
      hints: [
        "Deal with the guest first (`user === null`), then with `admin`.",
        "It is handy to have `const isOwner = post.authorId === user.id;` and `const canRead = post.published || isOwner;`.",
        'For the other roles, `if (user.role === "editor") { … }`, and at the end the rules for `member`.',
      ],
      starter: "function canAccess(user, action, post) {\n  // Return true or false\n}\n",
      solution: `function canAccess(user, action, post) {
  if (user === null) return action === "read" && post.published;
  if (user.role === "admin") return true;

  const isOwner = post.authorId === user.id;
  if (user.role === "editor") {
    return action === "read" || action === "edit" || isOwner;
  }

  // member
  if (action === "read") return post.published || isOwner;

  return isOwner;
}
`,
      tests: [
        {
          name: "A guest reads only what is published",
          code: 'expect(canAccess(null, "read", { authorId: 1, published: true })).toBe(true); expect(canAccess(null, "read", { authorId: 1, published: false })).toBe(false); expect(canAccess(null, "edit", { authorId: 1, published: true })).toBe(false);',
        },
        {
          name: "A member manages only their own posts",
          code: 'const me = { id: 2, role: "member" }; const mine = { authorId: 2, published: false }; const other = { authorId: 3, published: true }; expect(canAccess(me, "edit", mine)).toBe(true); expect(canAccess(me, "delete", mine)).toBe(true); expect(canAccess(me, "edit", other)).toBe(false); expect(canAccess(me, "delete", other)).toBe(false);',
        },
        {
          name: "A member reads other people's posts only when published, and any of their own",
          code: 'const me = { id: 2, role: "member" }; expect(canAccess(me, "read", { authorId: 3, published: true })).toBe(true); expect(canAccess(me, "read", { authorId: 3, published: false })).toBe(false); expect(canAccess(me, "read", { authorId: 2, published: false })).toBe(true);',
        },
        {
          name: "An editor edits everything but deletes only their own",
          code: 'const editor = { id: 5, role: "editor" }; const other = { authorId: 3, published: false }; expect(canAccess(editor, "read", other)).toBe(true); expect(canAccess(editor, "edit", other)).toBe(true); expect(canAccess(editor, "delete", other)).toBe(false); expect(canAccess(editor, "delete", { authorId: 5, published: true })).toBe(true);',
        },
        {
          name: "An administrator may do everything",
          code: 'const admin = { id: 1, role: "admin" }; const post = { authorId: 9, published: false }; for (const action of ["read", "edit", "delete"]) { expect(canAccess(admin, action, post), action).toBe(true); }',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does authentication differ from authorisation?",
      options: [
        "Authentication finds out who you are, and authorisation what you are allowed to do",
        "They are the same thing",
        "Authentication checks rights, and authorisation checks identity",
        "Authentication is for people, and authorisation is for programs",
      ],
      correct: 0,
      explanation:
        "A passport at the door is authentication (“you are who you say you are”), and a pass to a particular office is authorisation (“you may come in here”).",
    },
    {
      prompt: "How must users' passwords not be kept?",
      options: [
        "In the open, in the database",
        "As a hash with salt",
        "Not kept at all, with sign-in entrusted to a proven service",
        "As the result of a slow algorithm such as Argon2",
      ],
      correct: 0,
      explanation:
        "If the database is stolen (and that happens), passwords kept in the open go to the attacker, and many people use them on other sites too. Only a hash with salt is kept.",
    },
    {
      prompt: "What is “salt” for in hashing a password?",
      options: [
        "So that equal passwords give different hashes and tables worked out beforehand cannot be used",
        "To make the password shorter",
        "So that a hash can be turned back into the password",
        "So that passwords do not have to be checked",
      ],
      correct: 0,
      explanation:
        "Every user has a random salt of their own: two people with the password “qwerty” get different hashes, and mass guessing from ready tables stops working.",
    },
    {
      prompt: "What does the signature of a token protect (as in a JWT)?",
      options: [
        "The data from being changed unnoticed, but not from being read: the contents are usually open",
        "The data from being read: the token is encrypted",
        "The server from overload",
        "The password from theft",
      ],
      correct: 0,
      explanation:
        "The signature shows that the server issued the token and that it has not been changed. But the data inside is encoded, not encrypted, so secrets (passwords) must not be put into a token.",
    },
    {
      prompt:
        "A user has signed in but is trying to open the administrator's page. Which response is right?",
      options: [
        "403 Forbidden: the user is known but has no rights",
        "401 Unauthorized: the user has not signed in",
        "200 OK and an empty page",
        "500 Internal Server Error",
      ],
      correct: 0,
      explanation:
        "401 means “you have not introduced yourself”, and 403 means “you are known, but you may not do this”.",
    },
  ],
};
