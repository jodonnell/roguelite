/**
 * After a stall, the game goes on from here instead of catching up on it all. Sped
 * up, it is as many times more.
 */
const MAX_STEPS_AT_ONCE = 5
/** If each frame is as long as a stall, the computer is slow: then the game keeps time. */
const MAX_STEPS_IF_SLOW = 15

/** Screens that show so many frames in a step, or a step in so many frames. */
const IN_TIME = [1, 2, 1 / 2, 1 / 3, 1 / 4]
/** A frame may be off by this part of a step, and still counts as in time. */
const OFF = 0.03
/** Only after so many frames in time is the screen trusted. */
const TRUSTED_AFTER = 8
/** By this part of a step, what is shown comes nearer to the newest step. */
const EASE = 0.015
/** So near to the end of a frame, a step is run in it and not in the next. */
const NEARLY = 0.98

/** Turns real time, in milliseconds, into steps of a fixed length. */
export type FixedStepClock = Readonly<{
  /** Counts from `now`, with some of a step already gone by: from 0 to 1. */
  reset: (now: number, alpha?: number) => void
  /** Runs the steps that are due by `now`. Within a step, it does nothing. */
  advance: (now: number) => void
  /** How much of a step has gone by since the last one, from 0 to 1. */
  alpha: (now: number) => number
}>

export const createFixedStepClock = (
  stepMs: number,
  step: () => void,
  /** How many times as fast as real time it goes now. */
  speed: () => number = () => 1,
): FixedStepClock => {
  let last = 0
  /** Time gone by that no step has been run for. */
  let backlog = 0
  let isStepping = false
  let inTime = 0
  /** How long the frame before this one was. */
  let lastPassed = 0

  /**
   * Most screens show a frame for each step. What is drawn lies between the last two
   * steps, so it depends on chance how far behind the newest it is: by up to a whole
   * frame. In time with the screen, each frame shows the newest step itself.
   */
  const keepTime = (passed: number) => {
    const frames = IN_TIME.find(
      (part) => Math.abs(passed / stepMs - part) < OFF,
    )
    inTime = frames && speed() === 1 ? inTime + 1 : 0
    if (!frames || inTime < TRUSTED_AFTER) return passed
    const frameMs = Math.min(1, frames) * stepMs
    const missing = frameMs * NEARLY - (backlog % frameMs)
    const eased = Math.max(-EASE * stepMs, Math.min(EASE * stepMs, missing))
    return frames * stepMs + eased
  }

  return {
    reset(now, alpha = 0) {
      last = now
      inTime = 0
      lastPassed = 0
      backlog = alpha * stepMs
    },
    advance(now) {
      if (isStepping) return
      const passed = Math.max(0, now - last)
      last = now
      // The same frame may ask twice.
      if (passed === 0) return
      backlog += keepTime(passed) * speed()
      const due = Math.floor(backlog / stepMs)
      backlog %= stepMs
      const usual = Math.ceil(Math.min(passed, lastPassed) / stepMs)
      const most = Math.min(
        MAX_STEPS_IF_SLOW,
        Math.max(MAX_STEPS_AT_ONCE, usual),
      )
      lastPassed = passed
      const steps = Math.min(due, most * speed())
      isStepping = true
      try {
        for (let i = 0; i < steps; i += 1) step()
      } finally {
        isStepping = false
      }
    },
    // It may be asked for a little before the last time it counted.
    alpha: (now) =>
      Math.max(0, Math.min(1, (backlog + (now - last) * speed()) / stepMs)),
  }
}
