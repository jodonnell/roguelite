import { expect, type Page } from "@playwright/test"
import type { Game } from "../src/session/game"

declare const game: Game

/** Waits until a run goes on: at first, its room may still have to be painted. */
export const runBegins = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(() =>
          game.screen.name === "run" ? game.screen.run.step : 0,
        ),
      { timeout: 15_000 },
    )
    .toBeGreaterThan(0)
