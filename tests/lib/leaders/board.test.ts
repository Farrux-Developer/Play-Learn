import { describe, expect, it } from "vitest";
import { cleanName, rankOf, readClaim, resultOf } from "@/lib/leaders/board";
import { leaderStorage, memoryStorage, redisStorage } from "@/lib/leaders/storage";

const player = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";

describe("a nickname", () => {
  it("is trimmed, and keeps the letters of all three languages", () => {
    expect(cleanName("  Aziz   bek ")).toBe("Aziz bek");
    expect(cleanName("Шоҳруҳ")).toBe("Шоҳруҳ");
    expect(cleanName("Oʻtkir_7")).toBe("Oʻtkir_7");
  });

  it("is refused when it is too short, too long, markup, digits only or rude", () => {
    for (const bad of ["a", "x".repeat(17), "<b>hi</b>", "12345", "f.u.c.k you", "", null, 5]) {
      expect(cleanName(bad), String(bad)).toBeUndefined();
    }
  });
});

describe("a claim", () => {
  const claim = { player, name: "Aziz", done: 3, seconds: 400 };

  it("is read when it can be true", () => {
    expect(readClaim(claim, 16)).toEqual(claim);
  });

  it("is refused when it cannot", () => {
    expect(readClaim({ ...claim, done: 17 }, 16)).toBeUndefined();
    expect(readClaim({ ...claim, done: 0 }, 16)).toBeUndefined();
    expect(readClaim({ ...claim, seconds: 3 }, 16)).toBeUndefined();
    expect(readClaim({ ...claim, player: "me" }, 16)).toBeUndefined();
    expect(readClaim({ ...claim, done: "3" }, 16)).toBeUndefined();
    expect(readClaim(undefined, 16)).toBeUndefined();
  });
});

describe("the order", () => {
  it("puts more missions first, then less time", () => {
    expect(rankOf({ done: 4, seconds: 9000 })).toBeGreaterThan(rankOf({ done: 3, seconds: 60 }));
    expect(rankOf({ done: 3, seconds: 60 })).toBeGreaterThan(rankOf({ done: 3, seconds: 61 }));
  });

  it("is read back from its one number", () => {
    expect(resultOf(rankOf({ done: 16, seconds: 1234 }))).toEqual({ done: 16, seconds: 1234 });
  });
});

describe("the memory", () => {
  it("keeps a player's best result under the latest name, and forgets them when asked", async () => {
    const storage = memoryStorage();
    await storage.put("web", { player, name: "Aziz", done: 5, seconds: 100 });
    await storage.put("web", { player, name: "Aziza", done: 2, seconds: 50 });
    await storage.put("web", { player: other, name: "Lola", done: 6, seconds: 900 });
    expect(await storage.top("web")).toEqual([
      { name: "Lola", done: 6, seconds: 900 },
      { name: "Aziza", done: 5, seconds: 100 },
    ]);
    expect(await storage.top("ai")).toEqual([]);
    await storage.drop("web", other);
    expect(await storage.top("web")).toHaveLength(1);
  });

  it("counts a visitor's writes by the minute", async () => {
    let time = 0;
    const storage = memoryStorage(() => time);
    expect(await storage.count("a")).toBe(1);
    expect(await storage.count("a")).toBe(2);
    time = 61_000;
    expect(await storage.count("a")).toBe(1);
  });
});

describe("the Redis storage", () => {
  const answering =
    (...answers: unknown[][]) =>
    (sent: unknown[]): typeof fetch =>
    (url, init) => {
      const body = init?.body;
      sent.push([url, typeof body === "string" ? JSON.parse(body) : undefined]);

      return Promise.resolve(Response.json((answers.shift() ?? []).map((result) => ({ result }))));
    };

  it("reads the first ten with their names", async () => {
    const sent: unknown[] = [];
    const rank = rankOf({ done: 2, seconds: 90 });
    const send = answering([[player, String(rank)]], [["Aziz"]])(sent);
    const storage = redisStorage("https://kv.test/", "secret", send);
    expect(await storage.top("web")).toEqual([{ name: "Aziz", done: 2, seconds: 90 }]);
    expect(sent[0]).toEqual([
      "https://kv.test/pipeline",
      [["ZRANGE", "play-learn:leaders:web", 0, 9, "REV", "WITHSCORES"]],
    ]);
  });

  it("fails loudly when the database does", async () => {
    const storage = redisStorage("https://kv.test", "x", () =>
      Promise.resolve(new Response(null, { status: 500 })),
    );
    await expect(storage.top("web")).rejects.toThrow("500");
  });

  it("is nothing on a production site without the variables", () => {
    expect(leaderStorage({ NODE_ENV: "production" })).toBeUndefined();
    expect(leaderStorage({ NODE_ENV: "development" })).toBeDefined();
  });
});
