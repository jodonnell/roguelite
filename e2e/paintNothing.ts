import type { Page } from "@playwright/test"
import { drawNothing } from "./drawing"

/**
 * Leaves the glass of rooms and pages unpainted and the page empty, for a test that is
 * about something else. Both take most of a slow computer. A run waits for its first
 * room, so it is told that no room can be painted.
 */
export const paintNothing = async (page: Page) => {
  await drawNothing(page)
  await page.addInitScript(() => {
    Object.assign(window, {
      Worker: class extends EventTarget {
        onerror?: () => void
        postMessage(job: string | { kind?: string }) {
          if (typeof job === "string" || job.kind)
            setTimeout(() => this.onerror?.())
        }
        terminate() {}
      },
    })
  })
}
