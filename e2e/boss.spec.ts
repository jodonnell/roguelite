import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import { drawNothing, startDrawing } from "./drawing"
import { errorsOf } from "./errors"
import { paintPages } from "./paintPages"
import { beginRun, goToBoss, seeRoom, winRoom } from "./playRun"
import { doUntil, press, pressUntil } from "./press"

declare const game: Game

test("whoever wins against the boss sees the end, and the next heir", async ({
  page,
}) => {
  // A busy computer draws it several times as slowly.
  test.setTimeout(120_000)
  const errors = errorsOf(page)
  // Only what comes after the run is looked at here.
  await paintPages(page, ["ending", "summary", "chronicle", "keep", "heirs"])
  await drawNothing(page)
  await test.step("begins a run", () => beginRun(page))
  // The pages before a run are drawn in `limits.spec.ts`, the rooms on the way in
  // `castle.spec.ts`.
  const name = await test.step("goes to the boss", () =>
    goToBoss(page, async () => {}))
  await startDrawing(page)
  // Once the boss has fallen, the end lies over the room.
  await test.step("sees the room", () => seeRoom(page, name))
  await test.step("fights", () => winRoom(page))
  expect(errors, name).toEqual([])
  await test.step("reads the pages after it", async () => {
    await expect
      .poll(() => page.evaluate(() => game.screen.name), { timeout: 30_000 })
      .toBe("ending")
    // The first win tells the first part of the end of the story.
    await pressUntil(page, "summary")
    // Of what a winner brings home, the family may keep two: Enter alone would only take
    // the same one and put it back.
    await doUntil(page, "heirs", async () => {
      await press(page, "ArrowRight")
      await press(page, "Enter")
    })
  })
  expect(errors).toEqual([])
})
