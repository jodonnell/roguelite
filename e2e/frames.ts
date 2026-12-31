import type { Page } from "@playwright/test"

/**
 * Waits until the game has seen what is pressed or let go of now, which it does in its
 * next frames. On a slow computer those take longer than any time that is waited for.
 */
export const passFrames = (page: Page) =>
  page.evaluate(async () => {
    for (let i = 0; i < 4; i += 1) await new Promise(requestAnimationFrame)
  })
