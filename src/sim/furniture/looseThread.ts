import { giveWards } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import { answerHigh } from "@/src/sim/secrets/high/lore"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

/** How large the knitting is to each side of its middle, and how high that is. */
export const KNITTED = { wide: 96, tall: 72, high: 206 }
/** How far away from it the end of its thread lies. */
export const THREAD_END = 150
const CAUGHT_WITHIN = 30
/** So far one has to get from there before all of it is undone. */
export const THREAD_LONG = 8 * CELL
/** It has so many rows. */
export const ROWS = 12
/** A torn thread is knitted in again, a bit in each step, by nobody. */
const KNITS_BY = 0.02
const HANGS = 26
const MOTHS = 2

/** All of this is too much for a thread. */
const JERKS: readonly Hero["move"][] = [
  "swing",
  "plunge",
  "dash",
  "knack",
  "hurt",
]

/**
 * A knitted picture with a loose end. It catches on whoever walks by, and the picture
 * comes undone as far as that one goes away. `turn` is how much of it has, up to 1, `vx`
 * to which side its end lies, and `vy` the step in which it was last in sight.
 */
export const looseThread: FurnitureKind = {
  step(piece, run) {
    const { hero, step } = run
    const isLeft = step !== piece.vy + 1
    piece.vy = step
    if (piece.state === "undone") return
    if (piece.state === "held") {
      if (isLeft || JERKS.includes(hero.move) || !isPeaceful(run)) {
        setState(piece, "snapped")
        tell(run, piece, "snaps", { x: hero.x, y: hero.y - 20 })
        return
      }
      const far = Math.hypot(hero.x - piece.x, hero.y - piece.y) - THREAD_END
      const now = Math.min(1, Math.max(piece.turn, far / THREAD_LONG))
      const middle = { x: piece.x, y: piece.y - KNITTED.high }
      const isRow = Math.floor(now * ROWS) > Math.floor(piece.turn * ROWS)
      piece.turn = now
      if (now >= 1) {
        setState(piece, "undone")
        giveWards(run, MOTHS)
        answerHigh(run, piece, middle)
      } else if (isRow) tell(run, piece, "undoes", middle)
      return
    }
    if (piece.state === "snapped" && piece.steps < HANGS) return
    piece.turn = Math.max(0, piece.turn - KNITS_BY)
    if (piece.turn > 0) return
    if (piece.state !== "") setState(piece, "")
    const end = piece.x + piece.vx * THREAD_END
    const isCaught =
      isPeaceful(run) &&
      hero.isGrounded &&
      !JERKS.includes(hero.move) &&
      Math.abs(hero.x - end) < CAUGHT_WITHIN &&
      Math.abs(hero.y - piece.y) < 1
    if (!isCaught) return
    setState(piece, "held")
    tell(run, piece, "catches", { x: end, y: piece.y })
  },
}
