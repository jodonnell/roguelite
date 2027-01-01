import type { Run } from "@/src/sim/state"
import { show } from "@/src/sim/tricks/around"
import { memoryOf, type Trick } from "./trick"

/** For so many steps they carry the hero up, and so fast. */
export const FLIES_STEPS = 46
const LIFT = 9.5
const GRIP = 2.4
/** With tired ones it comes down no faster than this. */
const GLIDES = 6
/** They beat once in so many steps. */
export const BEAT_STEPS = 15

export const wingsOf = memoryOf("henWings", () => ({
  /** What is left in them, in steps. */
  breath: FLIES_STEPS,
  /** For how many steps they have been open, or 0. */
  open: 0,
  /** Whoever drops through a platform holds jump too, and isn't to be lifted back up. */
  isDropping: false,
}))

/** Whether they carry it: it holds on to nothing else, and doesn't go down by itself. */
const isCarried = ({ hero }: Run) =>
  !hero.isGrounded &&
  hero.held.jump &&
  hero.cling === 0 &&
  (hero.move === "free" || hero.move === "swing")

export const henWings: Trick = {
  step(run) {
    const wings = wingsOf(run)
    const { hero } = run
    if (hero.isGrounded) wings.breath = FLIES_STEPS
    if (!hero.held.jump) wings.isDropping = false
    else if (hero.held.down && wings.open === 0) wings.isDropping = true
    if (!isCarried(run) || wings.isDropping) {
      wings.open = 0
      return
    }
    // A jump is as high as ever before they open.
    if (wings.open === 0 && hero.vy < -LIFT / 2) return
    const back = { x: hero.x, y: hero.y - hero.height * 0.6 }
    if (wings.open === 0 && wings.breath > 0) {
      show(run, "henWings", "opens", back)
    }
    wings.open += 1
    if (wings.breath === 0) {
      hero.vy = Math.min(hero.vy, GLIDES)
      return
    }
    hero.isJumping = false
    hero.vy = Math.max(-LIFT, hero.vy - GRIP)
    wings.breath -= 1
    if (wings.breath === 0) show(run, "henWings", "tires", back)
    else if (wings.open % BEAT_STEPS === 0) {
      show(run, "henWings", "beats", back)
    }
  },
}
