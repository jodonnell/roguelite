import { expect, type Page, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import { drawNothing } from "./drawing"
import { errorsOf } from "./errors"
import { hurry } from "./hurry"
import { bringOldFamily } from "./oldFamily"
import { paintPages } from "./paintPages"
import { pressUntil } from "./press"

declare const game: Game

const open = async (page: Page) => {
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
}
const runNow = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") throw new Error("There is no run")
    const { at, gold, heir } = game.screen.run
    return { at, gold, name: heir.name }
  })

/** Puts the hero right behind the first door of its room, and some gold into its purse. */
const goOut = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") throw new Error("There is no run")
    const { run } = game.screen
    const [{ side, box }] = run.rooms[run.at].doors
    const { hero } = run
    run.gold = 47
    hero.x = (box.left + box.right) / 2
    hero.y = box.bottom
    if (side === "left") hero.x = box.left - 1
    if (side === "right") hero.x = box.right + 1
    if (side === "top") hero.y = box.top + hero.height / 2 - 2
    if (side === "bottom") hero.y = box.bottom + hero.height
  })

test("a run goes on from the last door after the page was closed", async ({
  page,
}) => {
  // The game starts twice, and at GitHub each page takes up to seven seconds while the
  // longest of the other tests paints beside it.
  test.setTimeout(75_000)
  const errors = errorsOf(page)
  // Nobody looks at the picture here. Without this it took 58 of its seconds once.
  await drawNothing(page)
  await paintPages(page, [])
  await hurry(page)
  await bringOldFamily(page, 5)
  await open(page)
  await pressUntil(page, "run")
  const before = await runNow(page)
  await goOut(page)
  await expect.poll(async () => (await runNow(page)).at).not.toBe(before.at)
  const atDoor = await runNow(page)

  await open(page)
  await pressUntil(page, "run")
  expect(await runNow(page)).toEqual({ ...atDoor, name: before.name })
  expect(errors).toEqual([])
})
