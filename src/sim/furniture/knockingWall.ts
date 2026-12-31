import { goIn } from "@/src/sim/hidden/goIn"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

export const WALL = { width: 150, height: 210 }
/** For so long one has to stand still before he dares to knock. */
export const PATIENCE = 10 * 60
/** He says it again after so long. */
const AGAIN_STEPS = 7 * 60
/** Two, one, three: when each knock comes, from the first. */
export const KNOCKS = [0, 20, 100, 180, 200, 220] as const
/** Which of the pauses between them are long. */
const PAUSES = KNOCKS.slice(1).map((at, i) => at - KNOCKS[i] > 40)
/** Whoever is heavy-handed takes its time, even over a short one. */
const SHORT = 54
const LONG = 200
const SAME_BLOW = 7
/** Up has to be held for so long once it is a door. */
const OPENS_STEPS = 24

/** Whether the last blows were like his knocks. */
const isAnswer = (at: readonly number[]) => {
  const last = at.slice(-KNOCKS.length)
  if (last.length < KNOCKS.length) return false
  return PAUSES.every((isLong, i) => {
    const pause = last[i + 1] - last[i]
    return isLong ? pause > SHORT && pause <= LONG : pause <= SHORT
  })
}

const isWaiting = ({ hero }: Run) =>
  hero.isGrounded &&
  hero.move === "free" &&
  Math.abs(hero.vx) < 0.5 &&
  !Object.values(hero.held).some(Boolean)

const hasBeenThere = ({ hidden }: Run) =>
  !!hidden.lore?.seen.includes("otherSide")

/** Once one of them has been there, it is a door like others. */
const stepDoor = (piece: Piece, run: Run) => {
  if (piece.state !== "door") setState(piece, "door")
  const { hero } = run
  const isAsked =
    hero.held.up &&
    hero.isGrounded &&
    hero.move === "free" &&
    Math.abs(hero.x - piece.x) < WALL.width / 2 &&
    Math.abs(hero.y - piece.y) < 2
  const by = (isAsked ? 1 : -1) / OPENS_STEPS
  piece.turn = Math.max(0, Math.min(1, piece.turn + by))
  if (piece.turn >= 1) goIn(piece, run)
}

/**
 * A wall that somebody is behind. For who stands still for long enough he knocks: two,
 * one, three. Whoever knocks back like that is let in. `met` has the times of its last
 * blows, and `length` for how long the hero has waited.
 */
export const knockingWall: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "door"
      ? []
      : [boxAround(piece, WALL.width / 2, WALL.height)],
  struck(piece, run) {
    // Who has a blade in each hand still knocks only once.
    if (run.step - (piece.met.at(-1) ?? -Infinity) < SAME_BLOW) return
    piece.met = [...piece.met, run.step].slice(-KNOCKS.length)
    piece.length = 0
    const at = { x: piece.x, y: piece.y - WALL.height / 2 }
    tell(run, piece, "struck", at)
    if (!isAnswer(piece.met) || !isPeaceful(run)) return
    tell(run, piece, "answers", at)
    goIn(piece, run)
  },
  step(piece, run) {
    if (hasBeenThere(run) && !run.hidden.going) {
      stepDoor(piece, run)
      return
    }
    piece.length = isWaiting(run) && isPeaceful(run) ? piece.length + 1 : 0
    const since = (piece.length - PATIENCE) % AGAIN_STEPS
    if (piece.length < PATIENCE) return
    if (!(KNOCKS as readonly number[]).includes(since)) return
    piece.trembles = 10
    tell(run, piece, "knocks", { x: piece.x, y: piece.y - WALL.height / 2 })
  },
}
