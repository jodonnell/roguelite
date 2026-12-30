type Spring = Readonly<{
  /** Goes one step after the target, and tells where it is. */
  step: (target: number) => number
  kick: (by: number) => void
  set: (value: number) => void
  now: () => number
}>

/** Follows something, comes late, and swings past it. */
export const createSpring = (
  start: number,
  { stiffness, damping }: Readonly<{ stiffness: number; damping: number }>,
): Spring => {
  let value = start
  let speed = 0
  return {
    step(target) {
      speed = (speed + (target - value) * stiffness) * damping
      value += speed
      return value
    },
    kick(by) {
      speed += by
    },
    set(to) {
      value = to
    },
    now: () => value,
  }
}
