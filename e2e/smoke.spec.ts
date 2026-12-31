import { expect, test } from "@playwright/test"
import { errorsOf } from "./errors"

test("the game starts without errors", async ({ page }) => {
  const errors = errorsOf(page)

  await page.goto("/")

  // main.ts sets this once everything is loaded and shown.
  await expect(page.locator("html[data-started]")).toBeAttached()
  await expect(page.locator("canvas")).toBeVisible()
  expect(errors).toEqual([])
})
