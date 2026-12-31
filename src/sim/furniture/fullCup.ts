import { giveBoon } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { isPeaceful, partsOf, secretOf } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How high it stands, and how much is in it: so many times it can be spilled. */
export const CUP_HIGH = 74
export const TEA = 3
const TAKEN_WITHIN = 40
const PUT_WITHIN = 46
/** It is filled again after so long. Nobody sees by whom. */
const FILLS_AFTER = 50
/** Whoever comes down faster than this spills. From two cells up, one does. */
const HARD = 17
/** So much harder the hero hits until it falls, for each third that is left of it. */
const HARDER = 0.06

const ROUGH: readonly Hero["move"][] = [
  "swing",
  "plunge",
  "dash",
  "knack",
  "hurt",
]

const goBack = (piece: Piece) => {
  setState(piece, "back")
  Object.assign(piece, { x: piece.homeX, y: piece.homeY, vx: 0 })
}

/** Whether something has just shaken it. `vx` is how fast it fell a step ago. */
const isShaken = (piece: Piece, { hero }: Run) => {
  const isRough = ROUGH.includes(hero.move)
  const hasBegun = isRough && piece.turn === 0
  piece.turn = isRough ? 1 : 0
  const hasLanded = hero.isGrounded && piece.vx > HARD
  piece.vx = hero.isGrounded ? 0 : hero.vy
  return hasBegun || hasLanded
}

const carry = (piece: Piece, run: Run, isLeft: boolean) => {
  const { hero } = run
  if (isLeft || !isPeaceful(run) || run.ending) {
    goBack(piece)
    return
  }
  const isSpilled = isShaken(piece, run)
  Object.assign(piece, { x: hero.x, y: hero.y - hero.height })
  if (isSpilled) {
    piece.spin -= 1
    tell(run, piece, piece.spin > 0 ? "spills" : "empty")
    if (piece.spin === 0) goBack(piece)
    return
  }
  const laid = secretOf(run, piece)
  const saucer = laid && partsOf(run, laid)[1]
  const isThere =
    saucer &&
    hero.isGrounded &&
    Math.abs(hero.y - saucer.y) < 1 &&
    Math.abs(hero.x - saucer.x) < PUT_WITHIN
  if (!isThere) return
  setState(piece, "served")
  setState(saucer, "served")
  Object.assign(piece, { x: saucer.x, y: saucer.y })
  tell(run, piece, "served", { x: piece.x, y: piece.y - CUP_HIGH })
  giveBoon(run, { stat: "damage", times: 1 + piece.spin * HARDER })
  answerOddment(run, piece, { x: piece.x, y: piece.y - CUP_HIGH })
}

/**
 * A cup that is as full as it gets. `spin` is what is left in it. It rides on the head of
 * whoever takes it, and hasn't got a handle.
 */
export const fullCup: FurnitureKind = {
  step(piece, run) {
    // `vy` is the step in which it was last in sight.
    const isLeft = run.step !== piece.vy + 1
    piece.vy = run.step
    if (piece.state === "served") return
    if (piece.state === "carried") {
      carry(piece, run, isLeft)
      return
    }
    if (piece.state === "back") {
      if (piece.steps >= FILLS_AFTER) setState(piece, "")
      return
    }
    piece.spin = TEA
    const { hero } = run
    const isTaken =
      isPeaceful(run) &&
      hero.move === "free" &&
      Math.abs(hero.x - piece.x) < TAKEN_WITHIN &&
      Math.abs(hero.y - piece.y) < CELL
    if (!isTaken) return
    setState(piece, "carried")
    Object.assign(piece, { turn: 0, vx: 0 })
    tell(run, piece, "takes", { x: piece.x, y: piece.y - CUP_HIGH })
  },
}

/** Where it belongs. */
export const saucer: FurnitureKind = {}
