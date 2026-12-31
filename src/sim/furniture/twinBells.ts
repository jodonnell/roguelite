import type { Box } from "@/src/sim/body"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { type FurnitureKind, isOn, type Ledge, type Piece, tell } from "./piece"

/** How far each hangs from the wheel in the middle, and how big they are. */
export const APART = 5 * CELL
export const BELL_WIDTH = 3 * CELL
export const BELL_HEIGHT = 2.6 * CELL
/** So far one goes down and the other up. */
const MOST = 4.5 * CELL
const PULL = 0.16
const MOST_SPEED = 5.5
const DAMPING = 0.95
/** They hang level again after a while. */
const EVENS_OUT = 0.0009
const RINGS_FAR = 7 * CELL
const STUN_STEPS = 70
const REST_STEPS = 100
/** What is this heavy doesn't mind a bell. */
const STEADY_WEIGHT = 5

/** How much lower than at first the left one is. The right one is so much higher. */
const sinkOf = ({ y, homeY }: Piece) => y - homeY

const ledgesOf = (piece: Piece): Ledge[] =>
  [-1, 1].map((side) => ({
    left: piece.x + side * APART - BELL_WIDTH / 2,
    right: piece.x + side * APART + BELL_WIDTH / 2,
    y: piece.homeY - side * sinkOf(piece),
  }))

/** Stops what is near for a moment, whatever it was about to do. */
const stun = (run: Run, at: Readonly<{ x: number; y: number }>) => {
  for (const foe of run.rooms[run.at].foes) {
    const away = Math.hypot(foe.x - at.x, foe.y - foe.height / 2 - at.y)
    if (away > RINGS_FAR || kindOf(foe.kind).weight >= STEADY_WEIGHT) continue
    foe.stunSteps = Math.max(foe.stunSteps, STUN_STEPS)
    foe.isWarded = false
    setMood(foe, "idle")
  }
}

const canRing = ({ state, steps }: Piece) =>
  state !== "rang" || steps >= REST_STEPS
const boxes = (piece: Piece): readonly Box[] =>
  ledgesOf(piece).map(({ left, right, y }): Box => {
    return { left, right, top: y, bottom: y + BELL_HEIGHT }
  })

/**
 * Two bells on one rope over a wheel. The one that is stood on sinks, and the other
 * rises. A blow makes one ring, which dazes all that is near.
 */
export const twinBells: FurnitureKind = {
  ledges: ledgesOf,
  boxes,
  asks: (piece) => (canRing(piece) ? boxes(piece) : []),
  struck(piece, run, direction, which) {
    // It swings, but it doesn't always ring.
    piece.spin += direction * 0.05
    if (!canRing(piece)) return
    piece.state = "rang"
    piece.steps = 0
    const { left, right, y } = ledgesOf(piece)[which]
    const at = { x: (left + right) / 2, y: y + BELL_HEIGHT / 2 }
    tell(run, piece, which === 0 ? "ringsLow" : "ringsHigh", at)
    stun(run, at)
  },
  step(piece, run) {
    const [left, right] = ledgesOf(piece)
    const load = Number(isOn(run, left)) - Number(isOn(run, right))
    const back = load === 0 ? -sinkOf(piece) * EVENS_OUT : 0
    const vy = (piece.vy + load * PULL + back) * DAMPING
    piece.vy = Math.max(-MOST_SPEED, Math.min(MOST_SPEED, vy))
    const sink = sinkOf(piece) + piece.vy
    const held = Math.max(-MOST, Math.min(MOST, sink))
    if (held !== sink && Math.abs(piece.vy) > 1) tell(run, piece, "stops")
    if (held !== sink) piece.vy = 0
    piece.y = piece.homeY + held
    piece.spin = (piece.spin - piece.turn * 0.03) * 0.97
    piece.turn += piece.spin
  },
}
