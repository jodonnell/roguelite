import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import type { Menu } from "../src/session/menu"
import type { ReplayFile } from "../src/session/replay/replay"
import { bringOldFamily } from "./oldFamily"
import { paintNothing } from "./paintNothing"
import { press, pressUntil } from "./press"

declare const game: Game
declare const menu: Menu

test("a run that was broken off by closing the page can be saved as a file", async ({
  page,
}) => {
  await paintNothing(page)
  await bringOldFamily(page, 5)
  const begun = page.locator("html[data-started]")
  await page.goto("/?debug&seed=5")
  await expect(begun).toBeAttached()
  await pressUntil(page, "run")
  await page.keyboard.down("ArrowRight")
  await expect
    .poll(() =>
      page.evaluate(() =>
        game.screen.name === "run" ? game.screen.run.step : 0,
      ),
    )
    .toBeGreaterThan(10)

  await page.reload()
  await expect(begun).toBeAttached()
  const pressTo = async (key: string, isThere: () => boolean) => {
    while (!(await page.evaluate(isThere))) await press(page, key)
  }
  await pressTo("ArrowDown", () => menu.title === "options")
  await pressTo("Enter", () => menu.page === "options")
  await pressTo("ArrowDown", () => menu.option === "runs")
  const saved = page.waitForEvent("download")
  await press(page, "Enter")
  const file = await readFile(await (await saved).path(), "utf8")

  const { runs } = JSON.parse(file) as ReplayFile
  expect(runs).toHaveLength(1)
  expect(runs[0].length).toBeGreaterThan(10)
  expect(await page.evaluate(() => menu.note)).toEqual({
    type: "runsSaved",
    count: 1,
  })
})
