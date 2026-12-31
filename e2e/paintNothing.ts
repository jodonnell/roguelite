import type { Page } from "@playwright/test"

/**
 * Leaves the glass of rooms and pages unpainted, for a test that is about something
 * else. Painting takes most of a slow computer.
 */
export const paintNothing = (page: Page) =>
  page.addInitScript(() => {
    Object.assign(window, {
      Worker: class extends EventTarget {
        postMessage() {}
        terminate() {}
      },
    })
  })
