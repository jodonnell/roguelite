import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"

declare const game: Game

test("a long fight doesn't fill the memory with pictures of numbers", async ({
  page,
}) => {
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  await expect(async () => {
    await page.keyboard.press("Enter", { delay: 80 })
    expect(await page.evaluate(() => game.screen.name)).toBe("run")
  }).toPass()

  /** Lands so many blows on a foe that never falls, and counts new canvases. */
  const canvasesIn = (blows: number) =>
    page.evaluate(async (most) => {
      if (game.screen.name !== "run") throw new Error("Not in a run")
      const { run } = game.screen
      const { hero } = run
      const create = document.createElement.bind(document)
      let made = 0
      document.createElement = ((name: string) => {
        if (name === "canvas") made += 1
        return create(name)
      }) as typeof create
      const foe = run.rooms.flatMap(({ foes }) => foes)[0]
      run.rooms[run.at].foes = [foe]
      for (let landed = 0; landed < most;) {
        const { health } = foe
        Object.assign(foe, { x: hero.x + 90 * hero.facing, y: hero.y })
        hero.safeSteps = 100
        hero.attackWait = 5
        await new Promise(requestAnimationFrame)
        if (foe.health < health) landed += 1
        foe.health = 1e6
      }
      document.createElement = create
      return made
    }, blows)

  // At first there are others: the glows of all foes are made one by one.
  await expect.poll(() => canvasesIn(6), { timeout: 20_000 }).toBe(0)
})
