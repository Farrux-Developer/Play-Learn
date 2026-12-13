import { expect, type Page } from "@playwright/test";
import type { Lesson, Task } from "@/content/schema";
import { shuffledIndexes } from "@/lib/checks/answers";

// The card of a task on its lesson page.
export const taskCard = (page: Page, task: Task) =>
  page.locator(`section[aria-labelledby="${task.id}-title"]`);

// Gives every task of `lesson` the content's own answer, in order, and waits until each is solved.
export async function solveTasks(page: Page, lesson: Lesson): Promise<void> {
  for (const task of lesson.tasks) {
    const card = taskCard(page, task);

    if (task.type === "web") {
      await card.locator(`[id="${task.id}-html"]`).fill(task.solution.html);
      if (task.solution.css !== "") {
        await card.locator(`[id="${task.id}-css"]`).fill(task.solution.css);
      }
    } else if (task.type === "code" || task.type === "sql") {
      await card.locator(`[id="${task.id}-editor"]`).fill(task.solution);
    } else if (task.type === "choice") {
      // The options are shuffled on the page, the same way every time.
      const shown = shuffledIndexes(task.options.length, task.id);
      for (const option of task.correct) {
        await card.locator("input").nth(shown.indexOf(option)).check();
      }
    } else if (task.type === "input" || task.type === "number") {
      const answer = task.type === "number" ? String(task.answer) : (task.accept[0] ?? "");
      await card.getByRole("textbox").fill(answer);
    } else {
      // The items are shuffled too: raise each one to its place, from the top.
      const order = shuffledIndexes(task.items.length, task.id);
      for (let place = 0; place < order.length; place += 1) {
        const from = order.indexOf(place);
        const up = card.getByRole("button", {
          name: `Выше: ${task.items[place] ?? ""}`,
          exact: true,
        });
        for (let step = from; step > place; step -= 1) await up.click();
        order.splice(place, 0, ...order.splice(from, 1));
      }
    }

    await card.getByRole("button", { name: "Проверить", exact: true }).click();
    // A code check starts its compiler on the first press, which takes a while.
    await expect(card.getByText("Решено", { exact: true })).toBeVisible({ timeout: 30_000 });
  }
}

// Answers every question of the lesson's quiz right, and submits it.
export async function passQuiz(page: Page, lesson: Lesson): Promise<void> {
  const quiz = page.locator("form").filter({ has: page.getByRole("radiogroup") });
  const total = lesson.quiz.length;

  for (const [index, question] of lesson.quiz.entries()) {
    const shown = shuffledIndexes(question.options.length, `${lesson.id}-${index}`);
    await quiz
      .getByRole("radiogroup")
      .nth(index)
      .getByRole("radio")
      .nth(shown.indexOf(question.correct))
      .check();
  }
  await quiz.getByRole("button", { name: `Проверить ответы (${total} из ${total})` }).click();

  await expect(quiz.getByRole("status")).toContainText("Без единой ошибки — отлично!");
}
