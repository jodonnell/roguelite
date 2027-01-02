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

test("if the game can't be loaded, the page says so", async ({ page }) => {
  await page.route("**/*.js", (route) => route.abort())
  await page.goto("/")
  await expect(page.getByText("It can't be loaded")).toBeVisible()
})
