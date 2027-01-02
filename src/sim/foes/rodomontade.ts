import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  patrol,
  setMood,
  turnToHero,
} from "./foe"

const WIDTH = 112
/** With its neck pulled in it is lower than any hero, and with that out four times as high. */
const HEIGHT = 106
const ROD = 284
const ROD_WIDTH = 92
/** It hears thunder and stretches, and only then slides into itself, piece by piece. */
export const HEARS_STEPS = 14
const DUCK_STEPS = 12
export const DUCKED_AT = HEARS_STEPS + DUCK_STEPS
/** Its arm is out before it is all down. */
const POINTS_AT = HEARS_STEPS + DUCK_STEPS / 2
/** From its middle to the tips of its fingers, and how high those get. */
const ARMS = [128, 176, 20] as const
/** As one has just been struck, the finger that points at it is still out. */
const POINTS_ON = 10
const FINGER = 184
/** As it ducks, what it wears spreads out over the floor. */
const FLAT = [92, HEIGHT + 20, HEIGHT / 2] as const
/** Once it has ducked it points at whoever is the highest, from here, with an arm so long. */
const SHOULDER = { x: 35, y: 64 } as const
const ARM = 122
const HAND = 44
const HOBBLE_SPEED = 0.9
const NOTICES = 11 * CELL
const NOTICES_ABOVE = 8 * CELL
const IDLE_STEPS = 80
export const WINDUP_STEPS = 78
/** So long before it comes, the lightning has chosen its place. */
export const SET_STEPS = 28
/** And so long before, it shuts its lid: always, also if it is going to be struck itself. */
export const LAST_STEPS = 12
/** One that is startled is struck so soon, whenever that was: time to get away from it. */
export const STARTLED_STEPS = 42
const STRIKE_STEPS = 14
/** Its neck comes out again, and is stuck after the first piece, until that gives. */
export const PEEKS_AT = 8
export const STUCK_AT = 20
export const COMES_LOOSE_AT = 60
/** It is out so soon then that no blow can come too early. */
const COMES_OUT_IN = 3
const GLOATS_STEPS = 88
const STUCK = 0.66
export const STRUCK_STEPS = 140
/** Its neck goes soft then, and its head hangs down ahead of it so far, and so high. */
/** It lifts its own head up with one hand, and then that falls down again. */
export const LIFTS_AT = 84
export const DROPS_AT = 110
export const FALLS_AT = 5
const LIMP_STEPS = 18
export const GETS_UP_STEPS = 10
const LIMP = { ahead: 168, top: 225, lifted: 265 }
const BOLT_WIDTH = 84
/** What it takes from other foes, and from who had thought of it. */
const BOLT_DAMAGE = 16

/** Whether there is room for its rod. */
const fits = (grid: Grid, x: number, y: number) =>
  y - ceilingAbove(grid, x, y - HEIGHT / 2) >= HEIGHT + ROD

/** The lightning that it calls, on its way to whoever is the highest. */
export type Bolt = Readonly<{
  box: Box
  /** The head that it is going for. */
  to: number
  /** It follows nobody any more. */
  isSet: boolean
}>

const ON_ITS_TOES = 1.06

/** How much of its rod is out, from 0 to 1. */
const outOf = ({ mood, attack, moodSteps }: Foe) => {
  if (mood === "windup") {
    if (attack !== "") return ON_ITS_TOES
    return (
      ON_ITS_TOES * (1 - clamp((moodSteps - HEARS_STEPS) / DUCK_STEPS, 0, 1))
    )
  }
  if (attack !== "" || mood === "idle") return 1
  if (mood === "strike") return 0
  const comesOut = (at: number) => clamp((moodSteps - at) / COMES_OUT_IN, 0, 1)
  return (
    STUCK * comesOut(PEEKS_AT - 2) + (1 - STUCK) * comesOut(COMES_LOOSE_AT - 2)
  )
}

