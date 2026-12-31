import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import { hurry } from "./hurry"

declare const game: Game

/** Leaves the glass of the room unpainted, which would take most of a slow computer. */
const paintNoRoom = () => {
  Object.assign(window, {
    Worker: class extends EventTarget {
      postMessage() {}
      terminate() {}
    },
  })
}

test("a long fight doesn't fill the memory with pictures of numbers", async ({
  page,
}) => {
  await page.addInitScript(paintNoRoom)
  await hurry(page)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  await expect(async () => {
    await page.keyboard.press("Enter", { delay: 80 })
    expect(await page.evaluate(() => game.screen.name)).toBe("run")
  }).toPass()

  /** Lands so many blows on a foe that never falls, and counts new fonts. */
  const fontsIn = (blows: number) =>
    page.evaluate(async (most) => {
      if (game.screen.name !== "run") throw new Error("Not in a run")
      const { run } = game.screen
      const { hero } = run
      const create = document.createElement.bind(document)
      const made: HTMLCanvasElement[] = []
      document.createElement = ((name: string) => {
        const element = create(name)
        if (element instanceof HTMLCanvasElement) made.push(element)
        return element
      }) as typeof create
      // One that doesn't guard itself.
      const foe = run.rooms
        .flatMap(({ foes }) => foes)
        .find(({ kind }) => kind === "sloshpot")
      if (!foe) throw new Error("There is nobody to hit")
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
      // Pixi puts the letters of a font on one of this size. The glows of foes,
      // which are made in the meantime, have others.
      return made.filter(({ width }) => width === 512).length
    }, blows)

  await fontsIn(2)
  expect(await fontsIn(8)).toBe(0)

  // Every peck in a row hits harder than the last, and its number is larger.
  await page.evaluate(() => {
    if (game.screen.name !== "run") throw new Error("Not in a run")
    const { run } = game.screen
    const { x, y } = run.hero
    run.rooms[run.at].stands = [{ weapon: "woodpecker", x, y }]
  })
  await expect(async () => {
    await page.keyboard.press("ArrowUp", { delay: 80 })
    expect(
      await page.evaluate(
        () => game.screen.name === "run" && game.screen.run.weapon,
      ),
    ).toBe("woodpecker")
  }).toPass()
  await fontsIn(1)
  expect(await fontsIn(12)).toBe(0)
})
