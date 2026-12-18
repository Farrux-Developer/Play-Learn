import { expect, it } from "vitest";
import { creatures, nearest, homeOf, fits } from "@/lib/games/studio";

it("predicts from player labels and never from the answer key", () => {
  const probe = creatures[2];
  expect(nearest([], probe, "both")).toBeUndefined();
  const example = { ...probe, nest: "sun" as const };
  expect(homeOf(probe)).toBe("moon");
  expect(nearest([example], probe, "ears")).toBe(example);
});
it("colour is misleading, but a counterexample changes the next decision", () => {
  const examples = creatures.slice(0, 2).map((c) => ({ ...c, nest: homeOf(c) }));
  const probe = creatures[2];
  expect(nearest(examples, probe, "both")?.nest).toBe("sun");
  expect(nearest(examples, probe, "ears")?.nest).toBe("moon");
  expect(nearest(examples, creatures[4], "both")?.nest).toBe("sun");
  examples.push({ ...probe, nest: "moon" });
  expect(nearest(examples, creatures[4], "both")?.nest).toBe("moon");
});
it("keeps colour and corner style creative while checking the structure and event", () => {
  for (const choice of [0, 1, 2]) {
    expect(fits(0, choice)).toBe(choice === 1);
    expect(fits(1, choice)).toBe(choice === 0);
    expect(fits(2, choice)).toBe(true);
    expect(fits(3, choice)).toBe(choice === 2);
    expect(fits(4, choice)).toBe(true);
    expect(fits(5, choice)).toBe(choice === 1);
  }
  expect(fits(6, 0)).toBe(false);
});
