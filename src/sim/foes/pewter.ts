import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { turnBackAtOthers } from "./walkAround"

const LENGTH = 288
const HEIGHT = 100
/** How far it gets by going over once: it stands on its end in between. */
export const TUMBLE = LENGTH + HEIGHT
const NOTICES = 11 * CELL
const NOTICES_ABOVE = 5 * CELL
const IDLE_STEPS = 40
/** From which step of its wind-up on it does what. */
export const WINDUP = {
  /** It sits back on its haunches, after it was startled. */
  gathers: 9,
  /** It throws its tail up over its head. */
  heaves: 28,
  /** It stands on its front end, and totters. */
  towers: 56,
  /** It leans back once more. That is the last sign. */
  leans: 68,
  ends: 80,
} as const
const STRIKE_STEPS = 19
const REST_STEPS = 116
/** So long before the end of its rest it rolls over, back onto its feet. */
export const RIGHTING_STEPS = 24
/** In which step of its rest it does. */
export const RIGHTS = REST_STEPS - RIGHTING_STEPS
/** How far it sits back, how far it rears up, and how far it leans back from there. */
const SITS = -0.4
const BRINK = 1.44
const LEANS = 1.24

/** While nobody is near it plods for so long, and then has a rest. */
const PLODS = 190
const PLODS_EVERY = 300
const PLOD = 0.85
/** How far it goes from its place. */
const STRAYS = 3 * CELL

/** So much air is over it at least: for a hero to come down on it, and to stand on end. */
const AIR = 5 * CELL

/** Slow, then fast, then slow. */
const swing = (part: number) => part * part * (3 - 2 * part)
const fall = (part: number) => part ** 1.8

type Lean = Readonly<{
  /** How far it has gone over: from 0 on its feet to half a turn on its back. */
  turn: number
  /** Where the middle of its feet is, beside its place, the way that it faces. */
  aside: number
  /** What it takes up in the room. */
  box: Box
}>

/** How far it has gone over in this step of its wind-up. */
const rearing = (step: number): number => {
  const { gathers, heaves, towers, leans, ends } = WINDUP
  const keys = [
    [0, 0],
    [gathers, 0],
    [heaves, SITS],
    [towers, BRINK],
    [leans, BRINK],
    [ends, LEANS],
  ] as const
  const i = keys.findIndex(([at]) => at > step)
  if (i < 0) return LEANS
  const [[from, was], [to, will]] = [keys[i - 1], keys[i]]
  return was + (will - was) * swing((step - from) / (to - from))
}

const turnOf = ({ mood, moodSteps }: Foe): number => {
  switch (mood) {
    case "idle":
      return 0
    case "windup":
      return rearing(moodSteps)
    case "strike": {
      const part = Math.min(1, moodSteps / STRIKE_STEPS)
      return LEANS + (Math.PI - LEANS) * fall(part)
    }
    case "rest":
      return Math.PI
  }
}

/** How it is held while it is turned so far over the edge that it stands on. */
export const leanOf = (foe: Foe, turn = turnOf(foe)): Lean => {
  const { mood, facing, x, y, aimX } = foe
  const [cos, sin] = [cosOf(turn), sinOf(turn)]
  let aside = (-HEIGHT / 2) * sin
  if (mood === "windup" || mood === "strike") {
    const gone = (x - aimX) * facing
    // It sits back on its hind feet. Then it goes over its front feet, then over the front of its seat.
    aside =
      turn < Math.PI / 2
        ? (LENGTH / 2) * (1 - cos) * (turn < 0 ? -1 : 1) - gone
        : LENGTH / 2 + HEIGHT - (LENGTH / 2) * cos - HEIGHT * sin - gone
  }
  const corners = [
    [-LENGTH / 2, 0],
    [LENGTH / 2, 0],
    [LENGTH / 2, -HEIGHT],
    [-LENGTH / 2, -HEIGHT],
  ].map(([right, down]) => ({
    x: x + (aside + right * cos - down * sin) * facing,
    y: right * sin + down * cos,
  }))
  const across = corners.map((corner) => corner.x)
  const down = corners.map((corner) => corner.y)
  return {
    turn,
    aside,
    box: {
      left: Math.min(...across),
      right: Math.max(...across),
      top: y - (Math.max(...down) - Math.min(...down)),
      bottom: y,
    },
  }
}

