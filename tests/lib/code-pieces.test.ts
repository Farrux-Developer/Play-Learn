// The pieces of code a game hands out (lib/code-pieces.ts): what is cut from a solution, where a
// piece goes, and that every mission that has pieces can be put together from them alone.
import { describe, expect, it } from "vitest";
import { cityMissions } from "@/content/games/city";
import { forestMissions } from "@/content/games/forest";
import { warehouseMissions } from "@/content/games/warehouse";
import { workshopMissions } from "@/content/games/workshop";
import {
  type CodeTask,
  isSurplus,
  lineAt,
  openingLine,
  piecesLeft,
  piecesOf,
  placePiece,
  removeLine,
} from "@/lib/code-pieces";
import { isFloorMission, taskOf } from "@/lib/games/warehouse/shift";

const css: CodeTask = {
  starter: ".street {\n}\n",
  solution: ".street {\n  display: flex;\n  gap: 12px;\n}\n",
};
const swap: CodeTask = {
  starter: "function f() {\n  return 1;\n}\n",
  solution: "function f() {\n  return 2;\n}\n",
};

describe("the pieces", () => {
  it("are the lines the starter lacks, never in the right order", () => {
    expect(piecesOf(css).map(({ text }) => text)).toEqual(["gap: 12px;", "display: flex;"]);
  });

  it("count a line that is needed more than once", () => {
    const pieces = piecesOf({ starter: "<main>\n</main>", solution: "<main>\n<p>\n<p>\n</main>" });
    expect(pieces).toEqual([{ text: "<p>", count: 2, given: 0 }]);
    expect(piecesLeft(pieces, "<main>\n</main>")).toEqual([2]);
    expect(piecesLeft(pieces, "<main>\n  <p>\n</main>")).toEqual([1]);
    expect(piecesLeft(pieces, "<p>\n<p>\n<p>")).toEqual([0]);
  });

  it("go under the marked line, one step in after an opening one, with the cursor at their end", () => {
    const placed = placePiece(css, css.starter, 0, "display: flex;");
    expect(placed.value).toBe(".street {\n  display: flex;\n}\n");
    expect(lineAt(placed.value, placed.start)).toBe(1);
    expect(placePiece(css, placed.value, 1, "gap: 12px;").value).toBe(css.solution);
  });

  it("close what is open one step out", () => {
    const task = { starter: "", solution: "a {\n  b;\n}" };
    expect(placePiece(task, "a {\n  b;", 1, "}").value).toBe("a {\n  b;\n}");
  });

  it("take the place of a line that does not belong, and of an empty one", () => {
    expect(openingLine(swap, swap.starter)).toBe(1);
    expect(isSurplus(swap, swap.starter, 1)).toBe(true);
    expect(isSurplus(swap, swap.starter, 0)).toBe(false);
    expect(placePiece(swap, swap.starter, 1, "return 2;").value).toBe(swap.solution);
    expect(placePiece(css, "\n", 0, ".street {").value).toBe(".street {\n");
  });

  it("leave a line of the learner's own to the learner", () => {
    expect(isSurplus(swap, "function f() {\n  return 3;\n}\n", 1)).toBe(false);
  });

  it("can be taken away again, a line at a time", () => {
    expect(removeLine("a\nb\nc", 1)).toEqual({ value: "a\nc", start: 1, end: 1 });
    expect(removeLine("a", 0).value).toBe("");
  });
});

// Every piece of code that the games hand out in pieces.
const tasks: [string, CodeTask][] = [
  ...cityMissions
    .filter(({ isBug }) => isBug !== true)
    .flatMap((mission): [string, CodeTask][] =>
      mission.kind === "code"
        ? [[mission.id, mission]]
        : mission.edits.map((part) => [
            `${mission.id} ${part}`,
            { starter: mission.starter[part], solution: mission.solution[part] },
          ]),
    ),
  ...forestMissions.flatMap((mission): [string, CodeTask][] =>
    mission.kind === "code" ? [[mission.id, mission]] : [],
  ),
  ...warehouseMissions
    .filter(({ isBug }) => isBug !== true)
    .flatMap((mission): [string, CodeTask][] => {
      if (isFloorMission(mission)) {
        return mission.kind === "build"
          ? []
          : mission.edits.map((id) => [`${mission.id} ${id}`, taskOf(mission, id)]);
      }

      return [[mission.id, mission]];
    }),
  ...workshopMissions
    .filter(({ isBug }) => isBug !== true)
    .flatMap((mission): [string, CodeTask][] => {
      if (mission.kind === "code") return [[mission.id, mission]];
      if (mission.kind !== "shader" && mission.kind !== "boss") return [];

      return [[mission.id, { starter: mission.starter.source, solution: mission.solution.source }]];
    }),
];

const written = (source: string) =>
  source
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

const isOver = (task: CodeTask, text: string) =>
  isSurplus(
    task,
    task.starter,
    task.starter.split("\n").findIndex((line) => line.trim() === text),
  );

// A learner who knows the answer, and only presses: goes down the solution, and puts in each line
// that is not there yet under the one before it; then takes away what does not belong.
function assemble(task: CodeTask): string {
  let value = task.starter;
  let at = -1;
  for (const wanted of written(task.solution)) {
    const lines = value.split("\n");
    let next = at + 1;
    while (next < lines.length && (lines[next].trim() === "" || isSurplus(task, value, next))) {
      next += 1;
    }
    if (next < lines.length && lines[next].trim() === wanted) {
      at = next;
      continue;
    }
    const left = piecesLeft(piecesOf(task), value);
    const piece = piecesOf(task).findIndex(({ text }) => text === wanted);
    expect(left[piece], `"${wanted}" is to be had`).toBeGreaterThan(0);
    const under = isSurplus(task, value, at + 1) ? at + 1 : Math.max(at, 0);
    const placed = placePiece(task, value, under, wanted);
    value = placed.value;
    at = lineAt(value, placed.start);
  }
  for (let line = value.split("\n").length - 1; line >= 0; line -= 1) {
    if (isSurplus(task, value, line)) value = removeLine(value, line).value;
  }

  return value;
}

describe("a mission with pieces", () => {
  it.each(tasks)("%s marks the place of the first piece", (_, task) => {
    const lines = written(task.solution);
    const at = openingLine(task, task.starter);
    const first = lines.find(
      (text, index) => written(task.starter).filter((own) => !isOver(task, own))[index] !== text,
    );
    const { value } = placePiece(task, task.starter, at, first ?? "");
    const upTo = lines.indexOf(first ?? "") + 1;
    expect(written(value).slice(0, upTo)).toEqual(lines.slice(0, upTo));
  });

  it.each(tasks)("%s can be put together by pressing them", (_, task) => {
    expect(piecesOf(task).length).toBeGreaterThan(0);
    const value = assemble(task);
    expect(written(value)).toEqual(written(task.solution));
    expect(piecesLeft(piecesOf(task), value).every((count) => count === 0)).toBe(true);
  });
});
