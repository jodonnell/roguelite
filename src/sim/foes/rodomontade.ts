import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, patrol, setMood, turnToHero } from "./foe"

const WIDTH = 66
/** With its rod pulled in it is lower than any hero, and with that out it is higher. */
const HEIGHT = 92
const ROD = 98
/** It slides into itself within so many steps. */
const DUCK_STEPS = 9
const ROD_WIDTH = 26
const HOBBLE_SPEED = 0.9
const NOTICES = 11 * CELL
const NOTICES_ABOVE = 8 * CELL
const IDLE_STEPS = 80
const WINDUP_STEPS = 78
/** So long before it comes, the lightning has chosen its place. */
const SET_STEPS = 22
/** One that is startled is struck so soon: just time enough to get away from it. */
const STARTLED_STEPS = 34
const STRIKE_STEPS = 14
const GLOATS_STEPS = 74
const STRUCK_STEPS = 140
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

/** How much of its rod is out, from 0 to 1. */
const outOf = ({ mood, attack, moodSteps }: Foe) => {
  if (attack !== "" || mood === "idle" || mood === "rest") return 1
  return mood === "windup" ? Math.max(0, 1 - moodSteps / DUCK_STEPS) : 0
}

/** How high it reaches now. */
export const topOf = (foe: Foe) =>
  foe.y - foe.height - (foe.kind === "rodomontade" ? ROD * outOf(foe) : 0)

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
 * A lightning rod that has never met anybody higher than itself, and says so. When
 * thunder comes it ducks. Lightning strikes whoever has the highest head: be lower than
 * the others, or make it jump.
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
  goesWith: ["dandelord", "dingle", "sloshpot"],
  fits,
  isHarmless: ({ mood }) => mood !== "strike",
  isBodyHarmless: () => true,
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "struck" ? 1.6 : 1,
  parts(foe) {
    const { x, y, mood, bolt } = foe
    const top = topOf(foe)
    const box = {
      left: x - ROD_WIDTH / 2,
      right: x + ROD_WIDTH / 2,
      top,
      bottom: y - HEIGHT / 2,
    }
    const rod = { box, hurts: false }
    if (mood !== "strike" || !bolt) return [rod]
    return [rod, { box: bolt.box, hurts: true, isHard: true }]
  },
  onHit(foe, run) {
    if (foe.mood !== "windup" || foe.attack !== "") return
    foe.attack = "startled"
    foe.moodSteps = Math.max(foe.moodSteps, WINDUP_STEPS - STARTLED_STEPS)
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
          foe.bolt = boltAt(highest(foe, run), grid, isSet)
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
