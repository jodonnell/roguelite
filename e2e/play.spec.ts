import { expect, type Page, test } from "@playwright/test"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../src/draw/size"
import { GO_PLACE, placeOfFeather } from "../src/session/feathers"
import type { Game } from "../src/session/game"
import { upgrades } from "../src/sim/upgrades"
import { bringOldFamily } from "./oldFamily"
import { passFrames } from "./frames"

declare const game: Game

const screenOf = (page: Page) => page.evaluate(() => game.screen.name)
const press = async (page: Page, key: string) => {
  await page.keyboard.down(key)
  await passFrames(page)
  await page.keyboard.up(key)
}
/** Presses a key until a screen is shown, as it takes a moment to settle. */
const pressUntil = (page: Page, key: string, screen: string) =>
  expect(async () => {
    await press(page, key)
    expect(await screenOf(page)).toBe(screen)
  }).toPass()

test("the keys lead into the castle, and the save lasts", async ({ page }) => {
  // Without a graphics card it takes long until the first room is painted.
  test.setTimeout(120_000)
  await bringOldFamily(page, 5)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  expect(await screenOf(page)).toBe("title")
  await pressUntil(page, "Enter", "heirs")
  await pressUntil(page, "Enter", "upgrades")
  await pressUntil(page, "Enter", "run")

  const heroX = () =>
    page.evaluate(() =>
      game.screen.name === "run" ? game.screen.run.hero.x : NaN,
    )
  const from = await heroX()
  await page.keyboard.down("ArrowRight")
  // Who hurries through the pages waits until the first room is painted.
  await expect.poll(heroX, { timeout: 20_000 }).toBeGreaterThan(from + 100)
  await page.keyboard.up("ArrowRight")

  await page.evaluate(() => {
    if (game.screen.name !== "run") return
    game.screen.run.gold = 77
    game.screen.run.ending = "fallen"
  })
  await expect.poll(() => screenOf(page), { timeout: 60_000 }).toBe("summary")
  await page.reload()
  await expect(page.locator("html[data-started]")).toBeAttached()
  expect(await page.evaluate(() => game.legacy.gold)).toBe(77)
})

test("a mouse leads into the castle too", async ({ page }) => {
  await bringOldFamily(page, 5)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  const size = page.viewportSize() ?? { width: 0, height: 0 }
  const scale = Math.min(size.width / STAGE_WIDTH, size.height / STAGE_HEIGHT)
  const onPage = (x: number, y: number) =>
    [
      size.width / 2 + (x - STAGE_WIDTH / 2) * scale,
      size.height / 2 + (y - STAGE_HEIGHT / 2) * scale,
    ] as const
  /** Goes to a place on the stage and clicks there, until a screen is shown. */
  const clickUntil = (x: number, y: number, screen: string) =>
    expect(async () => {
      await page.mouse.move(...onPage(x, y - 100))
      await page.mouse.move(...onPage(x, y))
      await page.mouse.down()
      await passFrames(page)
      await page.mouse.up()
      expect(await screenOf(page)).toBe(screen)
    }).toPass()
  await clickUntil(STAGE_WIDTH / 2, STAGE_HEIGHT / 2, "heirs")
  const { x, y } = placeOfFeather(upgrades.heavyHeels.feather)
  await clickUntil(x, y, "upgrades")

  // A feather lies where the heir was. More clicks there don't buy it, nor does
  // a mouse that only trembles choose it.
  await page.evaluate(() => {
    game.legacy.gold = 10_000
  })
  const chosen = () =>
    page.evaluate(() =>
      game.screen.name === "upgrades" ? game.screen.chosen : null,
    )
  for (let i = 0; i < 4; i += 1) {
    await page.waitForTimeout(200)
    const [left, top] = onPage(x, y)
    await page.mouse.click(left + (i % 2), top, { delay: 80 })
    expect(await chosen()).toBe("go")
  }
  expect(await page.evaluate(() => game.legacy.levels)).toEqual({})

  await clickUntil(GO_PLACE.x, GO_PLACE.y, "run")
})
