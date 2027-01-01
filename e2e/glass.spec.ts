import { expect, type Page, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import { CELL, SCREEN_COLUMNS } from "../src/sim/grid"
import { errorsOf } from "./errors"
import { bringOldFamily } from "./oldFamily"
import { paintPages } from "./paintPages"
import { pressUntil } from "./press"

declare const game: Game

/** As in `src/draw/view.ts`: then a run begins without its glass. */
const LONGEST_WAIT_MS = 2500

/** So many colors make up a wall of glass. Without it, it has one or two. */
const LEAST_COLORS = 20

const openTitle = async (page: Page) => {
  const errors = errorsOf(page)
  await paintPages(page, [])
  await bringOldFamily(page, 5)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  return errors
}

const startRun = async (page: Page) => {
  const errors = await openTitle(page)
  await pressUntil(page, "run")
  return errors
}

type Box = Readonly<{ x: number; y: number; width: number; height: number }>

/** The pixels of a part of the picture, as red, green and blue from 0 to 255. */
const pixelsIn = async (page: Page, box: Box) => {
  const { width: shown } = page.viewportSize()!
  const scale = shown / (SCREEN_COLUMNS * CELL)
  const clip = {
    x: box.x * scale,
    y: box.y * scale,
    width: box.width * scale,
    height: box.height * scale,
  }
  const picture = (await page.screenshot({ clip })).toString("base64")
  return page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const { width, height } = image
    const canvas = new OffscreenCanvas(width, height)
    const context = canvas.getContext("2d")!
    context.drawImage(image, 0, 0)
    const bytes = context.getImageData(0, 0, width, height).data
    return Array.from({ length: width * height }, (_, i) =>
      Array.from(bytes.slice(i * 4, i * 4 + 3)),
    )
  }, picture)
}

/** How many colors there are, if those that are nearly the same count as one. */
const colorsOfWall = async (page: Page) => {
  // Wherever in its room the hero is, there is a wall in the middle of the picture.
  const wall = { x: 660, y: 300, width: 600, height: 300 }
  const pixels = await pixelsIn(page, wall)
  const rough = pixels.map((color) => color.map((v) => v >> 4).join(" "))
  return new Set(rough).size
}

test("a run waits until its first room is painted", async ({ page }) => {
  await openTitle(page)
  // It watches from before the run, as the test itself hears of it only later.
  const began = await page.evaluateHandle(() => {
    const seen: { isPainted?: boolean; waited?: number } = {}
    let shownAt: number | null = null
    const look = () => {
      if (game.screen.name === "run") {
        shownAt ??= performance.now()
        if (game.screen.run.step > 0) {
          const painted = performance.getEntriesByName("room painted")
          seen.isPainted = painted.length > 0
          seen.waited = performance.now() - shownAt
          return
        }
      }
      requestAnimationFrame(look)
    }
    look()
    return seen
  })
  await pressUntil(page, "run")
  await page.waitForFunction((seen) => seen.waited !== undefined, began)
  const { isPainted, waited } = await began.jsonValue()
  // A computer that is busy with much else may take longer than anybody waits.
  expect(isPainted || waited! > LONGEST_WAIT_MS * 0.8).toBe(true)
})

test("the room turns into glass once a worker has painted it", async ({
  page,
}) => {
  const errors = await startRun(page)
  // It also is when a worker has failed at it, which is an error by then.
  await page.waitForFunction(
    () => performance.getEntriesByName("room painted").length > 0,
  )
  await expect.poll(() => colorsOfWall(page)).toBeGreaterThan(LEAST_COLORS)
  expect(errors).toEqual([])
})

test("it is all there again after the graphics card was taken away", async ({
  page,
}) => {
  const errors = await startRun(page)
  const stepNow = () =>
    page.evaluate(() => (game.screen.name === "run" ? game.screen.run.step : 0))
  await expect.poll(stepNow).toBeGreaterThan(0)
  const giveBack = await page.evaluateHandle(() => {
    const context = document.querySelector("canvas")?.getContext("webgl2")
    const extension = context?.getExtension("WEBGL_lose_context")
    extension?.loseContext()
    return () => extension?.restoreContext()
  })
  // Longer than a frame, in which nothing may be made that stays broken.
  await page.waitForTimeout(300)
  const lostAt = await stepNow()
  await page.waitForTimeout(300)
  expect(await stepNow()).toBe(lostAt)

  await giveBack.evaluate((restore) => restore())
  await expect.poll(stepNow).toBeGreaterThan(lostAt)
  await expect.poll(() => colorsOfWall(page)).toBeGreaterThan(LEAST_COLORS)
  expect(errors).toEqual([])
})

test("without WebGL, a page says how to turn it on", async ({ page }) => {
  await page.addInitScript(() => {
    const { prototype } = HTMLCanvasElement
    const known = prototype.getContext as (...args: unknown[]) => unknown
    Object.assign(prototype, {
      getContext(...args: unknown[]) {
        return args[0] === "2d" ? known.apply(this, args) : null
      },
    })
  })
  await bringOldFamily(page, 5)
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(page.locator("body")).toContainText("needs WebGL")
  await expect(page.locator("canvas")).toHaveCount(0)

  // All of it can be read in a small window too.
  await page.setViewportSize({ width: 400, height: 300 })
  await page.mouse.move(200, 150)
  await page.mouse.wheel(0, 5000)
  await expect(page.locator("main > :last-child")).toBeInViewport()
})
