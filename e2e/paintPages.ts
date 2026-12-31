import type { Page } from "@playwright/test"
import type { PlateName } from "../src/draw/pages/plates"

/**
 * Has only these pages painted, for a test that doesn't look at the others. All of them
 * are painted ahead, which takes a slow computer longer than the rooms of a castle. That
 * each can be painted is seen in `limits.spec.ts`.
 *
 * It also tells of each worker that fails. The game stops that one and shows something
 * plain in place of what it painted, so nobody would hear of it.
 */
export const paintPages = (page: Page, names: readonly PlateName[]) =>
  page.addInitScript((wanted: readonly string[]) => {
    Object.assign(window, {
      Worker: class extends Worker {
        constructor(...how: ConstructorParameters<typeof Worker>) {
          super(...how)
          this.addEventListener("error", ({ message }) =>
            console.error(`A worker failed: ${message}`),
          )
        }
        override postMessage(job: unknown) {
          const isPage = typeof job === "string"
          if (!isPage || wanted.includes(job)) super.postMessage(job)
          else setTimeout(() => this.onerror?.(new ErrorEvent("error")))
        }
      },
    })
  }, names)
