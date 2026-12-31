export type FullScreen = Readonly<{
  readonly isOn: boolean
  readonly canBe: boolean
  /** Turns it on or off. A browser may refuse, and wants a key or a click for it. */
  toggle: (onRefused: () => void) => void
}>

type Lockable = Readonly<{
  lock?: (codes: readonly string[]) => Promise<void>
}>

/** `onLeft` is called when the browser leaves it, and nobody asked the game to. */
export const createFullScreen = (onLeft: () => void): FullScreen => {
  let isLeaving = false
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) return
    if (!isLeaving) onLeft()
    isLeaving = false
  })
  return {
    get isOn() {
      return document.fullscreenElement !== null
    },
    get canBe() {
      return document.fullscreenEnabled
    },
    toggle(onRefused) {
      if (document.fullscreenElement) {
        isLeaving = true
        document.exitFullscreen().catch(() => {
          isLeaving = false
        })
        return
      }
      const page = document.documentElement
      page
        .requestFullscreen({ navigationUI: "hide" })
        .then(() => {
          // Esc pauses then, where the browser allows it. Held down, it still leaves.
          const { keyboard } = navigator as { keyboard?: Lockable }
          return keyboard?.lock?.(["Escape"])
        })
        .catch(() => {
          if (!document.fullscreenElement) onRefused()
        })
    },
  }
}
