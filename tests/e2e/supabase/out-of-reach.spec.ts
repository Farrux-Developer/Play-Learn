import { expect, test } from "@playwright/test";
import { emptyProgress } from "@/lib/progress/data";
import { magicLink } from "@/tests/e2e/helpers/mailbox";
import {
  expectSaved,
  needSupabase,
  newAddress,
  requestLink,
  signIn,
  syncCard,
} from "@/tests/e2e/helpers/supabase";

needSupabase();

// What the app does when Supabase cannot be reached, or says no: it keeps working, it says what
// happened in Russian, and it recovers.

test("a link that was used already says so, and a new one can be asked for", async ({
  page,
  browser,
}) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await requestLink(page, email);
  const link = await magicLink(email);
  await page.goto(link);
  await expectSaved(page, email);

  // The same link once more, in a browser that has never signed in. It has read the site in
  // Russian: the link's address names no language, and the proxy adds the last one read.
  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto(new URL("/ru/tracks", page.url()).href);
  await other.goto(link);

  await expect(syncCard(other).getByRole("status")).toHaveText(
    "Эта ссылка для входа уже использована или устарела. Запросите новую.",
  );
  // What the link left in the address is gone, so a reload does not repeat the message.
  await expect(other).toHaveURL(/\/ru\/tracks$/);
  await other.reload();
  await expect(syncCard(other).getByRole("textbox", { name: "Электронная почта" })).toBeVisible();
  await expect(syncCard(other).getByText("Эта ссылка для входа")).toHaveCount(0);
  await context.close();
});

test("a link that comes back while Supabase is out of reach is reported", async ({ page }) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await requestLink(page, email);
  const link = await magicLink(email);

  // The link brings a code, and the code cannot be traded for a session.
  await page.route("**/auth/v1/token**", (route) => route.abort());
  await page.goto(link);

  await expect(syncCard(page).getByRole("status")).toHaveText(
    "Войти по ссылке не получилось. Запросите новую.",
    { timeout: 20_000 },
  );
  await expect(page).toHaveURL(/\/ru\/tracks$/);
});

test("when the account cannot be reached the card says so, the page keeps working, and it recovers", async ({
  page,
}) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await signIn(page, email);

  // From here on the database does not answer.
  await page.route("**/rest/v1/**", (route) => route.abort());
  await page.reload();

  await expect(syncCard(page).getByRole("status")).toHaveText(
    "Не удалось связаться с сервером. Прогресс цел в этом браузере, а попытка повторится сама.",
    { timeout: 20_000 },
  );
  // Still a working page: a link of the catalog opens its track, and the way back works.
  await page.locator('main a[href="/ru/tracks/web"]').click();
  await expect(page).toHaveURL(/\/ru\/tracks\/web$/);
  await page.goBack();

  await page.unroute("**/rest/v1/**");
  await syncCard(page).getByRole("button", { name: "Повторить сейчас" }).click();
  await expectSaved(page, email);
});

test("a sign-out that cannot reach Supabase is reported, and works once it can", async ({
  page,
}) => {
  const email = newAddress();
  await page.goto("/ru/tracks");
  await page.waitForLoadState("networkidle");
  await signIn(page, email);

  await page.route("**/auth/v1/logout**", (route) => route.abort());
  await syncCard(page).getByRole("button", { name: "Выйти" }).click();
  await expect(syncCard(page).getByRole("alert")).toContainText("Не получилось выйти");

  await page.unroute("**/auth/v1/logout**");
  await syncCard(page).getByRole("button", { name: "Выйти" }).click();
  await expect(syncCard(page).getByRole("textbox", { name: "Электронная почта" })).toBeVisible();
});

test("when the synchronisation itself cannot be loaded the card offers to try again", async ({
  page,
}) => {
  // A browser that has synced before starts synchronising as the page loads.
  const saved = {
    state: { ...emptyProgress(), ownerId: "00000000-0000-4000-8000-000000000000" },
    version: 1,
  };
  await page.addInitScript((value) => {
    window.localStorage.setItem("play-learn:progress", value);
  }, JSON.stringify(saved));
  // The script that holds supabase-js does not arrive.
  let isBlocked = true;
  await page.route("**/_next/static/chunks/**", async (route) => {
    if (!isBlocked) {
      await route.continue();

      return;
    }
    const response = await route.fetch();
    const body = await response.text();
    if (body.includes("GoTrueClient")) await route.abort();
    else await route.fulfill({ response, body });
  });
  await page.goto("/ru/tracks");

  await expect(syncCard(page).getByRole("status")).toHaveText(
    "Синхронизацию не удалось загрузить: похоже, нет связи. Прогресс сохраняется в этом браузере.",
    { timeout: 20_000 },
  );

  isBlocked = false;
  await syncCard(page).getByRole("button", { name: "Попробовать снова" }).click();
  // Nobody is signed in here, so the card moves on to the sign-in form.
  await expect(syncCard(page).getByRole("textbox", { name: "Электронная почта" })).toBeVisible({
    timeout: 20_000,
  });
});
