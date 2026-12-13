import { expect, type Page } from "@playwright/test";
import type { Locale } from "next-intl";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";

// What the browser tests of the three mission games share: Neuro-Forest, Warehouse-Server and
// World Workshop run in one shell (components/games/mission/).

export const gameMessages = { uz: uz.Game, ru: ru.Game, en: en.Game };

export type MissionGameName = "forest" | "warehouse" | "workshop";

const islandOf = { forest: "ai", warehouse: "backend", workshop: "game-dev" } as const;

// Opens a mission, counted from 1, with what the learner has set or written in it already, by the
// keys of its drafts; without any, the mission shows its starter.
export async function openMission(
  page: Page,
  game: MissionGameName,
  locale: Locale,
  mission: { number: number; id: string },
  drafts?: Readonly<Record<string, string>>,
): Promise<void> {
  if (drafts) {
    await page.addInitScript(
      (saved) => {
        localStorage.setItem("play-learn:drafts", saved);
      },
      JSON.stringify({ state: { drafts }, version: 1 }),
    );
  }
  await page.goto(`/${locale}/game/${islandOf[game]}?stage=${String(mission.number)}`);
  await expect(page.getByTestId(`${game}-game`)).toHaveAttribute("data-mission", mission.id, {
    timeout: 20_000,
  });
}

export const missionVerdict = (page: Page) => page.getByTestId("mission-verdict");

export async function checkMission(page: Page, game: MissionGameName, locale: Locale) {
  await page.getByRole("button", { name: gameMessages[locale][game].check, exact: true }).click();
}
