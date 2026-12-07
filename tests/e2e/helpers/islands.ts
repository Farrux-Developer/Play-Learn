import type { Page } from "@playwright/test";

// The lobby's carousel of islands, and the panel about the island in its centre.
export const carousel = (page: Page) => page.getByTestId("island-carousel");
export const info = (page: Page) => page.getByTestId("island-info");
