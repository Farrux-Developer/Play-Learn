import { expect, test } from "vitest";
import {
  contracts,
  evaluate,
  jobs,
  restore,
  unlocked,
  type Book,
  type Job,
} from "@/lib/aurora/engine";

const answers: Record<Job, string> = {
  spark: "--power: 1;",
  color: "--light: #64F5d2;",
  route: "--ship: 120px;",
  wiring: "--light: #ff9470;\n--power: 1;",
  mist: "--fog: .2;\n--range: 360px;",
  storm: "--range: 480px;\n--power: 1;\n--fog: 0.1;",
  rescue: "--light: #64f5d2;\n--ship: 310px;\n--range: 200px;",
};
test.each(jobs)("%s rejects starter and accepts working CSS", (job) => {
  expect(evaluate(job, contracts[job].starter).passed).toBe(false);
  expect(evaluate(job, answers[job]).passed).toBe(true);
});
test("both branches required, snapshots restored independently of drafts", () => {
  const done: Book = { ...answers };
  delete done.wiring;
  const restored = restore({ done, job: "rescue", drafts: { spark: "x" } });
  expect(restored.done).toEqual({
    spark: answers.spark,
    color: answers.color,
    route: answers.route,
    mist: answers.mist,
  });
  expect(restored.drafts.spark).toBe("x");
  expect(unlocked("storm", restored.done)).toBe(false);
  expect(restore({ done: answers, job: "rescue" }).job).toBe("rescue");
});
test.each([
  "--power: 2",
  "--power: 1; color:red",
  "--power: 1;\n--power: 1;",
  "--power: url(x)",
  "--power: 1;\n</textarea>",
  "--power: 1.",
])("reject invalid or extraneous declaration %s", (code) => {
  expect(evaluate("spark", code).errors.length).toBeGreaterThan(0);
});
test("a valid line updates the scene even when the other needs fixing", () => {
  const result = evaluate("mist", "--range: 360%;\n--fog: .3;");
  expect(result.scene.fog).toBe(0.3);
  expect(result.errors).toEqual([1]);
});
