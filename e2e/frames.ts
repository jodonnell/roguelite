import type { Page } from "@playwright/test"

/** Long enough for a step of the game to be due in a frame. */
const LEAST_MS = 40

/**
 * Waits until the game has seen what is pressed or let go of now, which it does in its
 * next frame. On a slow computer that may take longer than any time that is waited for.
 * It waits for no more frames than it must, as a key that is held for long repeats.
 */
export const passFrames = (page: Page) =>
  page.evaluate(async (least) => {
    const began = performance.now()
    do await new Promise(requestAnimationFrame)
    while (performance.now() - began < least)
  }, LEAST_MS)
