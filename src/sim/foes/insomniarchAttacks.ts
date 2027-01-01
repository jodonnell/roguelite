import type { Box, Direction } from "@/src/sim/body"
import { clamp } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import { earBox, setVigil, sideOf, vigilOf } from "./insomniarchEars"
import {
  isComing,
  sendSheep,
  sheepIn,
  snuffClocks,
  throwAlarm,
} from "./insomniarchNight"

type Attack = Readonly<{
  windupSteps: number
  /** What he does while he winds up, with the part of it that is over. */
  warn: (foe: Foe, run: Run, part: number) => void
  /** Does a step of it, and tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  restSteps: number
}>

export const antic = (foe: Foe, run: Run, what: string, x = foe.x) => {
  const y = foe.y - foe.height
  run.events.push({ type: "antic", foe: "insomniarch", what, x, y })
}

/** The snuffer is a brass cone as large as a hero. */
export const CONE = { half: 66, high: 150 }
const HANGS = 470
const FALLS = 9
const SNUFF_STRIKE = 13
/** From then on it goes where it goes, whatever he hears. */
const IS_SET = 0.66
/** It hangs on a pole, so he stands between so near and so far of it. */
const POLE = { near: 1.9 * CELL, far: 3.3 * CELL }
const STRIDE = 12

/** The long crook goes along the floor on one side of him. */
const CROOK = { from: -0.6 * CELL, to: 5.6 * CELL, half: 52, high: 62 }
const CROOK_STEPS = 24

const SHEEP_EVERY = 46
const SHEEP_RUN = 4.8 * CELL
const COUNT = [3, 3, 4]
/** In the end a clock comes down by the hero as the second sheep does, and it ticks. */
const CLOCK_AMONG = { cracks: 2, at: 52 }

const edgesOf = ({ rooms, at }: Run) => ({
  left: 2.2 * CELL,
  right: (rooms[at].grid[0].length - 2.2) * CELL,
})

/** Goes there on his bare feet, but never into a wall. */
export const walkTo = (foe: Foe, run: Run, x: number, speed: number) => {
  const { left, right } = edgesOf(run)
  foe.vx = clamp(clamp(x, left, right) - foe.x, -speed, speed)
  foe.vy = 0
}

/** The newest that he has heard is where he goes, unless he has made up his mind. */
const followNoise = (foe: Foe, part: number) => {
  const { heard } = vigilOf(foe)
  if (heard === null || part > IS_SET) return
  foe.aimX = heard
  setVigil(foe, { heard: null })
}

const standBy = (foe: Foe, run: Run, near: number, far: number) => {
  const side = sideOf(foe, foe.aimX)
  const away = Math.abs(foe.aimX - foe.x)
  const wanted = clamp(away, near, far)
  foe.facing = side
  // With a wall at his back he goes to the other side of it.
  const to = foe.aimX - side * wanted
  const { left, right } = edgesOf(run)
  const isIn = to >= left && to <= right
  walkTo(foe, run, isIn ? to : foe.aimX + side * wanted, STRIDE)
}

const snuff: Attack = {
  windupSteps: 50,
  warn(foe, run, part) {
    followNoise(foe, part)
    standBy(foe, run, POLE.near, POLE.far)
    const { cone } = vigilOf(foe)
    const from = cone ?? { x: foe.x, y: foe.y - HANGS }
    const x = from.x + (foe.aimX - from.x) * (part > IS_SET ? 0.5 : 0.22)
    setVigil(foe, { cone: { x, y: foe.y - HANGS } })
  },
  strike(foe, run) {
    foe.vx = 0
    const down = Math.min(1, foe.moodSteps / FALLS)
    const y = foe.y - HANGS * (1 - down * down)
    setVigil(foe, { cone: { x: foe.aimX, y } })
    if (foe.moodSteps === FALLS) {
      const { x, y } = { x: foe.aimX, y: foe.y }
      run.events.push({ type: "antic", foe: foe.kind, what: "snuffs", x, y })
      snuffClocks(run, x - CONE.half * 1.5, x + CONE.half * 1.5)
    }
    return foe.moodSteps >= SNUFF_STRIKE
  },
  restSteps: 50,
}

const crook: Attack = {
  windupSteps: 46,
  warn(foe, run, part) {
    followNoise(foe, part)
    standBy(foe, run, 1.6 * CELL, 3 * CELL)
  },
  strike(foe) {
    foe.vx = 0
    return foe.moodSteps >= CROOK_STEPS
  },
  restSteps: 46,
}

/** They come from so far that one can see them, past him if the hero is right there. */
const sendOne = (foe: Foe, run: Run) => {
  const { hero } = run
  const way: Direction = hero.x < foe.x ? -1 : 1
  const { left, right } = edgesOf(run)
  const from = Math.min(way * foe.x, way * hero.x - SHEEP_RUN) * way
  sendSheep(run, clamp(from, left, right), foe.y, way)
}

const sheep: Attack = {
  windupSteps: 54,
  warn(foe) {
    foe.vx = 0
  },
  strike(foe, run) {
    foe.vx = 0
    const { sent, heard } = vigilOf(foe)
    const all = COUNT[foe.cracks]
    if (heard !== null) return true
    if (foe.moodSteps % SHEEP_EVERY === 1 && sent < all) {
      sendOne(foe, run)
      setVigil(foe, { sent: sent + 1 })
      antic(foe, run, "counts")
    }
    const isForClock =
      foe.cracks >= CLOCK_AMONG.cracks && foe.moodSteps === CLOCK_AMONG.at
    if (isForClock) {
      const from = { x: foe.x, y: foe.y - 190 }
      throwAlarm(run, from, { x: run.hero.x, y: foe.y })
    }
    return sent >= all && !sheepIn(run).some((one) => isComing(run, one))
  },
  restSteps: 30,
}

/** Where they come down beside the hero. */
const ASIDE = [-1.3 * CELL, 3.4 * CELL]
const clocks: Attack = {
  windupSteps: 50,
  warn(foe) {
    foe.vx = 0
  },
  strike(foe, run) {
    foe.vx = 0
    const which = (foe.moodSteps - 1) / 9
    if (which in ASIDE) {
      const side = sideOf(foe, run.hero.x)
      const { left, right } = edgesOf(run)
      const x = clamp(run.hero.x + side * ASIDE[which], left, right)
      const from = { x: foe.x + side * 40, y: foe.y - 190 }
      throwAlarm(run, from, { x, y: foe.y })
    }
    return foe.moodSteps >= 16
  },
  restSteps: 26,
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  snuff,
  crook,
  sheep,
  clocks,
}

/** How far the crook has gone along the floor, if it does. */
export const crookAt = ({ x, facing, attack, mood, moodSteps }: Foe) => {
  if (attack !== "crook" || mood !== "strike") return null
  const part = Math.min(1, moodSteps / CROOK_STEPS)
  return x + facing * (CROOK.from + (CROOK.to - CROOK.from) * part)
}

/** So far ahead of his feet his head is, as he bows or leans back. */
const BOWS: Readonly<Record<string, number>> = {
  "windup snuff": -50,
  "strike snuff": 80,
  "rest snuff": 110,
  "windup crook": -80,
  "strike crook": 10,
  "rest crook": 100,
  "rest deaf": -80,
  "rest crack": -45,
  "rest doze": 120,
}
const HEAD = { half: 142, high: 186, up: 290, drops: 190, leans: 110 }

/** His head, with an ear on either side of it. */
const headOf = (foe: Foe): Box => {
  const { lean } = vigilOf(foe)
  const bow = (BOWS[`${foe.mood} ${foe.attack}`] ?? 0) + lean * HEAD.leans
  const x = foe.x + foe.facing * bow
  const bottom = foe.y - HEAD.up + lean * HEAD.drops
  return {
    left: x - HEAD.half,
    right: x + HEAD.half,
    top: bottom - HEAD.high,
    bottom,
  }
}

/** What he has beside his body: his head, an ear, the snuffer as it falls, or the crook. */
export const partsOf = (foe: Foe): readonly Part[] => {
  const ear = earBox(foe)
  const parts: Part[] = [{ box: headOf(foe), hurts: false }]
  if (ear) parts.push({ box: ear, hurts: false })
  const { cone } = vigilOf(foe)
  if (foe.attack === "snuff" && foe.mood === "strike" && cone) {
    const { x, y } = cone
    const box = {
      left: x - CONE.half,
      right: x + CONE.half,
      top: y - CONE.high,
      bottom: y,
    }
    parts.push({ box, hurts: true, isHard: true })
  }
  const at = crookAt(foe)
  if (at !== null) {
    const box = {
      left: at - CROOK.half,
      right: at + CROOK.half,
      top: foe.y - CROOK.high,
      bottom: foe.y,
    }
    parts.push({ box, hurts: true, isHard: true })
  }
  return parts
}
