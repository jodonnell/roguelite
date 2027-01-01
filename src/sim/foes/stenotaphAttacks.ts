import { type Box, boxOf } from "@/src/sim/body"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import { newIdeas, strokesOf } from "./stenotaphIdeas"
import { oldIn, readings } from "./stenotaphOld"
import { antic, clerkOf, floorUnder, setClerk } from "./stenotaphMind"

/** One of the things that he does, in steps. */
export type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** What he does in each step of the wind-up, and how many of them are left. */
  aim?: (foe: Foe, run: Run, stepsLeft: number) => void
  /** Its wind-up is never shorter than this, whatever the page. */
  isSteady?: boolean
  /** Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
}>

/* The stamp: he comes down where the hero was. */
export const FLIGHT_STEPS = 34
const FLIES_HIGH = 330
const LEAST_HIGH = 120
/** Whoever is by as he lands is shaken off their feet: so far to each side. */
const SHOCK_STEPS = 7
export const SHOCK_REACH = 136
const SHOCK_HEIGHT = 46

/* The cross: two strokes through the place where the hero was. */
export const CROSS_REACH = 170
const CROSS_STROKES = 5
const STROKE = 64
const CROSS_STEPS = 13
/** He follows with his pen for all but the last of the wind-up. */
const PEN_RESTS = 17

/* The rule: a line right through the hall. */
const RULE_STEPS = 12
const RULE_HEIGHT = 40
/** The upper edge of the low line and of the high one, over the floor. */
const RULED_AT = { low: 62, high: 196 } as const

const BLOTS = 5
const BLOT = { look: "blot", size: 38, damage: 11, gravity: 0.55 } as const
const BLOT_FLIES = 44
const BLOTS_APART = 205

const within = (value: number, from: number, to: number) =>
  Math.max(from, Math.min(to, value))

const widthOf = ({ rooms, at }: Run) => rooms[at].grid[0].length * CELL
const gridOf = ({ rooms, at }: Run) => rooms[at].grid

/** The ground that the hero is over, where he can come down. */
export const landingAt = (foe: Foe, run: Run) => {
  const { hero } = run
  const half = foe.width / 2 + CELL
  const x = within(hero.x, half, widthOf(run) - half)
  return { x, y: floorUnder(gridOf(run), hero.x, hero.y - 2) }
}

const jumpOff = (foe: Foe, run: Run) => {
  const { x, y } = landingAt(foe, run)
  setClerk(foe, { fromX: foe.x, fromY: foe.y, toX: x, toY: y })
  foe.facing = x < foe.x ? -1 : 1
  antic(foe, run, "jumps")
}

/** Where he is after so much of his way through the air. */
const inFlight = (foe: Foe, part: number) => {
  const { fromX, fromY, toX, toY } = clerkOf(foe)
  const high = Math.max(
    LEAST_HIGH,
    Math.min(FLIES_HIGH, fromY - foe.height - CELL),
  )
  return {
    x: fromX + (toX - fromX) * part,
    y: fromY + (toY - fromY) * part - high * 4 * part * (1 - part),
  }
}

const flyOn = (foe: Foe, run: Run): boolean => {
  if (foe.moodSteps <= 1) jumpOff(foe, run)
  const part = foe.moodSteps / FLIGHT_STEPS
  if (part > 1) {
    foe.vx = 0
    foe.vy = 0
    return foe.moodSteps >= FLIGHT_STEPS + SHOCK_STEPS
  }
  const { x, y } = inFlight(foe, part)
  foe.vx = x - foe.x
  foe.vy = y - foe.y
  if (foe.moodSteps === FLIGHT_STEPS) {
    antic(foe, run, "stamps", { x, y })
    run.events.push({ type: "slammed", x, y, reach: SHOCK_REACH })
  }
  return false
}

