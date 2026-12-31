import { type Foe, setMood } from "@/src/sim/foes/foe"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Champion, TRICK } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/** So high it is lifted over the floor: a jump and a sword still get there. */
const HOVER = 3.3 * CELL
/** No leg takes longer strides than this. */
const STRIDE = 7 * CELL
const LIFT_STEPS = 26
/** It gives up getting there after so long, and comes down where it is. */
const LONGEST_LIFT = 90
const LIFT_SPEED = 13
/** Every other time it treads where the hero is about to be. */
const LEAD_STEPS = 22
const WINDUP_STEPS = 34
const FALL_SPEED = 26
/** So long both stand before the next stride. */
const STANDS_STEPS = 12
/** With so many strides it is time for a leap. */
const LEAP_EVERY = 5
/** So far aside of the hero each of them lands then. */
const APART = 2.6 * CELL
/** One alone is quicker, but out of breath after a few hops. */
const ALONE = { lift: 18, windup: 26, hops: 3, rest: 80 } as const
/** It has to be so far up for that. */
const TRIPS_FROM = 1.6 * CELL
const TRIPS_AFTER = 2
const TANGLED_STEPS = 140

const otherOf = (foe: Foe, run: Run): Foe | undefined =>
  run.rooms[run.at].foes.find(
    (one) => one !== foe && one.reign && one.kind === foe.kind,
  )

const isAloft = ({ mood, attack }: Foe) =>
  mood === "windup" || mood === "strike" || attack === "lifted"
const stands = (foe: Foe) => foe.mood === "idle" && foe.attack === ""

/** The floor under a place. A ledge that it hangs in the middle of is no floor for it. */
const floorAt = (run: Run, x: number, from: number) => {
  const { grid } = run.rooms[run.at]
  const floor = floorUnder(grid, x, from)
  const isOver = floor !== null && floor < from
  return isOver ? floorUnder(grid, x, floor + CELL) : floor
}

/** The nearest walls on both sides of a place, as far as a boot has to be from them. */
const wallsAround = (grid: Grid, x: number, y: number, half: number) => {
  const find = (way: 1 | -1) => {
    let at = x
    while (Math.abs(at - x) < STRIDE * 2 && !isStoneAt(grid, at, y))
      at += way * 10
    return at - way * (half + 10)
  }
  return [find(-1), find(1)] as const
}

const lift = (foe: Foe, run: Run, x: number, isLeap = false) => {
  const { grid } = run.rooms[run.at]
  const { hero } = run
  const [least, most] = wallsAround(
    grid,
    hero.x,
    hero.y - CELL / 2,
    foe.width / 2,
  )
  foe.attack = "lifted"
  setMood(foe, "idle")
  foe.aimX = Math.max(least, Math.min(most, x))
  foe.aimY = floorAt(run, foe.aimX, hero.y - 8) ?? foe.y
  foe.solo = isLeap ? "leap" : ""
  if (foe.reign) {
    foe.reign.attacks += 1
    foe.reign.beat = 0
  }
}

/** Decides who goes next, and where to. */
const beginStride = (foe: Foe, run: Run) => {
  const { hero } = run
  const strides = foe.reign?.attacks ?? 0
  const other = otherOf(foe, run)
  const ahead = strides % 2 === 1 ? hero.vx * LEAD_STEPS : 0
  if (!other) {
    lift(foe, run, hero.x + ahead)
    return
  }
  if (!stands(other) || other.moodSteps < STANDS_STEPS) return
  const others = other.reign?.attacks ?? 0
  const isLeft = foe.id < other.id
  if (isLeft && (strides + others) % LEAP_EVERY === LEAP_EVERY - 1) {
    const way = foe.x < other.x ? 1 : -1
    lift(foe, run, hero.x - way * APART, true)
    lift(other, run, hero.x + way * APART, true)
    return
  }
  // They take turns.
  if (strides > others || (strides === others && !isLeft)) return
  const far = hero.x + ahead - other.x
  lift(foe, run, other.x + Math.max(-STRIDE, Math.min(STRIDE, far)))
}

/** Whether it is right over where it wants to come down. */
const isOver = ({ x, aimX, vy }: Foe) =>
  Math.abs(aimX - x) < 10 && Math.abs(vy) < 2

