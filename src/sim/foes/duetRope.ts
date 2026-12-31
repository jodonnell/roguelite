import type { Run } from "@/src/sim/state"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import {
  goTo,
  inRoom,
  isRoused,
  joins,
  otherOf,
  quarrel,
  settle,
  thud,
  type Turn,
} from "./duet"
import { type Foe, setMood } from "./foe"

/*
 * An idea of Huffkin and Dame Treble's, for a family that has beaten them before: each
 * goes to a wall, and they turn a skipping rope as long as the hall, with the hero in
 * it. Nobody gets out of it, but everybody can skip. Whoever does until they are done
 * has it wind around the two, and pull them together right there.
 */

const TO_WALL_SPEED = 15
const FROM_WALL = { huffkin: CELL + 78, treble: CELL + 66 }
const THERE_WITHIN = 4

/** One turn of the rope. A jump takes less than that, whoever jumps. */
export const TURN_STEPS = 64
const ROUSED_TURN_STEPS = 58
const TURNS = 3
/** The rope lies on the floor from so long before a turn is full until so long after. */
const SLAPS = { before: 4, after: 3 }
/** Whose feet are at least so high skips over it. */
export const ROPE_THICK = 30
/** So high its middle gets. */
const ROPE_HIGH = 620
const ROPE_DAMAGE = 18

const TANGLE_SPEED = 38
const TANGLED_APART = 132
/** They get there in any case, whatever is in their way. */
const TANGLE_STEPS = 60

const turnSteps = (foe: Foe, run: Run) =>
  isRoused(foe, run) ? ROUSED_TURN_STEPS : TURN_STEPS

/**
 * Where the rope is: how high its middle is over the floor, and whether it comes down
 * before all that stand there, or goes up behind them. It hurts while it is on the floor.
 */
export const ropeAt = (steps: number, turn: number) => {
  const part = steps / turn
  const toFloor = Math.abs(part - Math.round(part)) * turn
  const isEarly = Math.round(part) > part
  const least = (isEarly ? SLAPS.before : SLAPS.after) / turn
  const up = (at: number) => (1 - Math.cos(at * 2 * Math.PI)) / 2
  const lifted = (up(toFloor / turn) - up(least)) / (1 - up(least))
  return {
    height: Math.max(0, lifted) * ROPE_HIGH,
    isBefore: part - Math.floor(part) > 0.5,
    /** From 0 to 1: how soon it is on the floor. */
    comes: isEarly ? 1 - toFloor / (turn / 2) : 0,
    isDown: Math.round(part) > 0 && lifted <= 0,
  }
}
/** The same for the two as they are now. `aimY` of his is how long a turn takes. */
export const ropeOf = ({ mood, moodSteps, aimY }: Foe, alpha = 0) =>
  ropeAt(mood === "strike" ? moodSteps + alpha : 0, aimY || TURN_STEPS)

/** Where one of them stands to turn it: whoever is on the left keeps to the left. */
const placeOf = (foe: Foe, other: Foe) => {
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  const far = foe.kind === "treble" ? FROM_WALL.treble : FROM_WALL.huffkin
  return isLeft ? far : SCREEN_COLUMNS * CELL - far
}

const toWall = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other || !joins(other, "rope")) {
    foe.attack = "ready"
    return false
  }
  settle(foe)
  const place = placeOf(foe, other)
  foe.facing = place < (SCREEN_COLUMNS * CELL) / 2 ? 1 : -1
  goTo(foe, place, TO_WALL_SPEED)
  const isThere = Math.abs(place - foe.x) < THERE_WITHIN
  if (isThere) foe.vx = 0
  const isOtherThere =
    Math.abs(placeOf(other, foe) - other.x) < THERE_WITHIN ||
    other.mood === "windup"
  return isThere && isOtherThere && foe.isGrounded && other.isGrounded
}

/** Its hero has skipped to the end: the rope winds around both, and pulls. */
const tangle = (run: Run, both: readonly Foe[]) => {
  const [him] = both
  const at = inRoom(run.hero.x)
  for (const foe of both) {
    setMood(foe, "strike")
    foe.attack = "tangle"
    foe.aimY = at
  }
  run.events.push({
    type: "antic",
    foe: "huffkin",
    what: "tangled",
    x: him.x,
    y: him.y - him.height / 2,
  })
}

const strikeRope = (foe: Foe, run: Run): boolean => {
  settle(foe)
  foe.vx = 0
  const { hero } = run
  const other = otherOf(foe, run)
  if (!other || other.attack !== "rope" || other.mood === "rest") return true
  // She only holds on to her end.
  if (foe.kind === "treble") return false
  if (foe.moodSteps === 1) foe.aimY = turnSteps(foe, run)
  const turn = foe.aimY
  if (foe.moodSteps % turn === 0) {
    run.events.push({
      type: "antic",
      foe: "huffkin",
      what: "slaps",
      x: hero.x,
      y: foe.y,
    })
  }
  if (ropeOf(foe).isDown && hero.y > foe.y - ROPE_THICK) {
    const { health } = hero
    const by = { foe }
    // It comes from before the hero, and trips it up.
    const from = hero.x + hero.facing * CELL
    const isMet = hurtHero(run, ROPE_DAMAGE, from, by)
    if (isMet && hero.health < health) {
      foe.aimY = 0
      setMood(other, "rest")
      return true
    }
    if (isMet) tangle(run, [foe, other])
  }
  if (foe.moodSteps > TURNS * turn + SLAPS.after) tangle(run, [foe, other])
  return false
}

const strikeTangle = (foe: Foe, run: Run): boolean => {
  settle(foe)
  const other = otherOf(foe, run)
  if (!other || other.attack !== "tangle") {
    foe.aimY = 0
    return true
  }
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  goTo(foe, foe.aimY + ((isLeft ? -1 : 1) * TANGLED_APART) / 2, TANGLE_SPEED)
  const isTogether = Math.abs(other.x - foe.x) < TANGLED_APART + THERE_WITHIN
  if (!isTogether && foe.moodSteps < TANGLE_STEPS) return false
  thud(foe, run, (foe.x + other.x) / 2)
  foe.aimY = 0
  other.aimY = 0
  quarrel(run, [foe, other])
  return false
}

/** What each of them does of it. */
export const ROPE_TURNS: Readonly<Record<string, Turn>> = {
  /** Skip, each time that it comes down. Or jump on him, while he can't let go. */
  rope: {
    windupSteps: 54,
    restSteps: 30,
    approach: toWall,
    strike: strikeRope,
  },
  /** It hurts nobody: they are only pulled. */
  tangle: { windupSteps: 0, restSteps: 0, strike: strikeTangle },
}
