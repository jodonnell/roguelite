import { expect, type Page, test } from "@playwright/test"
import type { Bindings } from "../src/session/bindings"
import type { Comfort } from "../src/session/comfort"
import type { Game } from "../src/session/game"
import type { Menu } from "../src/session/menu"
import { passFrames } from "./frames"
import { paintNothing } from "./paintNothing"
import { bringOldFamily } from "./oldFamily"

declare const game: Game
declare const menu: Menu
declare const comfort: Comfort
declare const bindings: Bindings

/** A gamepad that isn't there: it is held, and tells how it was shaken. */
type Pad = {
  id: string
  index: number
  connected: boolean
  mapping: string
  timestamp: number
  axes: number[]
  buttons: { pressed: boolean; touched: boolean; value: number }[]
  vibrationActuator: { playEffect: () => Promise<string> }
}
declare const pads: (Pad | null)[]
declare const shaken: { count: number }

const makePads = () => {
  const pads: (Pad | null)[] = [null, null, null, null]
  const shaken = { count: 0 }
  Object.assign(window, { pads, shaken })
  navigator.getGamepads = () => pads as unknown as (Gamepad | null)[]
}
const plugIn = (page: Page) =>
  page.evaluate(() => {
    pads[0] = {
      id: "Made-up pad (STANDARD GAMEPAD)",
      index: 0,
      connected: true,
      mapping: "standard",
      timestamp: 0,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({
        pressed: false,
        touched: false,
        value: 0,
      })),
      vibrationActuator: {
        playEffect: async () => {
          shaken.count += 1
          return "complete"
        },
      },
    }
  })
const hold = (page: Page, button: number, isDown: boolean) =>
  page.evaluate(
    ([at, value]) => {
      const pad = pads[0]
      if (pad) pad.buttons[at] = { pressed: !!value, touched: !!value, value }
    },
    [button, Number(isDown)],
  )
const tap = async (page: Page, button: number) => {
  await hold(page, button, true)
  await passFrames(page)
  await hold(page, button, false)
  await passFrames(page)
}
const lean = (page: Page, x: number) =>
  page.evaluate((to) => {
    if (pads[0]) pads[0].axes[0] = to
  }, x)
const press = async (page: Page, key: string) => {
  await page.keyboard.down(key)
  await passFrames(page)
  await page.keyboard.up(key)
  await passFrames(page)
}
const screenOf = (page: Page) => page.evaluate(() => game.screen.name)
const isPaused = (page: Page) =>
  page.evaluate(() => game.screen.name === "run" && game.screen.isPaused)
const pageOf = (page: Page) => page.evaluate(() => menu.page)
const heroX = (page: Page) =>
  page.evaluate(() =>
    game.screen.name === "run" ? game.screen.run.hero.x : NaN,
  )
const start = async (page: Page) => {
  await paintNothing(page)
  await page.addInitScript(makePads)
  await bringOldFamily(page, 5)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
}
const [JUMP, ATTACK, MENU, DOWN] = [0, 2, 9, 13]

test("a gamepad plugged in at the title leads through a run", async ({
  page,
}) => {
  await start(page)
  await plugIn(page)
  await expect(async () => {
    await tap(page, JUMP)
    expect(await screenOf(page)).toBe("run")
  }).toPass()

  const from = await heroX(page)
  await lean(page, 0.9)
  await expect.poll(() => heroX(page)).toBeGreaterThan(from + 100)
  // A worn stick doesn't quite come back to the middle.
  await lean(page, 0.12)
  await page.waitForTimeout(400)
  const at = await heroX(page)
  await page.waitForTimeout(300)
  expect(await heroX(page)).toBeCloseTo(at, 0)

  // A foe next to the hero is hit, and that is felt.
  await page.evaluate(() => {
    if (game.screen.name !== "run") return
    const { run } = game.screen
    const [foe] = run.rooms.flatMap(({ foes }) => foes)
    if (!foe) throw new Error("no foe")
    const { x, y } = run.hero
    run.rooms[run.at].foes.push(Object.assign(foe, { x: x + 60, y }))
  })
  await expect(async () => {
    await tap(page, ATTACK)
    expect(await page.evaluate(() => shaken.count)).toBeGreaterThan(0)
  }).toPass()
})

test("a gamepad that is pulled out pauses the run", async ({ page }) => {
  await start(page)
  await plugIn(page)
  await expect(async () => {
    await tap(page, JUMP)
    expect(await screenOf(page)).toBe("run")
  }).toPass()
  // Until its first room is painted, a run waits and hears nothing.
  await expect
    .poll(
      () =>
        page.evaluate(
          () => game.screen.name === "run" && game.screen.run.step > 0,
        ),
      { timeout: 20_000 },
    )
    .toBe(true)
  expect(await isPaused(page)).toBe(false)
  await page.evaluate(() => {
    pads[0] = null
    window.dispatchEvent(new Event("gamepaddisconnected"))
  })
  expect(await isPaused(page)).toBe(true)
  // The keys take over at once.
  await press(page, "Escape")
  expect(await isPaused(page)).toBe(false)

  // Plugged in again, its menu button opens the bookmark, and leads to the options.
  await plugIn(page)
  await tap(page, MENU)
  expect(await isPaused(page)).toBe(true)
  await tap(page, JUMP)
  expect(await pageOf(page)).toBe("options")
  await tap(page, DOWN)
  expect(await page.evaluate(() => menu.option)).toBe("music")
})

test("the keys alone lead to all options, which last", async ({ page }) => {
  await start(page)
  // A family that has sent others has more to choose from on the title.
  for (let i = 0; i < 5; i += 1) {
    if ((await page.evaluate(() => menu.title)) === "options") break
    await press(page, "ArrowDown")
  }
  await press(page, "Enter")
  expect(await pageOf(page)).toBe("options")
  const goTo = async (row: string) => {
    for (let i = 0; i < 20; i += 1) {
      if ((await page.evaluate(() => menu.option)) === row) return
      await press(page, "ArrowDown")
    }
    throw new Error(`no row ${row}`)
  }
  await goTo("shake")
  await press(page, "ArrowRight")
  await goTo("bindings")
  await press(page, "Enter")
  expect(await pageOf(page)).toBe("bindings")
  while ((await page.evaluate(() => menu.binding.row)) !== "jump") {
    await press(page, "ArrowDown")
  }
  await press(page, "Enter")
  await press(page, "KeyQ")
  await press(page, "Escape")
  await press(page, "Escape")
  expect(await pageOf(page)).toBe(null)
  expect(await screenOf(page)).toBe("title")

  await page.reload()
  await expect(page.locator("html[data-started]")).toBeAttached()
  expect(await page.evaluate(() => comfort.shake)).toBeLessThan(1)
  expect(await page.evaluate(() => bindings.actionOf("KeyQ"))).toBe("jump")
})
