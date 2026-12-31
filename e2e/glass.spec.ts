import { expect, type Page, test } from "@playwright/test"
import type { Game } from "../src/session/game"
import { CELL, SCREEN_COLUMNS } from "../src/sim/grid"

declare const game: Game

/** So many colors make up a wall of glass. Without it, it has one or two. */
const LEAST_COLORS = 20

const startRun = async (page: Page) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  await expect(async () => {
    await page.keyboard.press("Enter", { delay: 80 })
    expect(await page.evaluate(() => game.screen.name)).toBe("run")
  }).toPass()
  return errors
}

type Box = Readonly<{ x: number; y: number; width: number; height: number }>

/** The pixels of a part of the room, as red, green and blue from 0 to 255. */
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

const heroPlace = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") throw new Error("There is no run")
    const { x, y } = game.screen.run.hero
    return { x, y }
  })

/** How many colors there are, if those that are nearly the same count as one. */
const colorsOfWall = async (page: Page) => {
  const { x, y } = await heroPlace(page)
  const wall = { x: x - 5 * CELL, y: y - 8 * CELL, width: 600, height: 300 }
  const pixels = await pixelsIn(page, wall)
  const rough = pixels.map((color) => color.map((v) => v >> 4).join(" "))
  return new Set(rough).size
}

const brightness = (pixels: readonly number[][]) =>
  pixels.flat().reduce((sum, value) => sum + value, 0) / pixels.length / 3

/** How much brighter the edge of the floor is than the wall above it. */
const floorOverWall = async (page: Page) => {
  const { x, y } = await heroPlace(page)
  const strip = { x: x + 2 * CELL, width: CELL, height: 6 }
  const floor = brightness(await pixelsIn(page, { ...strip, y: y + 6 }))
  const wall = brightness(await pixelsIn(page, { ...strip, y: y - CELL }))
  return floor / wall
}

test("the room turns into glass once a worker has painted it", async ({
  page,
}) => {
  const errors = await startRun(page)
  await expect
    .poll(() => colorsOfWall(page), { timeout: 20_000 })
    .toBeGreaterThan(LEAST_COLORS)
  expect(errors).toEqual([])
})

test("without WebGL, the floor is still seen", async ({ page }) => {
  await page.addInitScript(() => {
    for (const { prototype } of [HTMLCanvasElement, OffscreenCanvas]) {
      const known = prototype.getContext as (...args: unknown[]) => unknown
      Object.assign(prototype, {
        getContext(...args: unknown[]) {
          return args[0] === "2d" ? known.apply(this, args) : null
        },
      })
    }
    Object.defineProperty(navigator, "gpu", { value: undefined })
  })
  await startRun(page)
  // By now it would have been painted, and shown instead of the plain ground.
  await page.waitForTimeout(4000)
  expect(await floorOverWall(page)).toBeGreaterThan(2)
})
