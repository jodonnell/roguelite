import { mightOf } from "@/src/sim/finds/harm"
import { isAtFullTilt, isGalloping } from "@/src/sim/heroes/knacks/warhorse"
import { launch } from "@/src/sim/shots"
import { show } from "@/src/sim/tricks/around"
import { scatter } from "./ofKnack"
import { at, type Trick } from "./trick"

/** So often in a gallop a hoof strikes one. */
const EVERY = 7
const LASTS = [40, 80, 80]
const SIZE = 40
const PART = 0.45
const BEHIND = 40
/** At full tilt they fly this often. */
const FLIES_EVERY = 21
const FLYING = {
  look: "spark",
  size: 30,
  speed: 18,
  lasts: 45,
  part: 0.6,
} as const

export const thunderHooves: Trick = {
  step(run, level) {
    const { hero, step } = run
    const { knack } = hero
    if (knack?.of !== "warhorse" || !isGalloping(knack)) return
    if (!hero.isGrounded || step % EVERY !== 0) return
    const x = hero.x - hero.facing * BEHIND
    show(run, "thunderHooves", "strikes", { x, y: hero.y })
    launch(run, {
      look: "flame",
      isFriendly: true,
      isLight: true,
      size: SIZE,
      damage: mightOf(run) * PART,
      gravity: 0,
      x,
      y: hero.y,
      vx: 0,
      vy: 0,
      lasts: at(level, LASTS),
      goesOn: true,
    })
    if (level < 3 || !isAtFullTilt(knack) || step % FLIES_EVERY !== 0) return
    scatter(run, { x, y: hero.y - SIZE }, 1, FLYING)
  },
}