/** Which way it points, as an angle in the room, or null while it points at nobody. */
export const pointsAt = ({
  x,
  y,
  facing,
  mood,
  attack,
  moodSteps,
  bolt,
}: Foe) => {
  const isPointing =
    mood === "strike" || (mood === "windup" && moodSteps >= POINTS_AT)
  if (!isPointing || attack !== "" || !bolt) return null
  const aside = (bolt.box.left + bolt.box.right) / 2 - x - SHOULDER.x * facing
  // Never into the floor or over its own head.
  const ahead = Math.max(20, aside * facing)
  const up = Math.max(0, y - SHOULDER.y - bolt.to)
  return atan2Of(-up, ahead * facing)
}

/** Its arm, as far as it is stretched out: it is hit there too. */
const armOf = (foe: Foe): Part[] => {
  const way = pointsAt(foe)
  if (way === null) return []
  return [0.55, 1].map((part) => {
    const x = foe.x + SHOULDER.x * foe.facing + cosOf(way) * ARM * part
    const y = foe.y - SHOULDER.y + sinOf(way) * ARM * part
    const half = HAND / 2
    const box = {
      left: x - half,
      right: x + half,
      top: y - half,
      bottom: y + half,
    }
    return { box, hurts: false }
  })
}

/** How high it reaches now. */
export const topOf = (foe: Foe) =>
  foe.y - foe.height - (foe.kind === "rodomontade" ? ROD * outOf(foe) : 0)

/** What there is of it over its gown, and how far its arms go. */
const upperOf = (foe: Foe): Box[] => {
  const { x, y, facing, mood, attack, moodSteps } = foe
  const around = (half: number, top: number, bottom: number): Box => ({
    left: x - half,
    right: x + half,
    top: y - top,
    bottom: y - bottom,
  })
  const isStruck = mood === "rest" && attack === "struck"
  const falls = isStruck && moodSteps >= FALLS_AT
  const stands =
    !isStruck ||
    moodSteps < LIMP_STEPS ||
    moodSteps > STRUCK_STEPS - GETS_UP_STEPS
  const out = outOf(foe)
  const isFlat =
    mood === "strike"
      ? attack === ""
      : mood === "windup" && out === 0 && moodSteps > DUCKED_AT + 16
  const arms =
    mood === "rest" && moodSteps < POINTS_ON
      ? around(FINGER, ARMS[1], ARMS[2])
      : around(...ARMS)
  const all = [isFlat ? around(...FLAT) : arms]
  if (stands) all.push(around(ROD_WIDTH / 2, HEIGHT + ROD * out, HEIGHT / 2))
  if (falls) {
    const [near, far] = [0, LIMP.ahead * facing].sort((a, b) => a - b)
    const isLifted = moodSteps > LIFTS_AT && moodSteps < DROPS_AT + 6
    const top = isLifted ? LIMP.lifted : LIMP.top
    all.push({ ...around(0, top, 0), left: x + near, right: x + far })
  }
  return all
}

const groundUnder = (grid: Grid, x: number, from: number) => {
  let y = Math.ceil(from)
  while (y < grid.length * CELL && !isStoneAt(grid, x, y)) y += 1
  return y
}

/** Of all that are near, whoever has the highest head. */
const highest = (foe: Foe, run: Run) => {
  const all = [
    ...run.rooms[run.at].foes.map((one) => ({ x: one.x, top: topOf(one) })),
    { x: run.hero.x, top: boxOf(run.hero).top },
  ]
  return all
    .filter(
      ({ x, top }) =>
        Math.abs(x - foe.x) < NOTICES &&
        Math.abs(top - foe.y) < NOTICES_ABOVE &&
        isInSight({ x, y: top }, run),
    )
    .reduce((a, b) => (b.top < a.top ? b : a), { x: foe.x, top: topOf(foe) })
}

export const boltAt = (
  { x, top }: Readonly<{ x: number; top: number }>,
  grid: Grid,
  isSet: boolean,
): Bolt => ({
  box: {
    left: x - BOLT_WIDTH / 2,
    right: x + BOLT_WIDTH / 2,
    top: ceilingAbove(grid, x, top),
    bottom: groundUnder(grid, x, top),
  },
  to: top,
  isSet,
})

