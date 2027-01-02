import { type Body, type Box, isLedgeAhead, middleOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { standsFree, wayThrough } from "./apart"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const SHUFFLE_SPEED = 1.3
/** While nobody is near it shuffles for so long, and then it has to rest its back. */
const SHUFFLES = 200
const SHUFFLES_EVERY = 380
/** It wants to give light to whoever is there, but not to be hit for it. */
const NEAR = 5 * CELL
const NOTICES = 12 * CELL
/** It begins only where one can get into its light by a jump. */
export const LEVEL = 3 * CELL
const IDLE_STEPS = 96
/** From which step of its wind-up on it does what. */
export const WINDUP = {
  /** It bends down as deep as it can, after it was startled. */
  gathers: 9,
  /** Then it straightens up: one bone after the other, and always faster. */
  bones: [27, 40, 51, 60, 67],
  /** It stretches, with its arms out, and is happy. */
  stretches: 76,
  /** Something in it says "krk". That is the last sign. */
  slips: 101,
  ends: 116,
} as const
export const WINDUP_STEPS = WINDUP.ends
const STRIKE_STEPS = 22
const REST_STEPS = 116
/** It is down so soon after its back went. */
const FOLDS = 5
const SOFTNESS = 1.6
const DAMAGE = 16
const FOE_DAMAGE = 14

/** So far to each side of its feet nobody is in the dark. */
export const LIGHT_REACH = 4.3 * CELL
/** The light falls from so high, and is so wide to each side up there. */
export const LIGHT_HEIGHT = 5 * CELL
const LIGHT_TOP = 1.4 * CELL
/** And so far around it, it gets dark. */
export const DARK_REACH = 10.5 * CELL
const HEIGHT = 280
const WIDTH = 144
/** The middle of the dark is so high over its feet. */
const LIT_AT = 76

/** The middle of all that gets dark. */
export const lightOf = ({ x, y }: Pick<Foe, "x" | "y">) => ({
  x,
  y: y - LIT_AT,
})

/** How wide its light is to each side, so high over its feet. */
export const lightHalfAt = (up: number) =>
  LIGHT_REACH + ((LIGHT_TOP - LIGHT_REACH) * up) / LIGHT_HEIGHT

type Spot = Readonly<{ x: number; y: number }>

/** Whether this is in the cone of light under its shade. */
export const isLit = (foe: Pick<Foe, "x" | "y">, { x, y }: Spot) => {
  const up = foe.y - y
  return up < LIGHT_HEIGHT && Math.abs(x - foe.x) < lightHalfAt(up)
}

const isInDark = (foe: Foe, body: Body) => {
  const light = lightOf(foe)
  const middle = middleOf(body)
  const away = Math.hypot(middle.x - light.x, middle.y - light.y)
  return away < DARK_REACH && !isLit(foe, middle)
}

/** A piece of it beside its body, from `behind` to `ahead`, and from so high to so high. */
const pieceOf = (
  { x, y, facing }: Foe,
  [behind, ahead]: readonly [number, number],
  [low, high]: readonly [number, number],
): Part => {
  const sides = [x + behind * facing, x + ahead * facing]
  const box: Box = {
    left: Math.min(...sides),
    right: Math.max(...sides),
    top: y - high,
    bottom: y - low,
  }
  return { box, hurts: false }
}

/**
 * Its head is far ahead of its feet, until it stands up straight with its arms out. Then
 * all of it is down at once, and as wide as it was high.
 */
const partsOf = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps } = foe
  const isFolding = mood === "strike" && moodSteps < FOLDS
  const isUp = mood === "windup" && moodSteps >= WINDUP.bones[2]
  if (isUp || isFolding) {
    return [
      pieceOf(foe, [-146, 168], [150, 425]),
      pieceOf(foe, [-120, 130], [0, 150]),
    ]
  }
  if (mood === "idle") {
    return [
      pieceOf(foe, [-130, 196], [90, 335]),
      pieceOf(foe, [-130, 125], [0, 90]),
    ]
  }
  return [pieceOf(foe, [-146, 200], [0, mood === "windup" ? 345 : 250])]
}

const shuffle = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, distance } = wayToHero(foe, run)
  if (distance > NOTICES || !hasClearWay(foe, run)) {
    const isShuffling = (run.step + foe.id * 97) % SHUFFLES_EVERY < SHUFFLES
    if (isShuffling) patrol(foe, grid, SHUFFLE_SPEED)
    return
  }
  turnToHero(foe, run)
  const goes = Math.abs(x) > NEAR && !isLedgeAhead(foe, grid, foe.facing)
  const to = wayThrough(foe, run, goes ? foe.facing : 0)
  foe.vx = to * SHUFFLE_SPEED
  const isThere = distance < DARK_REACH && Math.abs(y) < LEVEL
  if (foe.moodSteps > IDLE_STEPS && isThere && standsFree(foe, run))
    setMood(foe, "windup")
}

/** Its back goes, and with it the light. In the dark everybody stubs a toe. */
export const goOut = (foe: Foe, run: Run) => {
  const { x, y } = lightOf(foe)
  const what = "dark"
  run.events.push({ type: "antic", foe: "lumbago", what, x, y })
  // Whoever fools it isn't where it thinks.
  if (!run.lure && isInDark(foe, run.hero)) {
    hurtHero(run, DAMAGE, x, { foe })
  }
  for (const other of run.rooms[run.at].foes) {
    // Whoever has a plan with it knows its way in the dark.
    const isMate = foe.bond?.mate === other.id
    if (other === foe || isMate || !isInDark(foe, other)) continue
    hurtFoe(run, other, FOE_DAMAGE, other.x < x ? -1 : 1, { push: 0.4 })
  }
}

/**
 * A reading lamp as high as a bookcase, with a bad back. As it straightens up, it gets dark all around,
 * and in the dark everybody stubs a toe, friend or foe. Only under its shade there is
 * light: get in there, or give it a push before its back goes.
 */
export const lumbago: FoeKind = {
  name: "Lumbago",
  mark: "a",
  width: WIDTH,
  height: HEIGHT,
  health: 50,
  weight: 1.7,
  touch: 0,
  parts: partsOf,
  gold: 16,
  goesWith: ["leaflet", "biter", "overdue"],
  // She sweeps through its light.
  bestWith: ["overdue"],
  // One is meant to stand right beside it.
  softness: ({ mood }) => (mood === "rest" ? SOFTNESS : 1),
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle":
        shuffle(foe, run)
        break
      case "windup":
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1) goOut(foe, run)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
