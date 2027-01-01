import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { bowlOver } from "./fight"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const POT_HALF = 0.95 * CELL
export const POT_HIGH = 2.1 * CELL
/** What comes out of it goes so far up, and so far to each side. */
export const SOOT = { half: 1.4 * CELL, high: 4.6 * CELL }
export const SWELL_STEPS = 30
export const PUFF_STEPS = 24
/** So long it stays stopped up after the last of them has coughed. */
export const CHOKE_STEPS = SWELL_STEPS + PUFF_STEPS + 40
/** So many steps a cough takes for each cell of the flue: a hero who runs is as fast. */
const STEPS_A_CELL = 16
/** Those so near cough at once. */
const NEAR = 6
const DAMAGE = 36
/** How fast whoever stands on one is shot up. */
const LIFT = 32

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - POT_HALF,
    right: homeX + POT_HALF,
    top: homeY - POT_HIGH,
    bottom: homeY,
  },
]

const swell = (piece: Piece, run: Run) => {
  setState(piece, "swells")
  tell(run, piece, "swells")
}

/** A hero on it, or right over it, goes up with what comes out. It doesn't hurt. */
const lift = ({ homeX, homeY }: Piece, { hero }: Run) => {
  const over = homeY - POT_HIGH - hero.y
  const isOver =
    hero.vy >= 0 &&
    Math.abs(hero.x - homeX) < POT_HALF + hero.width / 2 &&
    over > -CELL / 4 &&
    over < SOOT.high / 2
  if (isOver)
    Object.assign(hero, { vy: -LIFT, isGrounded: false, isJumping: false })
}

/**
 * A pot on a roof. All of them end in the same flue: so whoever strikes one stops it up,
 * and it coughs out of all the others, the nearest first. `spin` is how long that takes.
 */
export const chimneyPot: FurnitureKind = {
  ledges: ({ homeX, homeY }) => [
    {
      left: homeX - POT_HALF,
      right: homeX + POT_HALF,
      y: homeY - POT_HIGH,
    },
  ],
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    const all = run.rooms[run.at].pieces.filter(
      ({ kind }) => kind === piece.kind,
    )
    if (all.some(({ state }) => state !== "")) return
    for (const one of all.filter((other) => other !== piece)) {
      one.met = []
      setState(one, "waits")
      one.spin =
        Math.max(0, Math.abs(one.homeX - piece.homeX) / CELL - NEAR) *
        STEPS_A_CELL
      if (one.spin === 0) swell(one, run)
    }
    setState(piece, "chokes")
    tell(run, piece, "chokes")
    piece.spin = 0
    piece.spin = Math.max(...all.map(({ spin }) => spin)) + CHOKE_STEPS
  },
  step(piece, run) {
    const { state, steps, homeX, homeY } = piece
    if (state === "chokes" && steps >= piece.spin) setState(piece, "")
    if (state === "waits" && steps >= piece.spin) {
      swell(piece, run)
    }
    if (state === "swells" && steps >= SWELL_STEPS) {
      setState(piece, "puffs")
      tell(run, piece, "puffs")
    }
    if (state !== "puffs") return
    lift(piece, run)
    const top = homeY - POT_HIGH
    const soot = {
      left: homeX - SOOT.half,
      right: homeX + SOOT.half,
      top: top - SOOT.high * Math.min(1, steps / 8),
      bottom: top,
    }
    bowlOver(piece, run, soot, DAMAGE, ({ x }) => (x < homeX ? -1 : 1))
    if (steps >= PUFF_STEPS) setState(piece, "")
  },
}
