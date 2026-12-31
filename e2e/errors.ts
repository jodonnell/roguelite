import type { Page } from "@playwright/test"

/** All errors of a page from now on, as they come. */
export const errorsOf = (page: Page): readonly string[] => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    const text = message.text()
    // Pictures that are still held on to must not be thrown away.
    const isHeld = text.includes("destroyed while still bound")
    if (message.type() === "error" || isHeld) errors.push(text)
  })
  return errors
}
