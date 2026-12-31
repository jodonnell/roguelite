import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** For so long one can walk on the paper before it has something to say. */
const PATIENCE_STEPS = 26
/** Long enough for the slowest hero to run from between two openings into one. */
const WINDUP_STEPS = 110
/** After a blow on its lever it comes sooner. */
const HASTE_STEPS = 44
const FALL_STEPS = 8
const STRIKE_STEPS = 16
/** For so long it stays down, and then it takes this long to go up. */
const LIES_STEPS = 16
const RISE_STEPS = 46
const LEVER = { half: 40, high: 64 }
/** What each good line pays, one after the other. */
const PAY = [40, 50, 60]
export const GOOD_LINES = PAY.length

/** A part of a letter in cells: from its left, and up from its foot. */
type Bar = readonly [left: number, right: number, low: number, high: number]
export const LETTER = 6
const SPACE = 0.4
const LEG = 1.6
export const HIGH = 6.5
/** The bar of the H leaves room under it for whoever stands there. */
const OPENING = 2.9
const LEGS: readonly Bar[] = [
  [0, LEG, 0, HIGH],
  [LETTER - LEG, LETTER, 0, HIGH],
]
const H: readonly Bar[] = [...LEGS, [LEG, LETTER - LEG, OPENING, OPENING + 1.3]]
const U: readonly Bar[] = [...LEGS, [LEG, LETTER - LEG, 0, 1.5]]
const S: readonly Bar[] = [
  [0, LETTER, 0, 1.5],
  [LETTER - LEG, LETTER, 1.5, 2.5],
  [0, LETTER, 2.5, 4],
  [0, LEG, 4, 5],
  [0, LETTER, 5, HIGH],
]
/** What it has to say. */
export const WORD = [H, U, S, H]
export const letterAt = (i: number) => i * (LETTER + SPACE)
const WIDE = letterAt(WORD.length) - SPACE
/** The beam that the letters are screwed to. */
export const BEAM = 0.6

const smooth = (part: number) => part * part * (3 - 2 * part)

/** The left end of the word. With each line it goes on, as a carriage does. */
export const leftOf = ({ box, mood, moodSteps, way }: Trap) => {
  const room = box.right - box.left - WIDE * CELL
  const part = Math.max(0, Math.min(1, (moodSteps - LIES_STEPS) / RISE_STEPS))
  const moved = mood === "rest" ? smooth(part) : 0
  return box.left + (way > 0 ? moved : 1 - moved) * room
}

/** Where the feet of the letters are, when it has come down so far. */
export const feetOf = ({ box }: Pick<Trap, "box">, at: number) => {
  const up = box.top + (HIGH + BEAM) * CELL
  return up + at * (box.bottom - up)
}

const boxesAt = (left: number, feet: number, bars: readonly Bar[]): Box[] =>
  bars.map(([from, to, low, high]) => ({
    left: left + from * CELL,
    right: left + to * CELL,
    top: feet - high * CELL,
    bottom: feet - low * CELL,
  }))

/** Where one can stand while the word is down: under the bar of an H. */
export const gapsOf = (trap: Trap): Box[] => {
  const opening: Bar = [LEG, LETTER - LEG, 0, OPENING]
  return WORD.flatMap((letter, i) =>
    letter === H
      ? boxesAt(leftOf(trap) + letterAt(i) * CELL, trap.box.bottom, [opening])
      : [],
  )
}

const leverOf = (trap: Trap): Box => {
  const { x, y } = farOf(trap)
  return around(x, y, LEVER.half, LEVER.high)
}

/** `order` has one entry for each good line. The page is full after the last. */
const payFor = (trap: Trap, run: Run) => {
  if (trap.isSpent || !gapsOf(trap).some((gap) => isInside(run, gap))) return
  const { hero } = run
  const at = { x: hero.x, y: hero.y - hero.height }
  scatterGold(run, PAY[trap.order.length], at.x, at.y)
  trap.order.push(1)
  trap.isSpent = trap.order.length >= GOOD_LINES
  tell(trap, run, trap.isSpent ? "solved" : "prize", at)
}

/**
 * A printing press as large as the room, set in one word: HUSH. Feet on its paper
 * have it say so. It is only safe inside of the word, where an H is open, and
 * whoever is found standing there is paid by the line. Its lever says it to foes.
 */
export const lastword: TrapKind = {
  name: "Last Word",
  damage: 14,
  foeDamage: 40,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    const { hero } = run
    switch (mood) {
      case "idle": {
        const isOn = hero.isGrounded && isInside(run, box)
        trap.count = Math.max(0, trap.count + (isOn && !trap.isSpent ? 1 : -1))
        if (trap.count >= PATIENCE_STEPS) turnTo(trap, run, "windup")
        break
      }
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        turnTo(trap, run, "strike", 0, {
          x: leftOf(trap) + (WIDE * CELL) / 2,
          y: box.bottom,
        })
        break
      case "strike":
        trap.at = Math.min(1, moodSteps / FALL_STEPS)
        if (moodSteps === FALL_STEPS) payFor(trap, run)
        if (moodSteps >= STRIKE_STEPS) turnTo(trap, run, "rest")
        break
      case "rest":
        trap.count = 0
        trap.at =
          1 -
          smooth(
            Math.max(0, Math.min(1, (moodSteps - LIES_STEPS) / RISE_STEPS)),
          )
        if (moodSteps < LIES_STEPS + RISE_STEPS) break
        trap.way = trap.way > 0 ? -1 : 1
        turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const [left, feet] = [leftOf(trap), feetOf(trap, trap.at)]
    return [
      ...boxesAt(left, feet, [[0, WIDE, HIGH, HIGH + BEAM]]),
      ...WORD.flatMap((letter, i) =>
        boxesAt(left + letterAt(i) * CELL, feet, letter),
      ),
    ]
  },
  handles: (trap) => (trap.plan.far ? [leverOf(trap)] : []),
  onBlow(trap, run) {
    const from = WINDUP_STEPS - HASTE_STEPS
    const isComing = trap.mood === "windup" && trap.moodSteps >= from
    if (trap.mood === "strike" || trap.mood === "rest" || isComing) return true
    turnTo(trap, run, "windup", from)
    return true
  },
}
