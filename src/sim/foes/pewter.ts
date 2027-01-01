import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const LENGTH = 132
const HEIGHT = 62
/** How far it gets by going over once: it stands on its end in between. */
export const TUMBLE = LENGTH + HEIGHT
const NOTICES = 11 * CELL
const NOTICES_ABOVE = 5 * CELL
const IDLE_STEPS = 40
const WINDUP_STEPS = 42
const STRIKE_STEPS = 15
const REST_STEPS = 88
/** So long before the end of its rest it throws itself back onto its feet. */
const RIGHTING_STEPS = 22
/** How far it rears up, before it can't hold itself any more. */
const BRINK = 1.42
/** A blow from a little lower than its top still comes from above. */
const FROM_ABOVE = 8

/** So much air is over it at least, for a hero to come down on it. */
const AIR = 4 * CELL

/** Fast at first, then slower and slower: it totters before it falls. */
const rise = (part: number) => 1 - (1 - part) ** 2.2
const fall = (part: number) => part ** 1.7

type Lean = Readonly<{
  /** How far it has gone over: from 0 on its feet to half a turn on its back. */
  turn: number
  /** Where the middle of its feet is, beside its place, the way that it faces. */
  aside: number
  /** What it takes up in the room. */
  box: Box
}>

const turnOf = ({ mood, moodSteps }: Foe): number => {
  switch (mood) {
    case "idle":
      return 0
    case "windup":
      return BRINK * rise(Math.min(1, moodSteps / WINDUP_STEPS))
    case "strike": {
      const part = Math.min(1, moodSteps / STRIKE_STEPS)
      return BRINK + (Math.PI - BRINK) * fall(part)
    }
    case "rest": {
      const left = Math.max(0, REST_STEPS - moodSteps)
      return Math.PI * Math.min(1, left / RIGHTING_STEPS)
    }
  }
}

/** How it is held while it is turned so far over the edge that it stands on. */
export const leanOf = (foe: Foe, turn = turnOf(foe)): Lean => {
  const { mood, facing, x, y, aimX } = foe
  const [cos, sin] = [cosOf(turn), sinOf(turn)]
  let aside = (-HEIGHT / 2) * sin
  if (mood === "windup" || mood === "strike") {
    const gone = (x - aimX) * facing
    // First it goes over its front feet, then over the front of its seat.
    aside =
      turn < Math.PI / 2
        ? (LENGTH / 2) * (1 - cos) - gone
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

/** Whether there is floor and air for it to come down on. */
const hasRoom = (foe: Foe, grid: Grid): boolean => {
  const { x, facing } = foe
  for (let far = 0; far <= TUMBLE + LENGTH / 2; far += CELL / 2) {
    const at = x + facing * far
    const floor = walkTo(grid, foe, at)
    if (floor === null || isStoneAt(grid, at, floor - HEIGHT / 2)) return false
  }
  const to = x + facing * TUMBLE
  return fits(grid, to, walkTo(grid, foe, to) ?? foe.y)
}

/**
 * A pew made of pewter, which nothing gets through but its cushion. It goes about by
 * throwing itself end over end, onto heroes if it can. Come down on it from above, or
 * hit its underside as it rears up, or wait until it lies on its back.
 */
export const pewter: FoeKind = {
  name: "Pewter",
  mark: "p",
  width: LENGTH,
  height: HEIGHT,
  health: 36,
  // So heavy that no blow gets it back onto its feet, nor stops it.
  weight: 5,
  touch: 16,
  gold: 13,
  // One that makes heroes jump, and one that comes from above. Burning wax would
  // leave no place to stand behind it.
  goesWith: ["candleback", "leaflet"],
  fits,
  isHarmless: ({ mood }) => mood === "windup" || mood === "rest",
  guards(foe, { hero }, direction) {
    if (foe.mood === "rest") return false
    if (hero.y <= leanOf(foe).box.top + FROM_ABOVE) return false
    return foe.mood !== "windup" || direction !== foe.facing
  },
  parts(foe) {
    if (foe.mood === "idle") return []
    return [{ box: leanOf(foe).box, hurts: foe.mood === "strike" }]
  },
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        const { x, y } = wayToHero(foe, run)
        if (Math.abs(x) > NOTICES || Math.abs(y) > NOTICES_ABOVE) break
        // Whoever is right over it doesn't make it turn to and fro.
        if (Math.abs(x) > LENGTH / 2) turnToHero(foe, run)
        const { grid } = run.rooms[run.at]
        if (foe.moodSteps <= IDLE_STEPS || !foe.isGrounded) break
        if (!hasRoom(foe, grid)) break
        foe.aimX = foe.x
        setMood(foe, "windup")
        break
      }
      case "windup":
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = (foe.facing * TUMBLE) / STRIKE_STEPS
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
