import { giveBoon } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import { tellFound } from "@/src/sim/secrets/low/low"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** What it has a word for. */
export const ACTS = [
  "comes",
  "hops",
  "strikes",
  "dashes",
  "turns",
  "waits",
] as const
type Act = (typeof ACTS)[number]

/** What it may be ahead with, and how often that has to be done. */
export const AHEAD: readonly Readonly<{ act: Act; times: number }>[] = [
  { act: "turns", times: 6 },
  { act: "hops", times: 4 },
  { act: "strikes", times: 3 },
]
/** How high its middle is. */
export const BOOK_AT = 232
const READS_WITHIN = 3.4 * CELL
/** It keeps no more lines than fit on its page. */
export const LINES_KEPT = 5
const WAITS_FOR = 150
/** Whoever does something else for so long has not done it. */
const FORGETS = 200
const WRITES = 80
/** The part of its health that one gets up with. */
const GETS_UP_WITH = 0.35

/** What the hero does now, as bits: in the air, at a blow, in a dash. */
const doingOf = ({ hero }: Run) =>
  (hero.isGrounded ? 0 : 1) +
  (hero.held.attack ? 2 : 0) +
  (hero.move === "dash" ? 4 : 0)

const write = (piece: Piece, run: Run, act: Act) => {
  piece.met = [...piece.met, ACTS.indexOf(act)].slice(-LINES_KEPT)
  piece.steps = 0
  const { act: wanted, times } = AHEAD[piece.length]
  const at = { x: piece.x, y: piece.y - BOOK_AT }
  if (act !== wanted) {
    tell(run, piece, "writes", at)
    return
  }
  piece.spin += 1
  piece.turn = 0
  tell(run, piece, "gilds", at)
  if (piece.spin < times) return
  setState(piece, "true")
  tell(run, piece, "true", at)
}

/**
 * It writes down what one does before it. `length` is what it is ahead with, `spin` how
 * much of that was done by now, and `turn` for how long no more of it was. `vx` is the
 * way that the hero looked a step ago, and `vy` what it did.
 */
export const bookAhead: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "closed") return
    if (piece.state === "true") {
      if (piece.steps < WRITES) return
      setState(piece, "closed")
      giveBoon(run, { stat: "eggHealth", plus: GETS_UP_WITH })
      run.hero.eggs += 1
      tellFound(run, "bookAhead", { x: piece.x, y: piece.y - BOOK_AT })
      return
    }
    const { hero } = run
    const isRead =
      isPeaceful(run) &&
      Math.abs(hero.x - piece.x) < READS_WITHIN &&
      hero.y <= piece.y + 1 &&
      hero.y > piece.y - 4 * CELL
    if (!isRead) {
      setState(piece, "")
      piece.spin = 0
      return
    }
    const doing = doingOf(run)
    const [before, looked] = [piece.vy, piece.vx]
    piece.vy = doing
    piece.vx = hero.facing
    if (piece.state === "") {
      setState(piece, "reads")
      write(piece, run, "comes")
      return
    }
    piece.turn += 1
    if (piece.turn > FORGETS) piece.spin = 0
    const begins = (bit: number) => (doing & bit) > 0 && (before & bit) === 0
    if (begins(4)) write(piece, run, "dashes")
    else if (begins(2)) write(piece, run, "strikes")
    else if (begins(1) && hero.vy < 0) write(piece, run, "hops")
    else if (hero.facing !== looked) write(piece, run, "turns")
    else if (piece.steps >= WAITS_FOR) write(piece, run, "waits")
  },
}
