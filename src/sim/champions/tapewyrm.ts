import type { Box } from "@/src/sim/body"
import { type Foe, turnToHero } from "@/src/sim/foes/foe"
import { bitsOf, LONGEST, partsOf, tapePartsOf } from "@/src/sim/foes/tapewyrm"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Champion, HAIL, TRICK } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/** So fast that one jump is enough for all of it. */
const TAPE_SPEED = 64
/** It lies as low as that of any other, so that it can be jumped. */
const TAPE = { from: 22, to: 50 }
/** The tape stays out for so long before it is pulled tight. */
const OUT_STEPS = 3
const HAUL_SPEED = 16
/** It is there when its nose is this near to the end. */
const THERE = 8
/** With less floor than this to both sides together it doesn't begin. */
const LEAST = 9 * CELL
const SNAPPED_STEPS = 125
/** In which steps both its ends go back once more and it lets go, and the same at each tug. */
export const MEASURES = { tells: 42, lets: 54, tugs: 34, hauls: 46 } as const

const middleOf = ({ y, height }: Foe) => y - height / 2

/** How far its floor goes that way, before there is a wall or an edge. */
const floorBeside = (foe: Foe, grid: Grid, way: 1 | -1) => {
  const step = CELL / 4
  let far = 0
  while (far < LONGEST) {
    const x = foe.x + way * (far + step)
    if (isStoneAt(grid, x, middleOf(foe))) break
    if (!isStoneAt(grid, x, foe.y + 2)) break
    far += step
  }
  return far
}

/** Where its tape ends on both sides, once it has begun. */
export const endsOf = ({ aimX, aimY }: Foe) => ({ left: aimX, right: aimY })

/** How far its tape is out to the left and to the right of it. */
export const tapesOf = (foe: Foe) => {
  const { attack, mood, moodSteps, reign, x } = foe
  const beat = reign?.beat ?? 0
  const isOut = mood === "strike" || (mood === "windup" && beat > 0)
  if (attack !== TRICK || !isOut) return { left: 0, right: 0 }
  const most = beat === 0 ? moodSteps * TAPE_SPEED : Infinity
  const { left, right } = endsOf(foe)
  return {
    left: Math.max(0, Math.min(most, x - left)),
    right: Math.max(0, Math.min(most, right - x)),
  }
}

const tapeBox = (foe: Foe): Box => {
  const { left, right } = tapesOf(foe)
  return {
    left: foe.x - left,
    right: foe.x + right,
    top: foe.y - TAPE.to,
    bottom: foe.y - TAPE.from,
  }
}

/** How high the shears on its back go, and its head and its tail as it rears up. */
const highest = ({ mood, attack, reign }: Foe) => {
  const isFirst = attack === TRICK && reign?.beat === 0
  if (isFirst && mood !== "rest") return 392
  if (mood === "windup" || attack === HAIL) return 340
  return 265
}

/** All of that can be hit, and hurts nobody. So does the tape by which it greets. */
const shearsBox = (foe: Foe): Box => {
  const { x, y, facing, attack } = foe
  const ahead = attack === HAIL ? 345 : attack === TRICK ? 200 : 175
  const behind = attack === TRICK ? 225 : 185
  return {
    left: x - (facing < 0 ? ahead : behind),
    right: x + (facing > 0 ? ahead : behind),
    top: y - highest(foe),
    bottom: y,
  }
}

/** All of its tape is out, and stays so for a moment. */
const isAllOut = (foe: Foe) => {
  const { left, right } = endsOf(foe)
  const far = Math.max(foe.x - left, right - foe.x)
  return foe.moodSteps >= Math.ceil(far / TAPE_SPEED) + OUT_STEPS
}

/** Goes along its tape. Tells whether it is at the end of it. */
const haul = (foe: Foe): boolean => {
  const { left, right } = endsOf(foe)
  const far = foe.facing > 0 ? right - foe.x : foe.x - left
  if (far < foe.width / 2 + THERE) return true
  foe.vx = foe.facing * HAUL_SPEED
  return foe.hitWall && foe.moodSteps > 1
}

const snap = (foe: Foe, run: Run) => {
  const { x, kind } = foe
  const y = middleOf(foe)
  run.events.push({ type: "feat", kind, what: "snaps", x, y })
  dazeLord(run, foe, SNAPPED_STEPS)
}

/**
 * It measures the whole room: its tape runs out to both walls, and then it comes along that,
 * to one of them and back to the other. So jump, three times. Or hit the tape, and it snaps.
 */
export const tapewyrm: Champion = {
  name: "Lord Fathom",
  greeting: "Do stand still. I'm measuring.",
  size: 1.15,
  crown: 38,
  health: 6.5,
  chances: 6,
  gold: 60,
  traits: {
    parts(foe) {
      const shears = { box: shearsBox(foe), hurts: false }
      if (foe.attack !== TRICK) return [shears, ...partsOf(foe)]
      const box = tapeBox(foe)
      const higher = [shears, ...bitsOf(foe)]
      if (box.right - box.left < 1) return higher
      const isRunning = foe.mood === "strike" && foe.reign?.beat === 0
      return [...higher, { box, hurts: isRunning }]
    },
    softness: softWhenDazed,
    onHit() {},
    feels(foe, run) {
      const isOut = tapePartsOf(foe).length > 0 && foe.mood !== "rest"
      const { left, right } = tapesOf(foe)
      if (isOut || left + right > 1) snap(foe, run)
    },
  },
  wants(foe, run) {
    const { grid } = run.rooms[run.at]
    const sides = [1, -1].map((way) => floorBeside(foe, grid, way as 1 | -1))
    return sides[0] + sides[1] < LEAST ? false : null
  },
  trick: {
    windupSteps: MEASURES.lets,
    againSteps: MEASURES.hauls,
    restSteps: 100,
    prepare(foe, run, left) {
      foe.vx = 0
      const beat = foe.reign?.beat ?? 0
      if (beat === 0) {
        const { grid } = run.rooms[run.at]
        turnToHero(foe, run)
        foe.aimX = foe.x - floorBeside(foe, grid, -1)
        foe.aimY = foe.x + floorBeside(foe, grid, 1)
      } else if (beat === 2 && left === MEASURES.hauls - 2)
        foe.facing = foe.facing > 0 ? -1 : 1
    },
    strike(foe) {
      const beat = foe.reign?.beat ?? 0
      foe.vx = 0
      if (beat === 0) return isAllOut(foe) ? "again" : "on"
      if (!haul(foe)) return "on"
      foe.vx = 0
      return beat === 1 ? "again" : "done"
    },
  },
}
