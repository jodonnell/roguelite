import { expect, test } from "@playwright/test"
import { drawNothing, startDrawing } from "./drawing"
import { errorsOf } from "./errors"
import { paintPages } from "./paintPages"
import { beginRun, goToBoss, seeRoom, winRoom } from "./playRun"

test("a run goes from room to room as far as the boss", async ({ page }) => {
  // A busy computer draws it several times as slowly.
  test.setTimeout(120_000)
  const errors = errorsOf(page)
  await paintPages(page, [])
  // The pages before it are drawn in `limits.spec.ts`.
  await drawNothing(page)
  await test.step("begins a run", () => beginRun(page))
  await startDrawing(page)
  const visit = async (name: string, doorsPassed: number) => {
    await test.step(name, async () => {
      // To fight in all of them would take twice as long, and show little more. It is
      // the first behind the front hall and the one where a new hero tries itself out.
      if (doorsPassed === 2) await winRoom(page)
      await seeRoom(page, name)
      expect(errors, name).toEqual([])
    })
  }
  await goToBoss(page, visit)
  expect(errors).toEqual([])
})
