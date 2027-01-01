import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** All of it is measured from the middle of his feet. He looks to the left. */
export const MOUTH = { aside: -4 * CELL, high: 6 * CELL }
export const TONGUE_LENGTH = 17 * CELL
/** How far off he can still lick up a foe. */
export const REACH = 15 * CELL
export const KNEE = { from: -7 * CELL, to: -3.4 * CELL, high: 3 * CELL }
export const HEAD = { from: -3.4 * CELL, to: 3.4 * CELL, high: 8.5 * CELL }
const BELLY = { from: -4.4 * CELL, to: 4.6 * CELL, high: 3.4 * CELL }

/** He takes a breath first. */
export const WAKE_STEPS = 34
const OUT_STEPS = 9
const HOLD_STEPS = 330
/** Slow enough to be a ride for whoever is still on it. */
const IN_STEPS = 70
const LICK_STEPS = 26
const DAMAGE = 55

const mouthOf = ({ x, y }: Piece) => ({
  x: x + MOUTH.aside,
  y: y - MOUTH.high,
})

/** The nearest foe that is before him, and near enough. */
const preyOf = (
  piece: Piece,
  { rooms, at }: Run,
  reach = REACH,
): Foe | undefined => {
  const mouth = mouthOf(piece)
  const farTo = ({ x, y }: Foe) => Math.hypot(x - mouth.x, y - mouth.y)
  return rooms[at].foes
    .filter((foe) => foe.x < mouth.x && farTo(foe) < reach)
    .sort((a, b) => farTo(a) - farTo(b))[0]
}

const partOf = ({ state, steps }: Piece): number => {
  if (state === "reaches") return Math.min(1, steps / OUT_STEPS)
  if (state === "holds") return 1
  if (state === "rolls") return Math.max(0, 1 - steps / IN_STEPS)
  if (state !== "licks") return 0
  const back = (steps - OUT_STEPS) / (LICK_STEPS - OUT_STEPS)
  return Math.max(0, Math.min(steps / OUT_STEPS, 1 - back))
}

const lick = (piece: Piece, run: Run) => {
  const prey = foeWith(run, piece.spin)
  if (prey) {
    piece.vx = prey.x - mouthOf(piece).x
    piece.vy = prey.y - prey.height / 2 - mouthOf(piece).y
  }
  if (piece.steps === OUT_STEPS && prey) {
    tell(run, piece, "licks", { x: prey.x, y: prey.y })
    hurtFoe(run, prey, DAMAGE, 1)
  }
  if (piece.steps >= LICK_STEPS) setState(piece, "")
}

/** From here on, he does the next thing after so many steps. */
const NEXT: Readonly<Record<string, readonly [number, string]>> = {
  reaches: [OUT_STEPS, "holds"],
  holds: [HOLD_STEPS, "rolls"],
  rolls: [IN_STEPS, ""],
}

const boxes = ({ x, y }: Piece): Box[] => [
  {
    left: x + BELLY.from,
    right: x + BELLY.to,
    top: y - BELLY.high,
    bottom: y,
  },
]

/** He was called by the bell on his desk, and not poked: then he serves anybody. */
const CALLED = "called"

/** Calls him, if he has nothing to do and somebody waits. Tells whether he comes. */
export const callToad = (piece: Piece, run: Run): boolean => {
  if (piece.state !== "" || !preyOf(piece, run, Infinity)) return false
  setState(piece, CALLED)
  tell(run, piece, "croaks")
  return true
}

/**
 * A toad who waits to be called in. Whoever pokes him wakes him, and he puts out his
 * tongue: at a foe, or right across the room, where it can be walked on.
 *
 * `turn` is how far it is out, `spin` whom it is after, and `vx` and `vy` lead from his
 * mouth to where that is.
 */
export const toad: FurnitureKind = {
  ledges(piece) {
    const { x, y, turn, state } = piece
    const mouth = mouthOf(piece)
    const at = ({ from, to, high }: typeof HEAD): Ledge => ({
      left: x + from,
      right: x + to,
      y: y - high,
    })
    const isLedge = turn > 0 && state !== "licks"
    const tongue = {
      left: mouth.x - TONGUE_LENGTH * turn,
      right: mouth.x,
      y: mouth.y,
    }
    return [isLedge ? tongue : NOWHERE, at(KNEE), at(HEAD)]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    if (piece.state !== "") return
    setState(piece, "wakes")
    tell(run, piece, "croaks")
  },
  step(piece, run) {
    const isCalled = piece.state === CALLED
    if ((isCalled || piece.state === "wakes") && piece.steps >= WAKE_STEPS) {
      const prey = preyOf(piece, run, isCalled ? Infinity : REACH)
      piece.spin = prey?.id ?? -1
      setState(piece, prey ? "licks" : "reaches")
      if (!prey) tell(run, piece, "reaches")
    }
    if (piece.state === "licks") lick(piece, run)
    const next = NEXT[piece.state]
    if (next && piece.steps >= next[0]) {
      setState(piece, next[1])
      if (next[1] === "rolls") tell(run, piece, "rolls")
    }
    piece.turn = partOf(piece)
  },
}
