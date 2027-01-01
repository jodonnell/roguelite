import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import { drawNothing, startDrawing } from "./drawing"
import { errorsOf } from "./errors"
import { paintPages } from "./paintPages"
import { beginRun, goDeeper, goToBoss, seeRoom, winRoom } from "./playRun"
import { doUntil, press, pressUntil } from "./press"

declare const game: Game

test("whoever wins against a boss gets into the next part, and in the end to the next ringer", async ({
  page,
}) => {
  // A busy computer draws it several times as slowly.
  test.setTimeout(120_000)
  const errors = errorsOf(page)
  // Only what comes after the run is looked at here.
  await paintPages(page, [
    "belfry",
    "homecoming",
    "summary",
    "chronicle",
    "ringers",
  ])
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
  await test.step("goes deeper", async () => {
    await goDeeper(page)
    await seeRoom(page, "the next part")
    expect(errors).toEqual([])
  })
  // The other parts go like this one. In the last hall there is no way deeper.
  await page.evaluate(() => {
    if (game.screen.name === "run") game.screen.run.ending = "won"
  })
  await test.step("reads the pages after it", async () => {
    await expect
      .poll(() => page.evaluate(() => game.screen.name), { timeout: 30_000 })
      .toBe("belfry")
    // Each press goes on to what comes next of the end.
    await pressUntil(page, "summary")
    // Of what a winner brings home, the family may keep two: Enter alone would only take
    // the same one and put it back.
    await doUntil(page, "ringers", async () => {
      await press(page, "ArrowRight")
      await press(page, "Enter")
    })
  })
  expect(errors).toEqual([])
})
