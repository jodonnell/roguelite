import type { Box } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const HOURS = 12
/** Its two weights: how far from it they hang, and how wide they are. */
const WEIGHT_OUT = 6 * CELL
export const WEIGHT_HALF = 1.5 * CELL
const LOW = 3 * CELL
const HIGH = 11 * CELL
const SWAP_STEPS = 150
const STUN_STEPS = 170

/** It stands between two cells, in the middle of the tower. */
export const middleOf = ({ x }: Piece) => x + CELL / 2

/*
 * `vy` is the hour, `vx` the health of all foes a step ago, and `spin` tells which of
 * the weights is up: 0 if it is the right one, else 1.
 */
export const hourOf = ({ vy }: Piece) => vy

const smooth = (part: number) => part * part * (3 - 2 * part)

/** How far the left weight is up, from 0 to 1. */
const liftOf = ({ state, steps, spin }: Piece) => {
  if (state !== "strikes") return spin
  const part = smooth(Math.min(1, steps / SWAP_STEPS))
  return spin === 0 ? part : 1 - part
}

const healthIn = (run: Run) =>
  run.rooms[run.at].foes.reduce((sum, { health }) => sum + health, 0)

const tick = (piece: Piece, run: Run) => {
  if (piece.state !== "") return
  piece.vy += 1
  tell(run, piece, "ticks")
  if (piece.vy < HOURS) return
  setState(piece, "strikes")
  tell(run, piece, "strikes")
  for (const foe of run.rooms[run.at].foes) {
    if (isAtTrick(foe)) continue
    foe.stunSteps = Math.max(foe.stunSteps, STUN_STEPS)
    foe.isWarded = false
    setMood(foe, "idle")
  }
}

const boxes = (piece: Piece): readonly Box[] => {
  const x = middleOf(piece)
  const { y } = piece
  return [{ left: x - 80, right: x + 80, top: y - 150, bottom: y }]
}

/**
 * A clock whose spring broke. Every blow in the room moves its hand on, and at twelve
 * all foes stand still, and its weights change places.
 */
export const towerClock: FurnitureKind = {
  ledges(piece) {
    const x = middleOf(piece)
    const { y } = piece
    const lift = liftOf(piece)
    return [
      { side: -1, up: lift },
      { side: 1, up: 1 - lift },
    ].map(({ side, up }) => ({
      left: x + side * WEIGHT_OUT - WEIGHT_HALF,
      right: x + side * WEIGHT_OUT + WEIGHT_HALF,
      y: y - LOW - up * (HIGH - LOW),
    }))
  },
  /** The wheel that winds it, on the floor. */
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck: tick,
  step(piece, run) {
    const health = healthIn(run)
    if (health < piece.vx) tick(piece, run)
    piece.vx = health
    if (piece.state !== "strikes" || piece.steps < SWAP_STEPS) return
    piece.spin = 1 - piece.spin
    piece.vy = 0
    setState(piece, "")
  },
}
