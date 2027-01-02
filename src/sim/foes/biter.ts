import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  stopShort,
  turnToHero,
  wayToHero,
} from "./foe"

const HOVER_SPEED = 3.6
const HOVER_ACCELERATION = 0.14
/** Where it likes to be: this far beside the hero, and above. */
const HOVER_ASIDE = 270
const HOVER_ABOVE = 150
const NOTICES = 800
const LUNGES_FROM = 440
const IDLE_STEPS = 45
const WINDUP_STEPS = 44
/** From here on in the wind-up it aims no more: there is time to step aside. */
const AIMED_STEPS = 32
const LUNGE_SPEED = 17
const LUNGE_STEPS = 28
const REST_STEPS = 44

/** In a wall its teeth hold it for so long, and a blow then counts so many times. */
const STUCK_STEPS = 96
const STUCK_SOFTNESS = 1.6

/** It flies to an inkpot that is so near, before every other lunge. */
const DIPS_WITHIN = 10 * CELL
const DIP_SPEED = 6
const DIP_STEPS = 150
/** It is there when it is so near to its mouth. */
const AT_POT = 30
/** Then it takes a moment before it lunges. */
const DIPPED_STEPS = 20
const DROP_EVERY = 7
const DROP = { look: "blot", size: 26, damage: 9, gravity: 0.24 } as const

const flyTo = (foe: Foe, x: number, y: number) =>
  flyBy(foe, x, y, HOVER_SPEED, HOVER_ACCELERATION)

/** The pot that it is about to dip its jaws into. */
const potFor = (foe: Foe, run: Run): Foe | null => {
  const isThirsty = !foe.isInked && !foe.reign && foe.turns % 2 === 0
  if (!isThirsty || foe.moodSteps > DIP_STEPS) return null
  const pot = run.rooms[run.at].foes.find(
    ({ kind, x, y, bond }) =>
      kind === "sloshpot" &&
      !bond &&
      Math.hypot(x - foe.x, y - foe.y) < DIPS_WITHIN,
  )
  return pot ?? null
}

/** Flies to its mouth, and drinks. */
const dip = (foe: Foe, run: Run, pot: Foe) => {
  const [x, y] = [pot.x - foe.x, pot.y - pot.height - foe.y]
  if (pot.x !== foe.x) foe.facing = pot.x < foe.x ? -1 : 1
  flyBy(foe, x * 4, y * 4, DIP_SPEED, HOVER_ACCELERATION)
  if (Math.hypot(x, y) > AT_POT) return
  foe.isInked = true
  foe.moodSteps = IDLE_STEPS - DIPPED_STEPS
  run.events.push({
    type: "antic",
    foe: "biter",
    what: "dips",
    x: foe.x,
    y: foe.y,
  })
}

/**
 * A book that flaps about, then snaps at whoever comes near. In a wall its teeth
 * hold it. With ink from a pot in its jaws it strews drops as it lunges: don't stand
 * under its way.
 */
export const biter: FoeKind = {
  name: "Biter",
  mark: "b",
  width: 72,
  height: 52,
  health: 18,
  weight: 0.7,
  touch: 18,
  flies: true,
  gold: 7,
  // One at the feet and one overhead.
  goesWith: ["candleback", "sloshpot", "biter"],
  bestWith: ["sloshpot"],
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "stuck" ? STUCK_SOFTNESS : 1,
  onHit(foe) {
    foe.isInked = false
  },
  act(foe, run) {
    const way = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        const pot = potFor(foe, run)
        if (pot) {
          dip(foe, run, pot)
          break
        }
        const bob = sinOf(foe.moodSteps / 14) * 40
        if (way.distance > NOTICES) {
          flyTo(foe, 0, bob)
          break
        }
        turnToHero(foe, run)
        const aside = way.x > 0 ? -HOVER_ASIDE : HOVER_ASIDE
        flyTo(foe, way.x + aside, way.y - HOVER_ABOVE + bob)
        if (foe.moodSteps > IDLE_STEPS && way.distance < LUNGES_FROM) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        if (foe.moodSteps <= AIMED_STEPS) {
          turnToHero(foe, run)
          foe.aimX = way.x / way.distance
          foe.aimY = way.y / way.distance
        }
        foe.vx = -foe.aimX * 1.6
        foe.vy = -foe.aimY * 1.6
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = foe.aimX * LUNGE_SPEED
        foe.vy = foe.aimY * LUNGE_SPEED
        if (foe.moodSteps === 1) foe.turns += 1
        if (foe.isInked && foe.moodSteps % DROP_EVERY === 0) {
          launch(run, { ...DROP, x: foe.x, y: foe.y, vx: 0, vy: 0 })
        }
        if (foe.hitWall && foe.moodSteps > 1) {
          foe.attack = "stuck"
          run.events.push({
            type: "bonk",
            x: foe.x + (foe.facing * foe.width) / 2,
            y: foe.y - foe.height / 2,
          })
        } else if (foe.moodSteps < LUNGE_STEPS) break
        foe.isInked = false
        setMood(foe, "rest")
        break
      case "rest":
        if (foe.attack === "stuck") {
          foe.vx = 0
          foe.vy = 0
          if (foe.moodSteps < STUCK_STEPS) break
          foe.attack = ""
          foe.vx = -foe.facing * HOVER_SPEED
          setMood(foe, "idle")
          break
        }
        stopShort(foe)
        foe.vy -= 0.36
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
