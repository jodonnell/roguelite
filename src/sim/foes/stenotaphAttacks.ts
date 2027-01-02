import { clamp } from "@/src/sim/between"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import { newIdeas, strokesOf } from "./stenotaphIdeas"
import { antic, clerkOf, floorUnder, setClerk } from "./stenotaphMind"

/** One of the things that he does, in steps. */
export type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** What he does in each step of the wind-up, and how many of them are left. */
  aim?: (foe: Foe, run: Run, stepsLeft: number) => void
  /** Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
}>

/** So long before each of his blows his spectacles fall back onto his nose. */
export const LAST_SIGN = 12
/** And so long before it he lets go: his arm is there as the blow counts. */
export const LETS_GO = 4

/* The stamp: he comes down where the hero was. */
export const FLIGHT_STEPS = 44
const STAMP_WINDUP = 62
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
const PEN_RESTS = 27

/* The rule: a line right through the hall. */
const RULE_STEPS = 12
const RULE_HEIGHT = 40
/** The upper edge of the low line and of the high one, over the floor. */
const RULED_AT = { low: 62, high: 196 } as const

/* He falls flat on his face, and on whoever stays at his feet. */
const LEANS_BACK = 70
const FALLS_IN = 5
const FLOP_STEPS = 12
const FLOP_DAMAGE = 24
/** So far before him he lies then, and so high he is. */
export const LIES = { far: 290, high: 218 } as const
/** With nobody to land on, he lies there for so long. */
export const FLAT_STEPS = 130

/* His minutes, and how he reads them out. */
/** For so long he takes down all that the hero does. */
export const WRITES_STEPS = 90
/** So long he clears his throat before it, while it gets up out of the book. */
const AHEM_STEPS = 54

const widthOf = ({ rooms, at }: Run) => rooms[at].grid[0].length * CELL
const gridOf = ({ rooms, at }: Run) => rooms[at].grid

/** The ground that the hero is over, where he can come down. */
const landingAt = (foe: Foe, run: Run) => {
  const { hero } = run
  const half = foe.width / 2 + CELL
  const x = clamp(hero.x, half, widthOf(run) - half)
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

/** Which line it is: low ones and high ones take turns, and a low one is the first. */
export const ruleOf = (foe: Foe): "low" | "high" =>
  clerkOf(foe).lines % 2 === 0 ? "high" : "low"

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
  ...newIdeas,
  stamp: { windupSteps: STAMP_WINDUP, restSteps: 40, strike: flyOn },
  // What he reads is what hurts, and that is done by the great record.
  reads: {
    windupSteps: AHEM_STEPS,
    restSteps: 0,
    aim(foe, run) {
      const at = { x: foe.x, y: foe.y - foe.height }
      if (foe.moodSteps === 1) antic(foe, run, "reads", at)
    },
    strike: (foe) => foe.moodSteps >= WRITES_STEPS,
  },
  flop: {
    windupSteps: LEANS_BACK,
    restSteps: 40,
    strike(foe, run) {
      if (foe.moodSteps === FALLS_IN) {
        const { hero } = run
        const isUnder = overlaps(lyingBox(foe), boxOf(hero))
        if (isUnder) hurtHero(run, FLOP_DAMAGE, foe.x, { foe })
        setClerk(foe, { hasMissed: !isUnder })
        antic(foe, run, "flops", { x: foe.x + foe.facing * 130, y: foe.y })
      }
      return foe.moodSteps >= FLOP_STEPS
    },
  },
  cross: {
    windupSteps: 72,
    restSteps: 44,
    aim: penOn,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        antic(foe, run, "crosses", { x: foe.aimX, y: foe.aimY })
      }
      return foe.moodSteps >= CROSS_STEPS
    },
  },
  rule: {
    windupSteps: 66,
    restSteps: 40,
    aim(foe) {
      if (foe.moodSteps === 1) setClerk(foe, { lines: clerkOf(foe).lines + 1 })
    },
    strike(foe, run) {
      if (foe.moodSteps === 1) antic(foe, run, "rules")
      return foe.moodSteps >= RULE_STEPS
    },
  },
}

/*
 * When all that he has written is done again. On his first page that is as he reads it
 * out, where he stands. On the second he goes off first, and it is as he comes down. On
 * the last it is his own leap, right on the heels of his next one.
 */
/** An echo comes so long after him. */
const ON_HIS_HEELS = 10
export const READ_AFTER = WRITES_STEPS + AHEM_STEPS
export const HOPS_AFTER = WRITES_STEPS + STAMP_WINDUP + FLIGHT_STEPS + 4
/** From one leap of his to the next, with something else in between. */
export const LEAPS_APART = 282
export const MEMOIR_AFTER = LEAPS_APART + ON_HIS_HEELS

/** He lies on his face. */
export const isLying = ({ attack, mood, moodSteps }: Foe) =>
  attack === "flop" &&
  (mood === "rest" || (mood === "strike" && moodSteps >= FALLS_IN))

