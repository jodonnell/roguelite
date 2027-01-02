import { isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type Foe, type FoeKind, wayToHero } from "./foe"
import { leapAtHero } from "./leap"

/** It has legs for no more than this, and some of a swarm are always ahead. */
const SCURRY_SPEED = 3
const QUICKER = 0.45
/** They see from afar, but only jump from near. */
const NOTICES = 13 * CELL
const JUMPS_FROM = 3 * CELL
/** From here each picks a place of its own, so that they don't stand in one heap. */
const CROWDS = 1.3 * CELL
/** As many letters as there are pictures of. */
export const LETTERS = ["a", "b", "i"] as const

/** Which letter it is. */
export const letterOf = ({ id }: Pick<Foe, "id">) =>
  LETTERS[id % LETTERS.length]

const leap = leapAtHero({
  noticesWithin: JUMPS_FROM,
  idleSteps: 46,
  windupSteps: 44,
  restSteps: 64,
  up: 10.5,
  across: 7,
  flightSteps: 18,
})

/**
 * A letter that got off the page, with one bite in it. They come in a swarm, and each
 * goes down with one blow: hit them before they jump.
 */
export const alphabite: FoeKind = {
  name: "Alphabite",
  mark: "P",
  width: 44,
  height: 46,
  health: 4,
  weight: 0.5,
  touch: 6,
  gold: 2,
  goesWith: ["alphabite", "slipsmith", "rubric"],
  bestWith: ["alphabite"],
  act(foe, run) {
    leap(foe, run)
    if (foe.mood !== "idle" || !foe.isGrounded) return
    const { x, y, distance } = wayToHero(foe, run)
    if (distance > NOTICES || Math.abs(y) > 3 * CELL) return
    const { grid } = run.rooms[run.at]
    const stopsAt = CROWDS + (foe.id % 4) * (foe.width / 2)
    if (Math.abs(x) < stopsAt || isLedgeAhead(foe, grid, foe.facing)) return
    foe.vx = foe.facing * (SCURRY_SPEED + (foe.id % 3) * QUICKER)
  },
}
