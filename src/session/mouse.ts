/** How far a mouse has to go until it is meant, in pixels of the window. */
export const WAKING_WAY = 10
/** For how long a page has to be there until any click turns it, in seconds. */
export const TURNS_AFTER = 0.5

type Place = Readonly<{ x: number; y: number }>

type Mouse = Readonly<{
  /** Called when a page comes: what comes to lie under it isn't pointed at. */
  sleep: () => void
  /** Called as time goes by on a page. */
  wait: (seconds: number) => void
  moveTo: (x: number, y: number) => void
  isAwake: () => boolean
  /** Whether a click counts where there is nothing to point at, but only to go on. */
  canTurn: () => boolean
}>

/** Tells a mouse that points at something from one that only lies there. */
export const createMouse = (): Mouse => {
  let at: Place | null = null
  let sleptAt: Place | null = null
  let isAwake = true
  let waited = 0
  return {
    sleep() {
      sleptAt = at
      isAwake = false
      waited = 0
    },
    wait(seconds) {
      waited += seconds
    },
    moveTo(x, y) {
      at = { x, y }
      sleptAt ??= at
      const way = Math.hypot(x - sleptAt.x, y - sleptAt.y)
      if (way >= WAKING_WAY) isAwake = true
    },
    isAwake: () => isAwake,
    canTurn: () => isAwake || waited >= TURNS_AFTER,
  }
}
