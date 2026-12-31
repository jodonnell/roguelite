/** Closes the game. A browser may refuse, and then it is told so. */
export type Quit = (onRefused: () => void) => void

/** So long a window that may be closed takes at most until it is gone. */
const CLOSING_MS = 500

/**
 * A browser lets a page close its window if nothing else was seen in it before, as when
 * it was started with the address of the game. `onLeave` is for what is to be kept.
 */
export const createQuit =
  (onLeave: () => void): Quit =>
  (onRefused) => {
    onLeave()
    window.close()
    setTimeout(() => {
      if (window.closed) return
      // At least the buttons of the window are seen then.
      if (document.fullscreenElement) void document.exitFullscreen()
      onRefused()
    }, CLOSING_MS)
  }
