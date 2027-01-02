import { clamp } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import {
  CELL,
  ceilingAbove,
  cellAt,
  type Grid,
  isSlope,
  isStoneAt,
} from "@/src/sim/grid"
import { isTakenAhead } from "@/src/sim/elbowRoom"
import type { Run } from "@/src/sim/state"
import {
  FOOT,
  LEG,
  type Legs,
  legsOf,
  placeOn,
  REST_STEPS,
  type Span,
  STRIDE,
  STRIDE_STEPS,
  stridden,
  strideOf,
  STRIKE_STEPS,
  STUCK_STEPS,
  SWING_STEPS,
  TAPS,
  TURN_STEPS,
  WINDUP_STEPS,
} from "./circumspectLegs"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const NOTICES = 12 * CELL
/** It would rather stand as far off as it likes its circles wide. */
const LIKES = 5 * CELL
const IDLE_STEPS = 44
/** Between these the point of its pencil comes down, from its needle on. */
const LEAST = 3.4 * CELL
const MOST = 7 * CELL
/** It doesn't take the trouble for who is further off than this. */
const CARES = MOST + CELL
/** What is so much higher is out of its circle, and its pencil gets through no floor. */
const HIGHEST = 7 * CELL
const LOWEST = 1.5 * CELL
/** It is stuck and giddy, and each blow counts for more. */
const STUCK_SOFTNESS = 1.6
const CUTS = 14
/** From here to its end a leg is pencil, and that is what hurts. */
const PENCIL = 0.68
const HALF = 24
const HEAD = { aside: 66, above: 104, below: 54 }

const around = ({ x, y }: { x: number; y: number }, half: number): Box => ({
  left: x - half,
  right: x + half,
  top: y - half,
  bottom: y + half,
})

/** The pencil as it goes by in this step, or as it has stuck in the floor. */
const pencilOf = (foe: Foe): Box[] => {
  if (foe.mood !== "strike") return []
  const at = Math.min(foe.moodSteps, SWING_STEPS)
  const isDown = foe.moodSteps > SWING_STEPS
  return (isDown ? [0] : [0, 0.34, 0.67]).flatMap((ago) => {
    const legs = legsOf(foe, Math.max(0, at - ago))
    return [PENCIL + 0.06, 0.84, 0.97].map((along) =>
      around(placeOn(foe, legs, along), HALF),
    )
  })
}

/** Its head and its legs, where blows meet it too. */
const restOf = (foe: Foe, legs: Legs): Box[] => {
  const { x, y } = placeOn(foe, legs, 0)
  const head = {
    left: x - HEAD.aside,
    right: x + HEAD.aside,
    top: y - HEAD.above,
    bottom: y + HEAD.below,
  }
  const needle = {
    x: foe.x + foe.facing * legs.foot,
    y: foe.y - legs.lift - HALF,
  }
  return [
    head,
    around(needle, HALF),
    ...[0.3, 0.5, 0.7, 0.95].map((along) =>
      around(placeOn(foe, legs, along), HALF),
    ),
  ]
}

/** How far it can go that way from here before the floor ends, or a wall is there. */
const roomFor = (grid: Grid, x: number, y: number, way: number) => {
  const most = LEG + MOST
  for (let far = 0; far < most; far += CELL / 4) {
    const at = x + way * far
    const isWall = [45, 150].some((up) => isStoneAt(grid, at, y - up))
    const column = Math.floor(at / CELL)
    const held = [-20, 20].some((down) => {
      const cell = cellAt(grid, column, Math.floor((y + down) / CELL))
      return cell === "solid" || cell === "platform" || isSlope(cell)
    })
    if (isWall || !held) return { far, isWall }
  }
  return { far: most, isWall: false }
}

/** The lowest that the ceiling is over where its leg goes, counted from the floor. */
const roofOver = ({ x, y }: Foe, grid: Grid, back: number, ahead: number) => {
  let roof = Infinity
  for (let at = -back; at < ahead; at += CELL / 2) {
    roof = Math.min(roof, y - ceilingAbove(grid, x + at, y - CELL))
  }
  return roof
}

const needleOf = ({ x, facing }: Foe) => x - facing * FOOT

const STANDS: Span = {
  far: LIKES,
  roof: 4 * LEG,
  back: 2 * LEG,
  ahead: 4 * LEG,
  strides: null,
  turns: null,
}