/** Where the ink may fall: so many places beside each other, around the hero. */
const flingInk = (foe: Foe, run: Run): boolean => {
  const from = { x: foe.x + foe.facing * 60, y: foe.y - foe.height }
  const { hero } = run
  for (let i = 0; i < BLOTS; i += 1) {
    const x = hero.x + (i - (BLOTS - 1) / 2) * BLOTS_APART
    const steps = BLOT_FLIES + i * 4
    const down = hero.y - 60 - from.y
    launch(run, {
      ...BLOT,
      ...from,
      vx: (x - from.x) / steps,
      vy: down / steps - (BLOT.gravity * steps) / 2,
    })
  }
  antic(foe, run, "inks", from)
  return true
}

/** He puts his pen on the hero, and takes it off a moment before he strikes. */
const penOn = (foe: Foe, { hero }: Run, stepsLeft: number) => {
  if (stepsLeft < PEN_RESTS) return
  foe.aimX = hero.x
  foe.aimY = hero.y - hero.height / 2
}

const boxAround = (x: number, y: number, size: number): Box => ({
  left: x - size / 2,
  right: x + size / 2,
  top: y - size / 2,
  bottom: y + size / 2,
})

/** The two strokes of a cross, as they are hit. */
export const crossAt = (x: number, y: number): Box[] =>
  Array.from({ length: CROSS_STROKES }, (_, i) => {
    const far = ((2 * i) / (CROSS_STROKES - 1) - 1) * (CROSS_REACH - STROKE / 2)
    const down = boxAround(x + far, y + far, STROKE)
    return far === 0 ? [down] : [down, boxAround(x + far, y - far, STROKE)]
  }).flat()

/** Which line it is. The one after a low one is high, but he never opens with that. */
export const ruleOf = ({ turns }: Foe): "low" | "high" =>
  turns % 2 === 0 || turns === 1 ? "low" : "high"

/** Where that line hurts, right through the hall. */
export const ruledBox = (foe: Foe): Box => {
  const top = foe.y - RULED_AT[ruleOf(foe)]
  return {
    left: CELL,
    right: Math.max(SCREEN_WIDTH, foe.x) - CELL,
    top,
    bottom: top + RULE_HEIGHT,
  }
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  ...readings,
  ...newIdeas,
  stamp: { windupSteps: 38, restSteps: 44, strike: flyOn },
  cross: {
    windupSteps: 44,
    restSteps: 44,
    aim: penOn,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        antic(foe, run, "crosses", { x: foe.aimX, y: foe.aimY })
      }
      return foe.moodSteps >= CROSS_STEPS
    },
  },
  blots: { windupSteps: 36, restSteps: 46, strike: flingInk },
  rule: {
    windupSteps: 40,
    restSteps: 40,
    strike(foe, run) {
      if (foe.moodSteps === 1) antic(foe, run, "rules")
      return foe.moodSteps >= RULE_STEPS
    },
  },
}

const isLanding = (foe: Foe) =>
  foe.attack === "stamp" && foe.moodSteps >= FLIGHT_STEPS

/** He is only dangerous as he comes down. What he writes hurts by itself. */
export const isDangerous = (foe: Foe) =>
  foe.mood === "strike" &&
  (foe.attack !== "stamp" || foe.moodSteps > FLIGHT_STEPS / 2)

const hard = (box: Box): Part => ({ box, hurts: true, isHard: true })

/** What hurts beside his body, or instead of it. */
export const partsOf = (foe: Foe): readonly Part[] => {
  if (foe.mood !== "strike") return []
  if (foe.attack === "cross") return crossAt(foe.aimX, foe.aimY).map(hard)
  if (foe.attack === "rule") return [hard(ruledBox(foe))]
  const own = strokesOf(foe)
  if (own) return own.map(hard)
  const old = oldIn(foe)
  if (old) return [hard(old.box)]
  if (!isLanding(foe)) return []
  const { bottom } = boxOf(foe)
  return [
    hard({
      left: foe.x - SHOCK_REACH,
      right: foe.x + SHOCK_REACH,
      top: bottom - SHOCK_HEIGHT,
      bottom,
    }),
  ]
}