const carry = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const top = ceilingAbove(grid, foe.x, foe.y - foe.height) + foe.height + 8
  const down = Math.max(top, foe.aimY - HOVER) - foe.y
  const right = foe.aimX - foe.x
  // Up first, then across.
  foe.vy = Math.max(-LIFT_SPEED, Math.min(LIFT_SPEED, down / 5))
  const speed = foe.moodSteps < 6 ? LIFT_SPEED / 3 : LIFT_SPEED
  foe.vx = Math.max(-speed, Math.min(speed, right / 5))
  if (Math.abs(foe.vx) > 1) foe.facing = foe.vx < 0 ? -1 : 1
  const other = otherOf(foe, run)
  const steps = other ? LIFT_STEPS : ALONE.lift
  // For a leap they wait for each other up there.
  const isReady =
    foe.solo === "" || !other || other.mood === "windup" || isOver(other)
  const isThere = isOver(foe) && isReady
  if (foe.moodSteps < steps) return
  if (!isThere && foe.moodSteps < LONGEST_LIFT) return
  foe.aimY = floorAt(run, foe.x, foe.y - 8) ?? foe.y
  foe.attack = TRICK
  setMood(foe, "windup")
}

/** Goes down to its floor by so much. Tells whether it is there. */
const comeDown = (foe: Foe, speed: number): boolean => {
  foe.vx = 0
  const left = foe.aimY - foe.y
  foe.vy = Math.max(0, Math.min(speed, left))
  return left < 2 || (foe.isGrounded && foe.moodSteps > 2)
}

const tangle = (foe: Foe, run: Run) => {
  foe.aimY = floorAt(run, foe.x, foe.y - 8) ?? foe.y
  foe.attack = "dropped"
  setMood(foe, "idle")
}

/**
 * The two boots of a giant that nobody can see, tied together by their laces. It walks
 * after the hero, one foot up and one foot down, and now and then it leaps.
 * Mind the red on the floor, hit the one that stands, or dare to hit the one that is
 * up: twice, and they trip over each other.
 */
export const lonesole: Champion = {
  name: "Left and Right",
  greeting: "Left. Right. Left. Was that somebody?",
  size: 1.45,
  crown: 46,
  health: 5,
  chances: 8,
  gold: 60,
  isTwo: true,
  traits: {
    flies: true,
    isHarmless: ({ mood }) => mood !== "strike",
    softness: softWhenDazed,
    // It is only cut down by what happens in `feels`.
    onHit() {},
    feels(foe, run) {
      const isHigh = foe.y < foe.aimY - TRIPS_FROM
      if (!foe.reign || !isAloft(foe) || !isHigh) return
      foe.reign.beat += 1
      if (foe.reign.beat < TRIPS_AFTER) return
      const { x, y, kind } = foe
      run.events.push({ type: "feat", kind, what: "trips", x, y })
      tangle(foe, run)
      const other = otherOf(foe, run)
      if (other) tangle(other, run)
    },
  },
  trick: {
    windupSteps: WINDUP_STEPS,
    acts(foe, run) {
      switch (foe.mood) {
        case "idle": {
          if (foe.attack === "lifted") {
            carry(foe, run)
            break
          }
          if (foe.attack === "dropped") {
            if (comeDown(foe, FALL_SPEED)) dazeLord(run, foe, TANGLED_STEPS)
            break
          }
          foe.aimY = floorAt(run, foe.x, foe.y - 8) ?? foe.y
          const isDown = comeDown(foe, FALL_SPEED / 2)
          if (isDown && foe.moodSteps >= STANDS_STEPS) beginStride(foe, run)
          break
        }
        case "windup": {
          const isAlone = !otherOf(foe, run)
          foe.vx = 0
          foe.vy = foe.moodSteps < 12 ? -1 : 0
          if (foe.moodSteps >= (isAlone ? ALONE.windup : WINDUP_STEPS)) {
            setMood(foe, "strike")
          }
          break
        }
        case "strike": {
          if (!comeDown(foe, FALL_SPEED)) break
          const { kind, x } = foe
          foe.vy = 0
          foe.y = foe.aimY
          const at = { x, y: foe.y }
          run.events.push({ type: "antic", foe: kind, what: "treads", ...at })
          setMood(foe, "rest")
          break
        }
        case "rest": {
          foe.vx = 0
          foe.vy = 0
          const isAlone = !otherOf(foe, run)
          const isPuffed =
            isAlone && (foe.reign?.attacks ?? 0) % ALONE.hops === 0
          if (foe.moodSteps < (isPuffed ? ALONE.rest : 4)) break
          foe.attack = ""
          setMood(foe, "idle")
          break
        }
      }
    },
  },
}
