import { isLedgeAhead } from "@/src/sim/body"
import type { Grid } from "@/src/sim/grid"
import {
  type Foe,
  type FoeKind,
  isProvoked,
  type Part,
  patrol,
  noticesHero,
  setMood,
  turnToHero,
} from "./foe"
import { turnBackAtOthers } from "./walkAround"

const WIDTH = 176
const HEIGHT = 120
const PATROL_SPEED = 2
const CHARGE_SPEED = 12
const SIGHT = 620
/** It notices, rears up with its wing cases open, and comes down with its horn ahead. */
export const REARS_AT = 10
/** It backs up this fast, for a run-up, but never so far that it is out of sight. */
const BACKS_UP = 2
export const DROPS_AT = 52
export const WINDUP_STEPS = 66
const CHARGE_STEPS = 60
const REST_STEPS = 74
/** What it keeps of its speed in each step, once it doesn't run any more. */
const SKIDS = 0.78
const BOUNCES = -7
/** It walks for a while, and then stands still, and sees to its candles. */
const WALKS_STEPS = 190
const STANDS_STEPS = 90
export const STANDS_EVERY = WALKS_STEPS + STANDS_STEPS
/** What its rest is called if it has run into a wall. */
export const CRASH = "crash"

/** For how many steps it has stood there now, or none if it walks. */
export const standsFor = ({ mood, moodSteps }: Foe): number =>
  mood === "idle" ? Math.max(0, (moodSteps % STANDS_EVERY) - WALKS_STEPS) : 0

/** What is low of it, and runs people over. Who brushes its back with a toe is over it. */
const RAM = { high: 90, behind: 74, ahead: 126 }
/** Once it runs, or has stopped, its wing cases take so long to shut. */
const SHUTS_STEPS = 7
const FLUNG_STEPS = 26
const CRASHED_STEPS = 34

/** Whether its wing cases stand open over it. */
const isOpen = ({ mood, moodSteps, attack }: Foe): boolean => {
  if (attack && attack !== CRASH) return false
  switch (mood) {
    case "windup":
      return moodSteps >= REARS_AT
    case "strike":
      return moodSteps < SHUTS_STEPS
    case "rest":
      return (
        moodSteps >= 0 && moodSteps < (attack ? CRASHED_STEPS : FLUNG_STEPS)
      )
    case "idle":
      return false
  }
}

/** Whether its horn points ahead of it. */
const isLevelled = ({ mood, moodSteps, attack }: Foe): boolean =>
  (!attack &&
    (mood === "strike" || (mood === "windup" && moodSteps >= DROPS_AT))) ||
  (mood === "rest" &&
    moodSteps >= 0 &&
    attack !== "trick" &&
    moodSteps < FLUNG_STEPS)

/** A champion is larger, and so is all of it. */
const partsOf = (foe: Foe): readonly Part[] => {
  const { mood, x, y, width, height, facing } = foe
  const size = width / WIDTH
  const parts: Part[] = []
  if (isOpen(foe)) {
    const middle = x - facing * width * 0.22
    const half = width * 0.68
    const box = { left: middle - half, right: middle + half }
    const up = { top: y - height * 1.95, bottom: y - height * 0.5 }
    parts.push({ box: { ...box, ...up }, hurts: false })
  }
  if (isLevelled(foe)) {
    const [tail, tip] = [-RAM.behind, RAM.ahead].map(
      (far) => x + facing * far * size,
    )
    const box = { left: Math.min(tail, tip), right: Math.max(tail, tip) }
    const low = { top: y - RAM.high * size, bottom: y }
    parts.push({ box: { ...box, ...low }, hurts: mood === "strike" })
  }
  return parts
}

/** It doesn't slide off the floor that it stands on. */
const stayUp = (foe: Foe, grid: Grid) => {
  if (isLedgeAhead(foe, grid, foe.vx > 0 ? 1 : -1)) foe.vx = 0
}

/**
 * A beetle as wide as a table, with a row of candles on its back. It rears up, throws its
 * wing cases open, and runs straight at whoever it sees, and at who hits it from behind.
 * Jump over it.
 */
export const candleback: FoeKind = {
  name: "Candleback",
  mark: "c",
  width: WIDTH,
  height: HEIGHT,
  health: 28,
  weight: 1,
  touch: 18,
  gold: 9,
  // What comes along makes a jump over its charge harder.
  goesWith: ["puddlewick", "sloshpot", "yolkel", "pewter"],
  parts: partsOf,
  // Its back is no horn: who lands on it while it runs is not run over.
  isBodyHarmless: ({ mood, attack }) => mood === "strike" && !attack,
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle":
        foe.attack = ""
        turnBackAtOthers(foe, run)
        patrol(foe, grid, standsFor(foe) > 0 ? 0 : PATROL_SPEED)
        if (isProvoked(foe)) turnToHero(foe, run)
        else if (!noticesHero(foe, run, SIGHT)) break
        setMood(foe, "windup")
        break
      case "windup":
        // It steps back a little as it rears up.
        foe.vx =
          foe.moodSteps >= REARS_AT && foe.moodSteps < DROPS_AT - 4
            ? -foe.facing * BACKS_UP
            : 0
        if (isLedgeAhead(foe, grid, foe.facing > 0 ? -1 : 1)) foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = foe.facing * CHARGE_SPEED
        if (
          (foe.hitWall && foe.moodSteps > 1) ||
          isLedgeAhead(foe, grid, foe.facing) ||
          foe.moodSteps >= CHARGE_STEPS
        ) {
          const isCrash = foe.hitWall && foe.moodSteps > 1
          if (isCrash) foe.attack = CRASH
          foe.vx = isCrash ? foe.facing * BOUNCES : foe.vx * SKIDS
          setMood(foe, "rest")
          stayUp(foe, grid)
        }
        break
      case "rest":
        foe.vx *= SKIDS
        stayUp(foe, grid)
        if (foe.moodSteps < REST_STEPS) break
        // It has run past whoever jumped, and looks round for them.
        turnToHero(foe, run)
        foe.attack = ""
        setMood(foe, "idle")
        break
    }
  },
}
