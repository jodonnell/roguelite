import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import type { Menu } from "../src/session/menu"
import { errorsOf } from "./errors"
import { bringOldFamily } from "./oldFamily"
import { paintNothing } from "./paintNothing"
import { passStep, press, pressUntil } from "./press"

declare const game: Game
declare const menu: Menu

/** Where the choices below the first are, on one title or another. */
const ROWS = [0.87, 0.975]
const ACROSS = Array.from({ length: 40 }, (_, i) => (i + 0.5) / 40)

// Without any glass, too: no title waits for that.
for (const number of [1, 2, 3]) {
  test(`title ${number} leads to the options and into the game`, async ({
    page,
  }) => {
    const errors = errorsOf(page)
    await paintNothing(page)
    await bringOldFamily(page, 5)
    await page.goto(`/?debug&seed=5&title=${number}`)
    await expect(page.locator("html[data-started]")).toBeAttached()
    await passStep(page)

    const { width, height } = page.viewportSize()!
    const found = new Map<string, readonly [number, number]>()
    for (const y of ROWS) {
      for (const x of ACROSS) {
        const at = [x * width, y * height] as const
        await page.mouse.move(...at)
        found.set(await page.evaluate(() => menu.title), at)
      }
    }
    expect([...found.keys()]).toEqual(
      expect.arrayContaining(["daily", "chronicle", "options", "quit"]),
    )
    await page.mouse.click(...found.get("options")!)
    await expect.poll(() => page.evaluate(() => menu.page)).toBe("options")
    await press(page, "Escape")
    await expect.poll(() => page.evaluate(() => menu.page)).toBe(null)

    while ((await page.evaluate(() => menu.title)) !== "begin") {
      await press(page, "ArrowLeft")
    }
    await pressUntil(page, "heirs")
    expect(await page.evaluate(() => game.screen.name)).toBe("heirs")
    expect(errors).toEqual([])
  })
}