/** On a short ledge under a low ceiling, nothing could ever hurt it. */
const fits = (grid: Grid, x: number, y: number) =>
  y - ceilingAbove(grid, x, y - CELL) >= AIR

/** It plods to and fro by itself, and never to where it couldn't stand on end. */
const plod = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  turnBackAtOthers(foe, run)
  const { x, homeX, facing, moodSteps } = foe
  const isFar = Math.abs(x - homeX) > STRAYS && (x - homeX) * facing > 0
  const ahead = x + facing * (CELL / 2)
  const floor = walkTo(grid, foe, ahead)
  if (isFar || floor === null || !fits(grid, ahead, floor)) {
    foe.facing = facing > 0 ? -1 : 1
    return
  }
  if (moodSteps % PLODS_EVERY < PLODS) patrol(foe, grid, PLOD)
}

/** Whether there is floor and air for it to come down on. */
const hasRoom = (foe: Foe, grid: Grid, facing = foe.facing): boolean => {
  const { x } = foe
  for (let far = 0; far <= TUMBLE + LENGTH / 2; far += CELL / 2) {
    const at = x + facing * far
    const floor = walkTo(grid, foe, at)
    if (floor === null || isStoneAt(grid, at, floor - HEIGHT / 2)) return false
  }
  const to = x + facing * TUMBLE
  return fits(grid, to, walkTo(grid, foe, to) ?? foe.y)
}

/**
 * A pew made of pewter, longer than all others are. It sits back, stands up on its front
 * end, and falls over onto whoever is before it. Step back, and hit it while it lies on
 * its back.
 */
export const pewter: FoeKind = {
  name: "Pewter",
  mark: "p",
  width: LENGTH,
  height: HEIGHT,
  health: 46,
  // So heavy that no blow gets it back onto its feet, nor stops it.
  weight: 5,
  touch: 16,
  gold: 13,
  // One that makes heroes jump, and one that is above. Burning wax would leave no
  // place to stand behind it.
  goesWith: ["candleback", "sloshpot"],
  fits,
  parts(foe) {
    if (foe.mood === "idle") return []
    return [{ box: leanOf(foe).box, hurts: foe.mood === "strike" }]
  },
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        const { grid } = run.rooms[run.at]
        const { x, y } = wayToHero(foe, run)
        if (Math.abs(x) > NOTICES || Math.abs(y) > NOTICES_ABOVE) {
          if (foe.isGrounded) plod(foe, run)
          break
        }
        // Whoever is right over it doesn't make it turn to and fro.
        if (Math.abs(x) > LENGTH / 2) turnToHero(foe, run)
        if (foe.moodSteps <= IDLE_STEPS || !foe.isGrounded) break
        if (!hasRoom(foe, grid)) {
          // With a wall before it, it gets away from there first.
          const back = foe.facing > 0 ? -1 : 1
          if (!hasRoom(foe, grid, back)) break
          foe.facing = back
        }
        foe.aimX = foe.x
        setMood(foe, "windup")
        break
      }
      case "windup":
        if (foe.moodSteps >= WINDUP.ends) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = (foe.facing * TUMBLE) / STRIKE_STEPS
        if (foe.moodSteps < STRIKE_STEPS) break
        setMood(foe, "rest")
        run.events.push({ type: "thud", x: foe.x, y: foe.y })
        break
      case "rest":
        if (foe.moodSteps < REST_STEPS) break
        // It rolls over its side: so its head is where it was, and it looks the other way.
        foe.facing = foe.facing > 0 ? -1 : 1
        setMood(foe, "idle")
        break
    }
  },
}
