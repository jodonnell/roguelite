import { expect, type Page, test } from "@playwright/test"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../src/draw/size"
import { GO_PLACE } from "../src/session/feathers"
import type { Game } from "../src/session/game"
import { hurry } from "./hurry"
import { bringOldFamily } from "./oldFamily"
import { paintNothing } from "./paintNothing"
import { doUntil, passStep, pressUntil } from "./press"

declare const game: Game

const screenOf = (page: Page) => page.evaluate(() => game.screen.name)

test("the keys lead into the castle, and the save lasts", async ({ page }) => {
  // It takes some 20 seconds at GitHub, and more on a slow day there.
  test.setTimeout(90_000)
  await bringOldFamily(page, 5)
  await paintNothing(page)
  await hurry(page)
  await test.step("starts", async () => {
    await page.goto("/?debug&seed=5")
    await expect(page.locator("html[data-started]")).toBeAttached()
  })
  expect(await screenOf(page)).toBe("title")
  for (const screen of ["heirs", "upgrades", "run"] as const) {
    await test.step(screen, () => pressUntil(page, screen))
  }

  const heroX = () =>
    page.evaluate(() =>
      game.screen.name === "run" ? game.screen.run.hero.x : NaN,
    )
  await test.step("walks", async () => {
    const from = await heroX()
    await page.keyboard.down("ArrowRight")
    await expect.poll(heroX).toBeGreaterThan(from + 100)
    await page.keyboard.up("ArrowRight")
  })

  await test.step("falls", async () => {
    await page.evaluate(() => {
      if (game.screen.name !== "run") return
      game.screen.run.gold = 77
      game.screen.run.ending = "fallen"
    })
    await expect.poll(() => screenOf(page)).toBe("summary")
  })
  await test.step("starts again", async () => {
    await page.reload()
    await expect(page.locator("html[data-started]")).toBeAttached()
  })
  expect(await page.evaluate(() => game.legacy.gold)).toBe(77)
})

test("a mouse leads into the castle too", async ({ page }) => {
  await bringOldFamily(page, 5)
  await paintNothing(page)
  await hurry(page)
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
  const clickUntil = (x: number, y: number, screen: Game["screen"]["name"]) =>
    doUntil(page, screen, async () => {
      await page.mouse.move(...onPage(x, y - 100))
      await page.mouse.move(...onPage(x, y))
      await page.mouse.down()
      await passStep(page)
      await page.mouse.up()
      await passStep(page)
    })
  await clickUntil(STAGE_WIDTH / 2, STAGE_HEIGHT / 2, "heirs")
  // The middle of the tail is nearly where the heir in the middle was.
  const [x, y] = [STAGE_WIDTH / 2, STAGE_HEIGHT / 2]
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