const farTo = (foe: Foe, { hero }: Run, ahead: number) => {
  const far = (hero.x - needleOf(foe)) * foe.facing
  return clamp(far, LEAST, Math.max(LEAST, Math.min(MOST, ahead - HALF)))
}

/** It looks how much room there is for a whole circle. */
const lookAround = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const needle = needleOf(foe)
  const { far: ahead } = roomFor(grid, needle, foe.y, foe.facing)
  const behind = roomFor(grid, needle, foe.y, -foe.facing)
  const back = behind.isWall ? behind.far : 2 * LEG
  const [left, right] = foe.facing > 0 ? [back, ahead] : [ahead, back]
  const [least, most] = [Math.min(left, 1.3 * LEG), Math.min(right, 1.3 * LEG)]
  const roof = roofOver({ ...foe, x: needle }, grid, least, most) - HALF
  foe.span = { ...STANDS, far: farTo(foe, run, ahead), roof, back, ahead }
}

const isTurning = ({ span, moodSteps }: Foe) =>
  !!span && span.turns !== null && moodSteps - span.turns < TURN_STEPS

/** It only sets out if its pencil has found firm floor for all of the stride. */
const setOut = (foe: Foe, run: Run) => {
  const { rooms, at } = run
  const { far } = roomFor(rooms[at].grid, needleOf(foe), foe.y, foe.facing)
  if (far < STRIDE + 2 * FOOT + CELL / 2) return
  if (isTakenAhead(foe, run, STRIDE)) return
  foe.span = { ...STANDS, strides: foe.moodSteps }
}

/**
 * A pair of compasses, more than twice as tall as a hero, that likes everybody at a
 * distance. It takes that of the hero, and swings its pencil all the way around, to come
 * down just there. Get in to its foot, or get away: then it is stuck, and giddy.
 */
export const circumspect: FoeKind = {
  name: "Circumspect",
  mark: "A",
  width: 138,
  height: 322,
  health: 42,
  weight: 1.3,
  touch: 12,
  gold: 15,
  yields: 0,
  // Those that come to the hero drive it to where the pencil comes down.
  goesWith: ["alphabite", "omnibus", "slipsmith"],
  softness: ({ mood, moodSteps }) =>
    mood === "rest" && moodSteps <= STUCK_STEPS ? STUCK_SOFTNESS : 1,
  isBodyHarmless: () => true,
  parts: (foe) => [
    ...restOf(foe, legsOf(foe)).map((box) => ({ box, hurts: false })),
    ...pencilOf(foe).map((box) => ({ box, hurts: true })),
  ],
  // The pencil asks nobody whose friend they are.
  tramples(foe) {
    const pieces = pencilOf(foe)
    if (pieces.length === 0) return null
    const box = {
      left: Math.min(...pieces.map(({ left }) => left)),
      right: Math.max(...pieces.map(({ right }) => right)),
      top: Math.min(...pieces.map(({ top }) => top)),
      bottom: Math.max(...pieces.map(({ bottom }) => bottom)),
    }
    return { box, damage: CUTS, pieces }
  },
  act(foe, run) {
    if (foe.isGrounded) foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        if (!foe.isGrounded || isTurning(foe)) break
        const stride = strideOf(foe)
        if (stride !== null) {
          const next = stridden(stride + 1 / STRIDE_STEPS)
          foe.vx = foe.facing * STRIDE * (next - stridden(stride))
          break
        }
        const { x, y, distance } = wayToHero(foe, run)
        const { facing } = foe
        turnToHero(foe, run)
        if (foe.facing !== facing) {
          foe.span = { ...STANDS, turns: foe.moodSteps }
          break
        }
        if (distance > NOTICES) break
        const below = run.hero.y - foe.y
        const isReady = foe.moodSteps > IDLE_STEPS
        if (isReady && Math.abs(x) < CARES && y > -HIGHEST && below < LOWEST) {
          lookAround(foe, run)
          setMood(foe, "windup")
        } else if (Math.abs(x) > LIKES) setOut(foe, run)
        break
      }
      case "windup":
        // Where it taps, there it will come down.
        if (foe.span && foe.moodSteps <= TAPS) {
          foe.span = { ...foe.span, far: farTo(foe, run, foe.span.ahead) }
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === SWING_STEPS) {
          const { x, y } = placeOn(foe, legsOf(foe), 1)
          run.events.push({ type: "pricked", x, y })
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