const lyingBox = ({ x, y, facing }: Foe): Box => ({
  left: facing > 0 ? x : x - LIES.far,
  right: facing > 0 ? x + LIES.far : x,
  top: y - LIES.high,
  bottom: y,
})

const isLanding = (foe: Foe) =>
  foe.attack === "stamp" && foe.moodSteps >= FLIGHT_STEPS

/** He is only dangerous as he comes down. What he writes hurts by itself. */
export const isDangerous = (foe: Foe) =>
  foe.mood === "strike" &&
  (foe.attack !== "stamp" || foe.moodSteps > FLIGHT_STEPS / 2)

/** From behind his feet to ahead of them, and from so low to so high. */
type Reach = readonly [from: number, to: number, low: number, high: number]

/**
 * How far what he holds out reaches in all that he does. It is him, so a blow at it
 * counts, and it hurts nobody: what does is his blow alone.
 */
const REACHES: Readonly<Record<string, readonly Reach[]>> = {
  "idle wake": [[-120, 170, 0, 300]],
  "idle notes": [[-120, 170, 0, 300]],
  "idle ready": [[-230, 245, 0, 350]],
  "idle crack": [[-315, 315, 0, 405]],
  "windup stamp": [[-240, 240, 0, 340]],
  "strike stamp": [[-300, 300, 0, 610]],
  "windup flop": [[-335, 240, 0, 445]],
  "strike flop": [[-240, 455, 0, 455]],
  "windup cross": [
    [-320, 240, 100, 340],
    [-190, 130, 340, 700],
  ],
  "strike cross": [[-205, 500, 0, 390]],
  "windup rule low": [[-525, 240, 0, 340]],
  "strike rule low": [[-235, 550, 0, 330]],
  "windup rule high": [[-235, 260, 100, 480]],
  "strike rule high": [[-235, 510, 60, 540]],
  "windup reads": [[-250, 245, 0, 420]],
  "strike reads": [[-205, 245, 0, 425]],
  "windup stop": [
    [-245, 250, 100, 480],
    [20, 190, 480, 745],
  ],
  "strike stop": [[-225, 365, 0, 460]],
  "windup stays": [[-305, 645, 120, 355]],
  "strike stays": [[-280, 525, 0, 330]],
  "rest caught": [[-300, 190, 0, 365]],
  "rest stamp": [[-165, 255, 0, 385]],
  "rest cross": [[-185, 400, 0, 350]],
  "rest stop": [[-205, 350, 0, 300]],
  "rest stays": [[-220, 415, 0, 300]],
  "rest rule low": [[-230, 475, 0, 310]],
  "rest rule high": [[-230, 445, 0, 310]],
  rest: [[-230, 285, 0, 330]],
}
/** So soon after a blow his arm hangs down again. */
const DROPS_IN = 12
/** The arm that lies before him on the floor. */
const LYING_ARM: Reach = [LIES.far, 410, 0, 130]

const hasLetGo = ({ attack, moodSteps }: Foe) =>
  moodSteps >= (ATTACKS[attack]?.windupSteps ?? Infinity) - LETS_GO - 1

const reachesOf = (foe: Foe): readonly Reach[] => {
  const { mood, attack, moodSteps } = foe
  if (isLying(foe)) return [LYING_ARM]
  const isCaught = attack === "caught"
  if (mood === "rest" && !isCaught && moodSteps >= DROPS_IN) return REACHES.rest
  const line = attack === "rule" ? ` ${ruleOf(foe)}` : ""
  const reach = REACHES[`${mood} ${attack}${line}`] ?? REACHES[mood] ?? []
  if (mood !== "windup" || !hasLetGo(foe)) return reach
  return [...reach, ...(REACHES[`strike ${attack}${line}`] ?? [])]
}

const partOf = ({ x, y, facing }: Foe, reach: Reach): Part => {
  const [from, to, low, high] = reach
  const sides = [x + from * facing, x + to * facing]
  const box = {
    left: Math.min(...sides),
    right: Math.max(...sides),
    top: y - high,
    bottom: y - low,
  }
  return { box, hurts: false }
}

const hard = (box: Box): Part => ({ box, hurts: true, isHard: true })

/** What hurts beside his body, or instead of it. */
export const partsOf = (foe: Foe): readonly Part[] => {
  const held = reachesOf(foe).map((reach) => partOf(foe, reach))
  if (!isLying(foe)) return [...held, ...strokesIn(foe)]
  return [{ box: lyingBox(foe), hurts: false, isHard: true }, ...held]
}

const strokesIn = (foe: Foe): readonly Part[] => {
  if (foe.mood !== "strike") return []
  if (foe.attack === "cross") return crossAt(foe.aimX, foe.aimY).map(hard)
  if (foe.attack === "rule") return [hard(ruledBox(foe))]
  const own = strokesOf(foe)
  if (own) return own.map(hard)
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
