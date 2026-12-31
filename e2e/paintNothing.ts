import type { Page } from "@playwright/test"

/**
 * Leaves the glass of rooms and pages unpainted, for a test that is about something
 * else. Painting takes most of a slow computer. A run waits for its first room, so it
 * is told that no room can be painted.
 */
export const paintNothing = (page: Page) =>
  page.addInitScript(() => {
    Object.assign(window, {
      Worker: class extends EventTarget {
        onerror?: () => void
        postMessage(job: { kind?: string }) {
          if (job.kind) setTimeout(() => this.onerror?.())
        }
        terminate() {}
      },
    })
  })
