import { expect, type Page, test } from "@playwright/test";
import { magicLink } from "@/tests/e2e/helpers/mailbox";
import { supabaseMode } from "@/tests/e2e/helpers/supabase-mode";

// Called at the top of each spec in tests/e2e/supabase/. Its tests run against a local Supabase,
// skip without one and say how to start it, and fail the critical-path job if it has none.
export function needSupabase(): void {
  const mode = supabaseMode(process.env);
  if (mode === "missing") {
    throw new Error("The critical-path job has no E2E_SUPABASE: all of its tests would skip.");
  }
  test.skip(
    mode === "skip",
    "Needs a local Supabase: start Docker, run `npx supabase start`, set the variables from " +
      "`npx supabase status -o env`, then run `npm run test:e2e:supabase` (see CLAUDE.md).",
  );
}

// The sign-in card of the catalog.
export const syncCard = (page: Page) => page.locator('section[aria-labelledby="sync-title"]');

// An address that no earlier run has used, so that each test gets an account of its own.
export const newAddress = () =>
  `learner-${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}@example.com`;

// Waits until the card says that progress is in the account. Signing in loads supabase-js, trades
// the link's code for a session and syncs: it gets time.
export async function expectSaved(page: Page, email: string): Promise<void> {
  await expect(syncCard(page).getByRole("status")).toHaveText(
    `Прогресс сохранён в аккаунте ${email}.`,
    { timeout: 20_000 },
  );
}

// Asks for a magic link from the catalog's card.
export async function requestLink(page: Page, email: string): Promise<void> {
  await syncCard(page).getByRole("textbox", { name: "Электронная почта" }).fill(email);
  await syncCard(page).getByRole("button", { name: "Получить ссылку" }).click();
  await expect(syncCard(page).getByRole("status")).toContainText(`Письмо отправлено на ${email}.`);
}

// Signs in from the catalog with a magic link, and waits until progress is in the account.
export async function signIn(page: Page, email: string): Promise<void> {
  await requestLink(page, email);
  await page.goto(await magicLink(email));
  await expectSaved(page, email);
}
