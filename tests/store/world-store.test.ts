import { beforeEach, describe, expect, it } from "vitest";
import { worldsIn } from "@/content/worlds";
import { initialScene } from "@/lib/world/scene-state";
import { useWorldStore } from "@/store/world-store";

const [skeleton, styles] = worldsIn("ru")[0].levels;
const world = () => useWorldStore.getState();

describe("the world store", () => {
  beforeEach(() => {
    world().startLevel(skeleton);
  });

  it("starts a level at its first beat, with an untouched scene", () => {
    expect(world()).toMatchObject({
      levelId: skeleton.id,
      step: 0,
      scene: initialScene(skeleton.scene),
      hintsOpen: {},
      solved: {},
    });
  });

  it("runs the beats, then the challenges, and stops at the last challenge", () => {
    const steps = skeleton.mentor.length + skeleton.challenges.length;
    for (let index = 1; index < steps + 3; index++) world().nextStep();

    expect(world().step).toBe(steps - 1);
  });

  it("skips to the first challenge", () => {
    world().skipToChallenges();

    expect(world().step).toBe(skeleton.mentor.length);
  });

  it("changes the scene by parts", () => {
    world().showScene({ sign: "Привет" });
    world().showScene({ stones: [1, 2] });

    expect(world().scene).toMatchObject({ sign: "Привет", stones: [1, 2], crossed: false });
  });

  it("gives each challenge a fresh scene", () => {
    world().showScene({ sign: "Привет", planks: ["solid", "solid"] });
    world().skipToChallenges();

    expect(world().scene).toEqual(initialScene(skeleton.scene));

    world().showScene({ sign: "Привет" });
    world().nextStep();
    expect(world().scene).toEqual(initialScene(skeleton.scene));
  });

  it("opens hints in order and never past the third", () => {
    const id = skeleton.challenges[0].id;

    expect([world().openHint(id), world().openHint(id), world().openHint(id)]).toEqual([1, 2, 3]);
    expect(world().openHint(id)).toBe(3);
    expect(world().hintsOpen).toEqual({ [id]: 3 });
  });

  it("remembers the solved challenges, and forgets them with a new level", () => {
    world().solve(skeleton.challenges[0].id);
    expect(world().solved).toEqual({ [skeleton.challenges[0].id]: true });

    world().openHint(skeleton.challenges[0].id);
    world().startLevel(styles);
    expect(world()).toMatchObject({ levelId: styles.id, step: 0, hintsOpen: {}, solved: {} });
    expect(world().scene).toEqual(initialScene(styles.scene));
  });
});
