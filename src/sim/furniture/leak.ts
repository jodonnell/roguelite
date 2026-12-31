import { giveBoon } from "@/src/sim/folk/boons"
import { tellFound } from "@/src/sim/secrets/low/low"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, setState, tell } from "./piece"

export const PAIL = { width: 56, height: 54 }
/** From one drop to the next, and how long each of them falls. */
export const DROP_EVERY = 56
export const FALLS = 26
/** So many drops fill the pail. */
export const PAIL_FULL = 6
/** The frog takes a look at the hero first. */
export const SHOWS_AFTER = 70

export const mateOf = (run: Run, kind: "leak" | "pail") =>
  run.rooms[run.at].pieces.find((piece) => piece.kind === kind)

/** `length` is how many cells it falls, and `spin` how many drops are in the pail. */
export const leak: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "full") {
      if (piece.steps !== SHOWS_AFTER) return
      const at = { x: piece.x, y: piece.y - PAIL.height }
      giveBoon(run, { stat: "airJumps", plus: 1 })
      run.hero.airJumps += 1
      tell(run, piece, "leaps", at)
      tellFound(run, "leak", at)
      return
    }
    if (piece.steps < DROP_EVERY) return
    piece.steps = 0
    if (!isPeaceful(run)) return
    const pail = mateOf(run, "pail")
    if (pail?.state !== "under") {
      tell(run, piece, "plips")
      return
    }
    piece.spin += 1
    tell(run, piece, `plings${piece.spin}`, {
      x: piece.x,
      y: piece.y - PAIL.height,
    })
    if (piece.spin >= PAIL_FULL) setState(piece, "full")
  },
}
