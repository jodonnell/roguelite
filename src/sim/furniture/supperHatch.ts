import { giveBoon } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import { tellFound } from "@/src/sim/secrets/low/low"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { feed } from "@/src/sim/tricks/honey"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How high its shelf is over the floor, and how large the hole over that is. */
export const HATCH = { sill: 74, width: 108, height: 124 }
/** It doesn't let anybody come nearer than this. */
const MINDS_WITHIN = 4.6 * CELL
/** So long it takes to be out of sight. */
export const GOES_STEPS = 34
/** It has pulled at its rope for so long before it gives in. */
const PULLS = 44
const EATS_WITHIN = 58
export const EATS_STEPS = 60
/** What is left in one's pockets: each foe that falls is worth a bite. */
const LEFTOVERS = 2

export const mateOfHatch = ({ rooms }: Run, { vx }: Piece) =>
  rooms[vx]?.pieces.find(({ kind }) => kind === "supperHatch")

const isBy = ({ x, y }: Piece, { hero }: Run, within: number) =>
  Math.abs(hero.x - x) < within && Math.abs(hero.y - y) < 3 * CELL

/**
 * One of two that share a supper and a rope. `vx` is the room of the other. It is
 * "here" or "away", "goes", or is "cut" for good. Then the other one is "held".
 */
export const supperHatch: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ state, x, y }) =>
    state === "cut" || state === "eaten"
      ? []
      : [boxAround({ x, y }, HATCH.width / 2, HATCH.sill + HATCH.height)],
  struck(piece, run) {
    const at = { x: piece.x, y: piece.y - HATCH.sill }
    if (piece.state !== "away" || !isPeaceful(run)) {
      tell(run, piece, "rattles", at)
      return
    }
    setState(piece, "cut")
    tell(run, piece, "snaps", at)
  },
  step(piece, run) {
    const { state, steps } = piece
    const mate = mateOfHatch(run, piece)
    if (!mate || !isPeaceful(run)) return
    const at = { x: piece.x, y: piece.y - HATCH.sill }
    if (state === "here" && isBy(piece, run, MINDS_WITHIN)) {
      const isHeld = mate.state === "cut"
      setState(piece, isHeld ? "held" : "goes")
      tell(run, piece, isHeld ? "jerks" : "goes", at)
    } else if (state === "goes" && steps >= GOES_STEPS) {
      setState(piece, "away")
      setState(mate, "here")
    } else if (
      state === "held" &&
      steps >= PULLS &&
      run.hero.isGrounded &&
      isBy(piece, run, EATS_WITHIN)
    ) {
      setState(piece, "eaten")
      tell(run, piece, "opens", at)
    } else if (state === "eaten" && steps === EATS_STEPS) {
      const { hero, stats } = run
      const before = hero.health
      feed(run, stats.health)
      const value = Math.round(hero.health - before)
      if (value > 0) run.events.push({ type: "cake", value, ...at })
      giveBoon(run, { stat: "healthPerFoe", plus: LEFTOVERS })
      tellFound(run, "supper", at)
    }
  },
}
