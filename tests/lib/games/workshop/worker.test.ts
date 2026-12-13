// The workshop worker's wiring, in Node with a stand-in for the worker's global scope: it locks
// itself down before the learner's code runs, still posts its answer through the postMessage it
// kept, and answers one request only.

import { afterAll, describe, expect, it, vi } from "vitest";
import { workshopMissions } from "@/content/games/workshop";
import { type WorkshopMessage, answer } from "@/lib/games/workshop/protocol";

const posted: unknown[] = [];
const scope = Object.assign(new EventTarget(), {
  postMessage: (message: unknown) => {
    posted.push(message);
  },
  fetch: () => undefined,
});
vi.stubGlobal("self", scope);

afterAll(() => {
  vi.unstubAllGlobals();
});

const loopOrder = workshopMissions[4];

describe("the workshop worker", () => {
  it("answers a request after taking the network and messages away from the learner's code", async () => {
    await import("@/lib/games/workshop/workshop.worker");
    const request: WorkshopMessage = {
      kind: "order",
      mission: loopOrder,
      draft: loopOrder.solution,
    };
    scope.dispatchEvent(new MessageEvent("message", { data: request }));

    expect(posted).toEqual([answer(request)]);
    expect(Reflect.get(scope, "fetch")).toBeUndefined();
    expect(Reflect.get(scope, "postMessage")).toBeUndefined();

    // A worker checks once, then is thrown away.
    scope.dispatchEvent(new MessageEvent("message", { data: request }));
    expect(posted).toHaveLength(1);
  });
});
