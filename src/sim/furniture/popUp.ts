import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import {
  type FurnitureKind,
  type Ledge,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** One scene folds away in so many steps, and then the other stands up in as many. */
export const FOLD_STEPS = 26
/** How fast paper throws a foe up that stood on it. */
const FLING = 17
const STUN_STEPS = 34
/** What is this heavy stays where it is. */
const STEADY_WEIGHT = 5

/** What stands up from the page, in cells: from the fold to its middle, and up. */
type PopUp = Readonly<{ at: number; wide: number; high: number }>

export const WOOD: readonly PopUp[] = [
  { at: -14, wide: 4, high: 3 },
  { at: -9, wide: 4, high: 6 },
  { at: -3.5, wide: 4, high: 8.5 },
  { at: 6, wide: 4, high: 3 },
  { at: 12, wide: 4, high: 5.5 },
]
export const CASTLE: readonly PopUp[] = [
  { at: 4.5, wide: 4, high: 3 },
  { at: 9.5, wide: 4, high: 6 },
  { at: 14.5, wide: 5, high: 9 },
  { at: -6, wide: 4, high: 3 },
  { at: -11.5, wide: 4, high: 5.5 },
]
/** The ribbons that turn the page, as far from the fold. */
export const TABS = [-17.5, 0, 17.5] as const
const TAB_HIGH = 1.4 * CELL

const ease = (part: number) => part * part * (3 - 2 * part)

/** How far the wood and the castle stand up now, from 0 to 1. */
export const standing = ({ state, steps }: Piece) => {
  const turned = steps / FOLD_STEPS
  const down = 1 - ease(Math.min(1, turned))
  const up = ease(Math.max(0, Math.min(1, turned - 1)))
  if (state === "toCastle") return { wood: down, castle: up }
  if (state === "toWood") return { wood: up, castle: down }
  return state === "castle" ? { wood: 0, castle: 1 } : { wood: 1, castle: 0 }
}

/** It is a ledge as soon as it is to come up, so that it takes along who is on it. */
const ledgeOf = (
  piece: Piece,
  { at, wide, high }: PopUp,
  part: number,
  isComing: boolean,
): Ledge =>
  part === 0 && !isComing
    ? NOWHERE
    : {
        left: piece.x + (at - wide / 2) * CELL,
        right: piece.x + (at + wide / 2) * CELL,
        y: piece.y - high * CELL * part,
      }

const fling = (piece: Piece, run: Run, scene: readonly PopUp[]) => {
  for (const foe of run.rooms[run.at].foes) {
    const isOnIt = scene.some(
      ({ at, wide }) =>
        Math.abs(foe.x - piece.x - at * CELL) < (wide / 2) * CELL,
    )
    const isLow = foe.y <= piece.y + 1 && foe.y > piece.y - CELL
    if (!isOnIt || !isLow || kindOf(foe.kind).weight >= STEADY_WEIGHT) continue
    foe.vy = -FLING
    foe.y -= 1
    foe.stunSteps = Math.max(foe.stunSteps, STUN_STEPS)
  }
}

/**
 * The scenes of a book that pops up: a wood, and a castle. A blow at one of its
 * ribbons folds away what stands there, and has the other stand up.
 */
export const popUp: FurnitureKind = {
  ledges(piece) {
    const { wood, castle } = standing(piece)
    const { state, steps } = piece
    const isUp = steps >= FOLD_STEPS
    return [
      ...WOOD.map((one) =>
        ledgeOf(piece, one, wood, state === "toWood" && isUp),
      ),
      ...CASTLE.map((one) =>
        ledgeOf(piece, one, castle, state === "toCastle" && isUp),
      ),
    ]
  },
  boxes: ({ x, y }) =>
    TABS.map((at): Box => {
      const middle = x + at * CELL
      return {
        left: middle - 24,
        right: middle + 24,
        top: y - TAB_HIGH,
        bottom: y,
      }
    }),
  struck(piece, run) {
    if (piece.state.startsWith("to")) return
    setState(piece, piece.state === "castle" ? "toWood" : "toCastle")
    tell(run, piece, "folds")
  },
  step(piece, run) {
    if (!piece.state.startsWith("to")) return
    const next = piece.state === "toCastle" ? "castle" : "wood"
    if (piece.steps === FOLD_STEPS + 2) {
      fling(piece, run, next === "castle" ? CASTLE : WOOD)
      tell(run, piece, "standsUp")
    }
    if (piece.steps >= FOLD_STEPS * 2) setState(piece, next)
  },
}
