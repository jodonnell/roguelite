import { expect, test } from "@playwright/test"
import type { Game } from "../src/session/game"

declare const game: Game

/** A picture of glass takes far more bytes than the plain shapes before it. */
const LEAST_BYTES = 500_000

test("the room is painted by a worker and shown without errors", async ({
  page,
}) => {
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
  await expect
    .poll(async () => (await page.screenshot()).length, { timeout: 20_000 })
    .toBeGreaterThan(LEAST_BYTES)
  expect(errors).toEqual([])
})