const tell = (foe: Foe, run: Run, what: string, x = foe.x, y = foe.y) =>
  run.events.push({ type: "antic", foe: "rodomontade", what, x, y })

/** Strikes all foes that are in its way. The hero it hurts as any foe does. */
export const strikeFoes = (foe: Foe, bolt: Bolt, run: Run) => {
  tell(foe, run, "strikes", (bolt.box.left + bolt.box.right) / 2, bolt.to)
  for (const other of run.rooms[run.at].foes) {
    if (!overlaps(bolt.box, boxOf(other))) continue
    if (other === foe) {
      foe.attack = "struck"
      tell(foe, run, "struck", foe.x, topOf(foe))
    }
    hurtFoe(run, other, BOLT_DAMAGE, other.x < foe.x ? -1 : 1)
  }
}

/**
 * A lightning rod as tall as a house, with its nose in the air. When thunder comes it
 * pulls its neck in, and points at somebody else. Lightning strikes whoever has the highest head: step aside, or hit
 * it, and its own head shoots up.
 */
export const rodomontade: FoeKind = {
  name: "Rodomontade",
  mark: "D",
  width: WIDTH,
  height: HEIGHT,
  health: 40,
  // It is bolted to a slate, and no blow stops it.
  weight: 6,
  touch: 17,
  gold: 13,
  // Those that fly are higher than a hero, and one makes heroes jump.
  oneAtATime: true,
  yields: 1,
  goesWith: ["dandelord", "dingle", "buttress"],
  fits,
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "struck" ? 1.6 : 1,
  parts(foe) {
    const own = upperOf(foe).map((box) => ({ box, hurts: false }))
    const all: Part[] = [...own, ...armOf(foe)]
    const { mood, bolt } = foe
    if (mood !== "strike" || !bolt) return all
    return [...all, { box: bolt.box, hurts: true, isHard: true }]
  },
  onHit(foe, run) {
    if (foe.mood !== "windup" || foe.attack !== "") return
    foe.attack = "startled"
    foe.moodSteps = WINDUP_STEPS - STARTLED_STEPS
    tell(foe, run, "startled", foe.x, topOf(foe))
  },
  act(foe, run) {
    const { hero, rooms, at } = run
    const { grid } = rooms[at]
    if (foe.mood !== "idle") foe.vx = 0
    switch (foe.mood) {
      case "idle":
        foe.attack = ""
        foe.bolt = null
        if (!fits(grid, foe.x + foe.facing * WIDTH, foe.y)) foe.hitWall = true
        patrol(foe, grid, HOBBLE_SPEED)
        if (
          foe.moodSteps > IDLE_STEPS &&
          foe.isGrounded &&
          Math.abs(hero.x - foe.x) < NOTICES &&
          Math.abs(hero.y - foe.y) < NOTICES_ABOVE
        ) {
          turnToHero(foe, run)
          setMood(foe, "windup")
        }
        break
      case "windup": {
        const isSet = foe.moodSteps >= WINDUP_STEPS - SET_STEPS
        const isSelf = foe.attack === "startled"
        if (isSelf) {
          foe.bolt = boltAt({ x: foe.x, top: topOf(foe) }, grid, true)
        } else if (!foe.bolt?.isSet) {
          const aim = highest(foe, run)
          foe.bolt = boltAt(aim, grid, isSet)
          if (Math.abs(aim.x - foe.x) > WIDTH / 2) {
            foe.facing = aim.x < foe.x ? -1 : 1
          }
        }
        if (foe.moodSteps === WINDUP_STEPS - LAST_STEPS) {
          tell(foe, run, "shuts", foe.x, topOf(foe))
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      }
      case "strike":
        if (foe.moodSteps === 1 && foe.bolt) strikeFoes(foe, foe.bolt, run)
        if (foe.moodSteps < STRIKE_STEPS) break
        foe.bolt = null
        setMood(foe, "rest")
        break
      case "rest":
        if (
          foe.moodSteps >=
          (foe.attack === "struck" ? STRUCK_STEPS : GLOATS_STEPS)
        ) {
          setMood(foe, "idle")
        }
        break
    }
  },
}
