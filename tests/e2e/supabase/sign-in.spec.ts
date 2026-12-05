import { expect, type Page, test } from "@playwright/test";
import { findAccessibilityProblems } from "@/tests/e2e/helpers/axe";
import { tabTo } from "@/tests/e2e/helpers/focus";
import { magicLink } from "@/tests/e2e/helpers/mailbox";

test.skip(
  !process.env.E2E_SUPABASE,
  "Needs a local Supabase: start Docker, run `npx supabase start`, set the variables from " +
    "`npx supabase status -o env`, then run `npm run test:e2e:supabase` (see CLAUDE.md).",
);

// An address that no earlier run has used, so that each test gets an account of its own.
const newAddress = () =>
  `learner-${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}@example.com`;

// The sign-in card of the catalog.
const syncCard = (page: Page) => page.locator('section[aria-labelledby="sync-title"]');

test("a magic link signs the learner in", async ({ page }) => {
  const email = newAddress();
  await page.goto("/tracks");
  await page.waitForLoadState("networkidle");

  await tabTo(page, syncCard(page).getByRole("textbox", { name: "Электронная почта" }));
  await page.keyboard.type(email);
  await page.keyboard.press("Enter");
  await expect(syncCard(page).getByRole("status")).toContainText(`Письмо отправлено на ${email}.`);

  await page.goto(await magicLink(email));
  await expect(page).toHaveURL(/\/tracks(\?|$)/);
  // Signing in loads supabase-js, trades the link's code for a session and syncs: give it time.
  await expect(syncCard(page).getByRole("status")).toHaveText(
    `Прогресс сохранён в аккаунте ${email}.`,
    { timeout: 20_000 },
  );
});

// An email client usually opens the link in a new tab, not in the one that asked for it.
test("a link opened in another tab signs in the tab that asked for it", async ({
  page,
  context,
}) => {
  const email = newAddress();
  await page.goto("/tracks");
  await page.waitForLoadState("networkidle");
  await syncCard(page).getByRole("textbox", { name: "Электронная почта" }).fill(email);
  await syncCard(page).getByRole("button", { name: "Получить ссылку" }).click();
  await expect(syncCard(page).getByRole("status")).toContainText(`Письмо отправлено на ${email}.`);

  const other = await context.newPage();
  await other.goto(await magicLink(email));
  const saved = `Прогресс сохранён в аккаунте ${email}.`;
  await expect(syncCard(other).getByRole("status")).toHaveText(saved, { timeout: 20_000 });

  await expect(syncCard(page).getByRole("status")).toHaveText(saved, { timeout: 20_000 });
});

test("a link that cannot be sent is reported, and the page keeps working", async ({ page }) => {
  await page.route("**/auth/v1/otp**", (route) => route.abort());
  await page.goto("/tracks");
  await page.waitForLoadState("networkidle");

  await syncCard(page).getByRole("textbox", { name: "Электронная почта" }).fill(newAddress());
  await syncCard(page).getByRole("button", { name: "Получить ссылку" }).click();
  await expect(syncCard(page).getByRole("status")).toContainText("Не получилось отправить письмо");
  expect(await findAccessibilityProblems(page)).toEqual([]);

  // Still a working page: a link of the catalog opens its track.
  await page.locator('main a[href="/tracks/web"]').click();
  await expect(page).toHaveURL(/\/tracks\/web$/);
});

test("the sign-in form and the signed-in card have no accessibility problems", async ({ page }) => {
  const email = newAddress();
  await page.goto("/tracks");
  await page.waitForLoadState("networkidle");
  const field = syncCard(page).getByRole("textbox", { name: "Электронная почта" });
  await expect(field).toBeVisible();
  expect(await findAccessibilityProblems(page)).toEqual([]);

  await field.fill(email);
  await syncCard(page).getByRole("button", { name: "Получить ссылку" }).click();
  await expect(syncCard(page).getByRole("status")).toContainText("Письмо отправлено");
  expect(await findAccessibilityProblems(page)).toEqual([]);

  await page.goto(await magicLink(email));
  // Signing in loads supabase-js, trades the link's code for a session and syncs: give it time.
  await expect(syncCard(page).getByRole("status")).toHaveText(
    `Прогресс сохранён в аккаунте ${email}.`,
    { timeout: 20_000 },
  );
  expect(await findAccessibilityProblems(page)).toEqual([]);
});
