import { expect, test } from "@playwright/test"
import { plates } from "../src/draw/pages/plates"
import type { Game } from "../src/session/game"
import { errorsOf } from "./errors"
import { bringOldFamily } from "./oldFamily"
import { pressUntil } from "./press"

declare const game: Game
declare const paintedPages: string[]
declare const probe: {
  mostTextureBytes: number
  frames: { draws: number; sent: number }[]
}

/*
 * None of these depends on how fast a computer is. If one is passed, find out why
 * with `npm run speed` before it is raised.
 */
/**
 * All that is loaded at the start, not packed. It was 0.93 MB. With nine heroes, five
 * parts and forty finds it is 4 MB, or 1.2 packed: all of it is glass and rules. With
 * walls of its own for each part (`src/draw/glass/places/`) it is 5.5 MB.
 * Since each monster and boss acts with a body of its own, it is about 6 MB.
 */
const MOST_LOADED = 6.5e6
/**
 * What a frame draws in a room where nothing happens. It was 18, and 65 once. About 35
 * are left: the sheets of glass of the room, and the bar of the health with its masks.
 */
const MOST_DRAWS = 40
/** What such a frame sends to the graphics card. It was 0.1 MB. */
const MOST_SENT = 1e6
/** What the graphics card holds. It was 240 MB. */
const MOST_TEXTURES = 450e6

/** Without a graphics card, painting the first rooms takes 20 seconds and more. */
const PAINTED_WITHIN = 80_000

/** Notes the name of each page that a worker has painted. */
const countPages = () => {
  const paintedPages: string[] = []
  Object.assign(window, {
    paintedPages,
    Worker: class extends Worker {
      override postMessage(job: unknown) {
        if (typeof job === "string") {
          const note = () => paintedPages.push(job)
          this.addEventListener("message", note, { once: true })
        }
        super.postMessage(job)
      }
    },
  })
}

test("it stays small, and does little in a frame", async ({ page }) => {
  // Small, as the frames of a computer without a graphics card are slow.
  await page.setViewportSize({ width: 320, height: 180 })
  test.setTimeout(3 * PAINTED_WITHIN)
  const errors = errorsOf(page)
  await page.addInitScript(countPages)
  await page.addInitScript({ path: "scripts/speed/probe.js" })
  // The windows that teach the first heir draw more, and are there only once.
  // In the front hall, where it begins, nothing moves once its door is shut.
  await bringOldFamily(page, 8)
  await page.goto("/?debug&seed=8")
  await expect(page.locator("html[data-started]")).toBeAttached()
  const loaded = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .reduce(
        (sum, entry) =>
          sum + (entry as PerformanceResourceTiming).decodedBodySize,
        0,
      ),
  )
  expect(loaded).toBeGreaterThan(0)
  expect(loaded).toBeLessThan(MOST_LOADED)

  await pressUntil(page, "heirs")
  // And so do those that show a new hero what it can do.
  await page.evaluate(() => {
    if (game.screen.name !== "heirs") return
    for (const heir of game.screen.heirs) {
      Object.assign(heir, { hero: "bellguard" })
    }
  })
  await pressUntil(page, "run")
  // The other tests have only those painted that they look at.
  await expect
    .poll(() => page.evaluate(() => paintedPages.toSorted()), {
      timeout: PAINTED_WITHIN,
    })
    .toEqual(
      // Only the first of a family sees the opening, and nobody the titles on trial.
      Object.keys(plates)
        .filter((name) => name !== "opening" && !/^title./.test(name))
        .toSorted(),
    )
  // Until all is painted there is more to do. Then no frame does much.
  const mostOf = (what: "draws" | "sent") =>
    page.evaluate(
      (key) => Math.max(...probe.frames.slice(-30).map((frame) => frame[key])),
      what,
    )
  await expect
    .poll(() => mostOf("sent"), { timeout: PAINTED_WITHIN })
    .toBeLessThan(MOST_SENT)
  // What isn't painted yet is drawn shape by shape.
  await expect
    .poll(() => mostOf("draws"), { timeout: PAINTED_WITHIN })
    .toBeLessThan(MOST_DRAWS)
  const most = await page.evaluate(() => probe.mostTextureBytes)
  expect(most).toBeGreaterThan(0)
  expect(most).toBeLessThan(MOST_TEXTURES)
  expect(errors).toEqual([])
})
