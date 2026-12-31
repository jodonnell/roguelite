import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillCake, spillGold } from "@/src/sim/loot"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const THIMBLE = { top: 1 * CELL, foot: 1.35 * CELL, high: 3 * CELL }
/** From one place on the table to the next. */
const APART = 5.5 * CELL
const COUNT = 3
/** What each round is worth, how many swaps it has, and how long one takes. */
const ROUNDS = [
  { gold: 12, swaps: 4, steps: 34 },
  { gold: 22, swaps: 6, steps: 25 },
  { gold: 38, swaps: 8, steps: 18 },
] as const
const SHOW_STEPS = 76
const LIFT_STEPS = 12
const LIFT = 1.5 * CELL
/** They wait a little after each swap, so that an eye can follow. */
const REST_STEPS = 4
/** The table is seen a little from above: one goes by behind, and the other in front. */
const ASIDE = 9
const TELL_STEPS = 96
/** When a wrong guess is shown to be one, and they lift the right one. */
const TRUTH_STEP = 34

const smooth = (part: number) => part * part * (3 - 2 * part)

/** The thimbles are numbered, and `spin` has the place of each: 0, 1 or 2. */
const placesIn = ({ spin }: Piece) =>
  spin === 0
    ? [0, 1, 2]
    : [Math.floor(spin / 9) % 3, Math.floor(spin / 3) % 3, spin % 3]
/** `spin` has the one that was guessed as well. */
const guessOf = ({ spin }: Piece) => Math.floor(spin / 27)
/** `turn` has the place that takes no part in a swap, and how many there were. */
const restingIn = ({ turn }: Piece) => turn % COUNT
const packed = ([a, b, c]: readonly number[]) => a * 9 + b * 3 + c

/** How far one is lifted that goes up after `from` steps and is down at `to`. */
const liftBetween = (steps: number, from: number, to: number) => {
  const part = Math.min(steps - from, to - steps) / LIFT_STEPS
  return LIFT * smooth(Math.max(0, Math.min(1, part)))
}

type Thimble = Readonly<{
  x: number
  lift: number
  /** Before the others, or behind them, while it goes past. */
  isBehind: boolean
}>

const liftOf = (piece: Piece, which: number): number => {
  const { state, steps, vy } = piece
  if (state === "shows")
    return which === vy ? liftBetween(steps, 0, SHOW_STEPS) : 0
  if (state !== "tells") return 0
  if (which === guessOf(piece)) return liftBetween(steps, 0, TELL_STEPS)
  return which === vy ? liftBetween(steps, TRUTH_STEP, TELL_STEPS) : 0
}

/** Where each of the thimbles is, by its number. */
export const thimblesOf = (piece: Piece): Thimble[] => {
  const places = placesIn(piece)
  const resting = restingIn(piece)
  const round = ROUNDS[Math.min(piece.vx, ROUNDS.length - 1)]
  const part = smooth(Math.min(1, piece.steps / round.steps))
  return places.map((place, which) => {
    const isGoing = piece.state === "swaps" && place !== resting
    // Of two that swap, each goes to where the other is.
    const to = isGoing ? COUNT - resting - place : place
    const at = place + (to - place) * part
    const isBehind = isGoing && to < place
    const aside = isBehind ? ASIDE : isGoing ? -ASIDE : 0
    return {
      x: piece.homeX + (at - 1) * APART,
      lift: liftOf(piece, which) + aside * 4 * part * (1 - part),
      isBehind,
    }
  })
}

/** Lets two of them change places, but never the same two twice in a row. */
const nextSwap = (piece: Piece, run: Run, swaps: number) => {
  const resting = (restingIn(piece) + 1 + draw(run, COUNT - 1)) % COUNT
  piece.turn = swaps * COUNT + resting
  tell(run, piece, "swaps", { x: piece.homeX, y: piece.homeY })
}

const swap = (piece: Piece, run: Run) => {
  const { swaps, steps } = ROUNDS[piece.vx]
  if (piece.steps < steps + REST_STEPS) return
  const resting = restingIn(piece)
  piece.spin = packed(
    placesIn(piece).map((place) =>
      place === resting ? place : COUNT - resting - place,
    ),
  )
  const done = Math.floor(piece.turn / COUNT) + 1
  const isDone = done >= swaps
  setState(piece, isDone ? "asks" : "swaps")
  if (isDone) tell(run, piece, "asks", { x: piece.homeX, y: piece.homeY })
  else nextSwap(piece, run, done)
}

const answer = (piece: Piece, run: Run) => {
  const at = {
    x: thimblesOf(piece)[piece.vy].x,
    y: piece.homeY - THIMBLE.high / 2,
  }
  const isRight = guessOf(piece) === piece.vy
  if (piece.steps === LIFT_STEPS && isRight) {
    tell(run, piece, "pays", at)
    spillGold(run, ROUNDS[piece.vx].gold, at.x, at.y)
    if (piece.vx === ROUNDS.length - 1) spillCake(run, at.x, at.y)
  }
  if (piece.steps === LIFT_STEPS && !isRight) tell(run, piece, "laughs", at)
  if (piece.steps < TELL_STEPS) return
  if (isRight) piece.vx += 1
  setState(piece, piece.vx < ROUNDS.length ? "" : "over")
}

const boxes = (piece: Piece): Box[] =>
  thimblesOf(piece).map(({ x, lift }) => ({
    left: x - THIMBLE.foot,
    right: x + THIMBLE.foot,
    top: piece.homeY - THIMBLE.high - lift,
    bottom: piece.homeY - lift,
  }))

/**
 * Three thimbles, and two gloves that mix them. A blow at any starts a round, and a
 * blow at one of them is the guess.
 *
 * `vx` counts the rounds that were won, and `vy` is the thimble with the gold.
 */
export const thimbles: FurnitureKind = {
  ledges: (piece) =>
    thimblesOf(piece).map(({ x, lift }) => ({
      left: x - THIMBLE.top,
      right: x + THIMBLE.top,
      y: piece.homeY - THIMBLE.high - lift,
    })),
  boxes,
  asks: (piece) =>
    piece.state === "" || piece.state === "asks" ? boxes(piece) : [],
  struck(piece, run, _, which) {
    const at = { x: piece.homeX, y: piece.homeY }
    if (piece.state === "") {
      piece.vy = draw(run, COUNT)
      setState(piece, "shows")
      tell(run, piece, "shows", at)
    } else if (piece.state === "asks") {
      piece.spin = packed(placesIn(piece)) + which * 27
      setState(piece, "tells")
      tell(run, piece, "lifts", at)
    }
  },
  step(piece, run) {
    if (piece.state === "shows" && piece.steps >= SHOW_STEPS) {
      setState(piece, "swaps")
      nextSwap(piece, run, 0)
    } else if (piece.state === "swaps") swap(piece, run)
    else if (piece.state === "tells") answer(piece, run)
  },
}
