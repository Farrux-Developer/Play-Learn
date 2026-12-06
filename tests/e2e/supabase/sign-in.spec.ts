import { expect, test } from "@playwright/test";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { tabTo, tabWalk } from "@/tests/e2e/helpers/focus";
import { magicLink } from "@/tests/e2e/helpers/mailbox";
import {
  expectSaved,
  needSupabase,
  newAddress,
  requestLink,
  syncCard,
} from "@/tests/e2e/helpers/supabase";

needSupabase();

test("a magic link signs the learner in", async ({ page }) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");

  await tabTo(page, syncCard(page).getByRole("textbox", { name: "Электронная почта" }));
  await page.keyboard.type(email);
  await page.keyboard.press("Enter");
  await expect(syncCard(page).getByRole("status")).toContainText(`Письмо отправлено на ${email}.`);

  await page.goto(await magicLink(email));
  await expect(page).toHaveURL(/\/ru\/tracks(\?|$)/);
  await expectSaved(page, email);
});

// An email client usually opens the link in a new tab, not in the one that asked for it.
test("a link opened in another tab signs in the tab that asked for it", async ({
  page,
  context,
}) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await requestLink(page, email);

  const other = await context.newPage();
  await other.goto(await magicLink(email));
  await expectSaved(other, email);

  await expectSaved(page, email);
});

test("a link that cannot be sent is reported, and the page keeps working", async ({ page }) => {
  await page.route("**/auth/v1/otp**", (route) => route.abort());
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");

  await syncCard(page).getByRole("textbox", { name: "Электронная почта" }).fill(newAddress());
  await syncCard(page).getByRole("button", { name: "Получить ссылку" }).click();
  // In Russian, and without the library's own words ("Failed to fetch").
  await expect(syncCard(page).getByRole("status")).toHaveText(
    "Не получилось отправить письмо. Сервис входа сейчас недоступен. Попробуйте позже: прогресс пока сохраняется в этом браузере.",
  );
  expect(await findAccessibilityProblems(page)).toEqual([]);

  // Still a working page: a link of the catalog opens its track.
  await page.locator('main a[href="/ru/tracks/web"]').click();
  await expect(page).toHaveURL(/\/ru\/tracks\/web$/);
});

test("the sign-in form and the signed-in card have no accessibility problems", async ({ page }) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await expect(syncCard(page).getByRole("textbox", { name: "Электронная почта" })).toBeVisible();
  expect(await findAccessibilityProblems(page)).toEqual([]);

  await requestLink(page, email);
  expect(await findAccessibilityProblems(page)).toEqual([]);

  await page.goto(await magicLink(email));
  await expectSaved(page, email);
  expect(await findAccessibilityProblems(page)).toEqual([]);
});

// The e2e job walks the catalog without Supabase, where it has no sign-in form.
test("every stop of the catalog with its sign-in form shows a focus indicator", async ({
  page,
}) => {
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await expect(syncCard(page).getByRole("textbox", { name: "Электронная почта" })).toBeVisible();

  const stops = await tabWalk(page);

  expect(stops.map((stop) => stop.element)).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/^input "Электронная почта/),
      expect.stringMatching(/^button "Получить ссылку/),
    ]),
  );
  for (const stop of stops) {
    expect(stop.contrast, stop.element).toBeGreaterThanOrEqual(3);
  }
});
