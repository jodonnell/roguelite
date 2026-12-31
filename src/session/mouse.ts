/** How far a mouse has to go until it is meant, in pixels of the window. */
export const WAKING_WAY = 10

type Place = Readonly<{ x: number; y: number }>

type Mouse = Readonly<{
  /** Called when a page comes: what comes to lie under it isn't pointed at. */
  sleep: () => void
  moveTo: (x: number, y: number) => void
  isAwake: () => boolean
}>

/** Tells a mouse that points at something from one that only lies there. */
export const createMouse = (): Mouse => {
  let at: Place | null = null
  let sleptAt: Place | null = null
  let isAwake = true
  return {
    sleep() {
      sleptAt = at
      isAwake = false
    },
    moveTo(x, y) {
      at = { x, y }
      sleptAt ??= at
      const way = Math.hypot(x - sleptAt.x, y - sleptAt.y)
      if (way >= WAKING_WAY) isAwake = true
    },
    isAwake: () => isAwake,
  }
}
