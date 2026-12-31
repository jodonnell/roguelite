import type { Page } from "@playwright/test"

/**
 * Leaves the glass of rooms and pages unpainted and the page empty, for a test that is
 * about something else. Without a graphics card, both take most of a slow computer: a
 * frame took a quarter of a second at GitHub. All code of the game still runs. A run
 * waits for its first room, so it is told that no room can be painted.
 */
export const paintNothing = (page: Page) =>
  page.addInitScript(() => {
    const nothing = () => {}
    Object.assign(WebGL2RenderingContext.prototype, {
      drawArrays: nothing,
      drawArraysInstanced: nothing,
      drawElements: nothing,
      drawElementsInstanced: nothing,
    })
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
