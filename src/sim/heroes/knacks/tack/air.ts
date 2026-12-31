import type { Run } from "@/src/sim/state"

/*
 * With the shoe of the weathervane a gallop goes on in the air, level, from the top of
 * a jump on, for as long as jump is held. It has to come down now and then.
 */

type OnAir = {
  /** For how many steps it has run on air since it left the ground. */
  onAir: number
}

/** That is a little less than a screen. */
const AIR_STEPS = 66
/** What it falls in a step while jump is held is a little less than this. */
const WEIGHTLESS = 0.5

export const isOnAir = ({ onAir }: OnAir) => onAir > 0 && onAir < AIR_STEPS

/** The part of it that is left. */
export const airLeft = ({ onAir }: OnAir) => 1 - onAir / AIR_STEPS

/** Keeps it up. Tells whether it has just begun to. */
export const runOnAir = (
  state: OnAir,
  { hero, finds, stats }: Run,
  isGalloping: boolean,
): boolean => {
  if (hero.isGrounded) {
    state.onAir = 0
    return false
  }
  if (!finds.has.includes("weathervaneShoe")) return false
  const isHeld = isGalloping && hero.held.jump && hero.move === "free"
  if (!isHeld) {
    // Whoever lets go falls, and may catch itself once more, for what is left.
    return false
  }
  if (state.onAir >= AIR_STEPS || hero.vy < -WEIGHTLESS) return false
  state.onAir += 1
  hero.vy = -WEIGHTLESS * stats.gravity
  return state.onAir === 1
}
