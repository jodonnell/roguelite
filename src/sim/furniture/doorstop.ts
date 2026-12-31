import type { Box } from "@/src/sim/body"
import {
  type FurnitureKind,
  type Ledge,
  type Piece,
  setState,
  tell,
} from "./piece"

/*
 * All of it is measured from the middle of its body on the floor. Its head is at
 * its right, and so is the doorbell.
 */

/** What of it one can stand on, from its tail to its back. */
const BODY = [
  { from: -690, to: -560, high: 124 },
  { from: -500, to: -330, high: 292 },
  { from: -290, to: 280, high: 348 },
]
const PAWS = { from: 470, to: 700, high: 86 }
const MUZZLE = { from: 450, to: 670, high: 170 }
const HEAD = { from: 230, to: 440, high: 240 }
/** The bell pull, and how high it hangs. */
export const BELL = { x: 790, low: 96, high: 250 }
const BELL_ASIDE = 24

/** It is slow to wake: there is time to get on its head. */
const WAKE_STEPS = 52
const LIFT_STEPS = 70
const LOOK_STEPS = 260
/** How much higher its head is when it looks about. */
const LIFT = 230

const smooth = (part: number) => part * part * (3 - 2 * part)

/** From 0, asleep, to 1, with its head up. */
export const liftOf = ({ state, steps }: Piece): number => {
  if (state === "lifts") return smooth(Math.min(1, steps / LIFT_STEPS))
  if (state === "looks") return 1
  if (state === "lowers") return smooth(Math.max(0, 1 - steps / LIFT_STEPS))
  return 0
}

const AFTER: Readonly<Record<string, readonly [number, string]>> = {
  wakes: [WAKE_STEPS, "lifts"],
  lifts: [LIFT_STEPS, "looks"],
  looks: [LOOK_STEPS, "lowers"],
  lowers: [LIFT_STEPS, ""],
}

const boxes = ({ x, y }: Piece): readonly Box[] => [
  {
    left: x + BELL.x - BELL_ASIDE,
    right: x + BELL.x + BELL_ASIDE,
    top: y - BELL.high,
    bottom: y - BELL.low,
  },
]

/**
 * The dog of the family, which got too big for the house. It is a hill to climb. At
 * the doorbell it lifts its head for a while, with whoever is on it.
 */
export const doorstop: FurnitureKind = {
  ledges: (piece) => {
    const at = ({ from, to, high }: typeof HEAD, up = 0): Ledge => ({
      left: piece.x + from,
      right: piece.x + to,
      y: piece.y - high - up,
    })
    return [
      ...BODY.map((part) => at(part)),
      at(PAWS),
      at(MUZZLE, liftOf(piece) * LIFT),
      at(HEAD, liftOf(piece) * LIFT),
    ]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run) {
    const { x, y } = piece
    tell(run, piece, "ring", { x: x + BELL.x, y: y - BELL.high })
    if (piece.state === "") setState(piece, "wakes")
  },
  landed(piece, run) {
    if (piece.state === "") tell(run, piece, "huff", run.hero)
  },
  step(piece) {
    const next = AFTER[piece.state]
    if (next && piece.steps >= next[0]) setState(piece, next[1])
  },
}
