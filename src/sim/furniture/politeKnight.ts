import { CELL } from "@/src/sim/grid"
import {
  boxAround,
  isPeaceful,
  secretOf,
  solve,
} from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

export const KNIGHT = { width: 84, height: 168 }
const GREETS_WITHIN = 4.5 * CELL
/** How far it bows by itself, and how long one has to bow back. */
const GREETS_BY = 0.45
const BOW_STEPS = 50
const GREET_SPEED = 0.02
/** A well-mannered ringer bows by itself, and not for as long. */
const EAGER = 3
/** For so long it won't look at whoever has struck it. */
const HUFF_STEPS = 260

const isBefore = ({ x, y }: Piece, { hero }: Run) =>
  Math.abs(hero.x - x) < GREETS_WITHIN && Math.abs(hero.y - y) < CELL

/** Down is held, and nothing else is done. */
const isBowing = ({ x }: Piece, { hero }: Run) =>
  hero.held.down &&
  hero.isGrounded &&
  hero.move === "free" &&
  Math.abs(hero.vx) < 1 &&
  (x - hero.x) * hero.facing > 0

/** Bows for a foe that has just fallen. The knight takes it for its own. */
const isWellMannered = ({ odd }: Run) => (odd.bow?.steps ?? 0) > 0

/** An empty suit of armor with very good manners. `turn` is how far it bows. */
export const politeKnight: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "gives"
      ? []
      : [boxAround(piece, KNIGHT.width / 2, KNIGHT.height)],
  struck(piece, run) {
    setState(piece, "huffs")
    tell(run, piece, "huffs", { x: piece.x, y: piece.y - KNIGHT.height })
  },
  step(piece, run) {
    // It looks at whoever is there, unless it is cross.
    const side = run.hero.x < piece.x ? -1 : 1
    if (piece.state === "gives") return
    if (piece.state === "huffs") {
      piece.vx = -side
      piece.turn = Math.max(0, piece.turn - 3 * GREET_SPEED)
      if (piece.steps >= HUFF_STEPS) setState(piece, "")
      return
    }
    piece.vx = side
    if (!isPeaceful(run) || !isBefore(piece, run)) {
      if (piece.state !== "") setState(piece, "")
      piece.turn = Math.max(0, piece.turn - GREET_SPEED)
      return
    }
    if (piece.state === "") {
      setState(piece, "greets")
      tell(run, piece, "creaks", { x: piece.x, y: piece.y - KNIGHT.height })
    }
    const isMannered = isWellMannered(run)
    if (!isMannered && !isBowing(piece, run)) {
      const by = Math.sign(GREETS_BY - piece.turn) * GREET_SPEED
      const isThere = Math.abs(GREETS_BY - piece.turn) < GREET_SPEED
      piece.turn = isThere ? GREETS_BY : piece.turn + by
      return
    }
    piece.turn = Math.min(
      1,
      piece.turn + ((1 - GREETS_BY) / BOW_STEPS) * (isMannered ? EAGER : 1),
    )
    if (piece.turn < 1) return
    setState(piece, "gives")
    tell(run, piece, "gives", { x: piece.x, y: piece.y - KNIGHT.height })
    const laid = secretOf(run, piece)
    if (laid) solve(run, laid)
  },
}
