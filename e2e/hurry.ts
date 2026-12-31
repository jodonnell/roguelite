import type { Page } from "@playwright/test"

/** How many times as fast as usual the time goes by for the game. */
const PACE = 8

/**
 * Lets the game do as many steps in each frame as it can. A frame takes long without a
 * graphics card, so that a test takes as long as the frames that it waits for.
 */
export const hurry = (page: Page) =>
  page.addInitScript((pace) => {
    const now = performance.now.bind(performance)
    performance.now = () => now() * pace
  }, PACE)
