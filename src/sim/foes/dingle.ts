import { sinOf } from "@/src/sim/angles"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import {
  type Foe,
  type FoeKind,
  type Part,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const NOTICES = 15 * CELL
const FLIT_SPEED = 6
const FLIT_ACCELERATION = 0.09
/** So much air is between it and the head of the hero, and at least so much. */
const HANGS_OVER = 1.4 * CELL
const LEAST_OVER = 20
/** The swarm hangs in a row, and each has a place of its own there. */
const APART = 86
const PLACES = [0, -1, 1, -2, 2, -3, 3, -4]
const ROWS = 46
const IS_OVER = 30
const IDLE_STEPS = 70
export const WINDUP_STEPS = 68
/** So long before it drops, always, it folds its wings. */
export const LAST_SIGN = 11
/** It rises while it swings itself over, and hangs still after that. */
const RISES_FOR = 30
const RISE_SPEED = 0.9
const DROP_SPEED = 16
/** If it finds no floor. */
const DROP_STEPS = 70
/** It is stuck on the floor for so long, and pulls itself off it at the end. */
export const LIES_FOR = 130
export const TUGS = 3
export const TUG_STEPS = 22
/** How fast it pops off it. */
const POPS = 7

/** How far it reaches out over its body, and to each side of it. */
const SPREADS = {
  idle: [24, 6],
  windup: [58, 34],
  strike: [40, 0],
  rest: [32, 36],
} as const
/** And for so long as it has just popped off the floor. */
const POPS_FOR = 20

/** What it spreads can be struck, and harms nobody. */
const spreadOf = (foe: Foe): Part[] => {
  const { x, y, width, height, mood, moodSteps, reign } = foe
  if (reign || (mood === "idle" && moodSteps > POPS_FOR)) return []
  const [up, aside] = SPREADS[mood]
  const far = width / 2 + aside
  const box = {
    left: x - far,
    right: x + far,
    top: y - height - up,
    bottom: y,
  }
  return [{ box, hurts: false }]
}

/**
 * Who swings itself over needs room: the others line up on their side of it, one behind the
 * other, and none before another.
 */
const besideOf = (
  foe: Foe,
  swinging: Foe,
  swarm: readonly Foe[],
  grid: Grid,
) => {
  const way = foe.x < swinging.x ? -1 : 1
  const isNearer = ({ x, id }: Foe) =>
    x < swinging.x === foe.x < swinging.x &&
    (x === foe.x ? id < foe.id : (foe.x - x) * way > 0)
  const nearer = swarm.filter(
    (one) => one !== swinging && one.mood === "idle" && isNearer(one),
  )
  const isOpen = (aside: number) =>
    !isStoneAt(grid, swinging.x + aside + Math.sign(aside) * foe.width, foe.y)
  const next = way * APART
  // Right at a wall it goes round to the other side.
  if (!isOpen(next)) return swinging.x - next
  const aside = next * (1 + nearer.length)
  return swinging.x + (isOpen(aside) ? aside : next)
}

/**
 * Little bells that have come off their ropes, and fly about as a swarm. They gather over
 * a hero, and drop one by one, each straight down from where it hangs. Don't stand still:
 * one blow is the end of a bell, and a wide one of several.
 */
export const dingle: FoeKind = {
  name: "Dingle",
  mark: "d",
  width: 62,
  height: 68,
  health: 3,
  weight: 0.5,
  touch: 7,
  flies: true,
  swarm: 4,
  gold: 4,
  oneAtATime: true,
  goesWith: ["buttress", "rodomontade", "dandelord", "omnibus", "candleback"],
  parts: spreadOf,
  act(foe, run) {
    const { hero } = run
    const { grid } = run.rooms[run.at]
    // Each jitters in a time of its own, as a fly does.
    const time = foe.moodSteps + foe.id * 23
    const jitter = { x: sinOf(time / 5) * 34, y: sinOf(time / 3.5) * 20 }
    switch (foe.mood) {
      case "idle": {
        const way = wayToHero(foe, run)
        if (way.distance > NOTICES) {
          const [x, y] = [foe.homeX - foe.x, foe.homeY - foe.y]
          flyBy(foe, x + jitter.x, y + jitter.y, FLIT_SPEED, FLIT_ACCELERATION)
          break
        }
        turnToHero(foe, run)
        const swarm = run.rooms[run.at].foes.filter(
          ({ kind, id }) => kind === foe.kind && id !== foe.id,
        )
        // Who has waited longest is next, and so there is always one right over the hero.
        const before = swarm.filter(
          ({ id, mood, moodSteps }) =>
            mood === "idle" &&
            (moodSteps === foe.moodSteps
              ? id < foe.id
              : moodSteps > foe.moodSteps),
        )
        const place = PLACES[before.length % PLACES.length]
        // Who swings itself over is alone there until it drops.
        const swinging = swarm.find(({ mood }) => mood === "windup")
        const head = hero.y - hero.height
        const x =
          (swinging
            ? besideOf(foe, swinging, swarm, grid)
            : hero.x + place * APART) - foe.x
        const y = head - HANGS_OVER - Math.abs(place) * ROWS - foe.y
        const to = { x: x * 2 + jitter.x, y: y * 2 + jitter.y }
        const isInTheWay =
          !!swinging && Math.abs(foe.x - swinging.x) < 0.8 * APART
        const hurry = isInTheWay ? 2 : 1
        flyBy(foe, to.x * hurry, to.y, FLIT_SPEED, FLIT_ACCELERATION * hurry)
        const isOver = Math.abs(x) < IS_OVER && foe.y < head - LEAST_OVER
        if (isOver && !swinging && foe.moodSteps > IDLE_STEPS)
          setMood(foe, "windup")
        break
      }
      case "windup":
        foe.vx *= 0.7
        foe.vy = foe.moodSteps < RISES_FOR ? -RISE_SPEED : 0
        if (foe.moodSteps < WINDUP_STEPS) break
        foe.aimY = floorUnder(grid, foe.x, hero.y - 1) ?? hero.y
        setMood(foe, "strike")
        break
      case "strike": {
        foe.vx = 0
        const left = foe.aimY - foe.y
        foe.vy = Math.max(0, Math.min(DROP_SPEED, left))
        const isDown = left < 1 || (foe.isGrounded && foe.moodSteps > 1)
        if (!isDown && foe.moodSteps < DROP_STEPS) break
        foe.vy = 0
        run.events.push({ type: "chime", x: foe.x, y: foe.y })
        setMood(foe, "rest")
        break
      }
      case "rest":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps < LIES_FOR) break
        foe.vy = -POPS
        setMood(foe, "idle")
        break
    }
  },
}
