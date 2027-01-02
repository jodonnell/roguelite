import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  flyBy,
  setMood,
  stopShort,
  turnToHero,
  wayToHero,
} from "./foe"

const WIDTH = 130
const HOVER_SPEED = 4.4
const HOVER_ACCELERATION = 0.14
/** Where it likes to be: high over the hero, and this far beside it. */
const HOVER_ASIDE = 150
const HOVER_ABOVE = 250
const NOTICES = 800
const LUNGES_FROM = 500
const IDLE_STEPS = 40
const WINDUP_STEPS = 54
/** From here on in the wind-up it aims no more: there is time to step aside. */
const AIMED_STEPS = 34
const LUNGE_SPEED = 17
const LUNGE_STEPS = 44
const REST_STEPS = 36

/** In a wall or a floor its teeth hold it for so long, and a blow then counts so many times. */
const STUCK_STEPS = 84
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

/** Whether it has come down on stone: what flies is stopped by that alone. */
const hasLanded = ({ vy, aimY }: Foe) => vy === 0 && aimY > 0

/** As it dives it stands on its head: it can be hit wherever it is seen. */
const TALL = 150
const upright = ({ mood, aimX, aimY, x, y }: Foe): Part[] => {
  if (mood === "idle" || Math.abs(aimY) < Math.abs(aimX) * 0.25) return []
  const half = WIDTH / 2 + 12
  return [
    {
      box: { left: x - half, right: x + half, top: y - TALL, bottom: y },
      hurts: false,
    },
  ]
}

/**
 * A heavy book that hangs in the air over one's head, and dives with open jaws. Step
 * aside, and its teeth hold it in the floor. With ink from a pot in its jaws it strews
 * drops as it lunges: don't stand under its way.
 */
export const biter: FoeKind = {
  name: "Biter",
  mark: "b",
  width: WIDTH,
  height: 96,
  health: 26,
  weight: 1.2,
  touch: 18,
  flies: true,
  parts: upright,
  gold: 7,
  // One at the feet and one overhead.
  goesWith: ["leaflet", "lumbago", "candleback", "sloshpot"],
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
      case "strike": {
        // Before it goes on: a stone has taken its speed.
        const isStopped = foe.hitWall || hasLanded(foe)
        foe.vx = foe.aimX * LUNGE_SPEED
        foe.vy = foe.aimY * LUNGE_SPEED
        if (foe.moodSteps === 1) foe.turns += 1
        if (foe.isInked && foe.moodSteps % DROP_EVERY === 0) {
          launch(run, { ...DROP, x: foe.x, y: foe.y, vx: 0, vy: 0 })
        }
        if (isStopped && foe.moodSteps > 1) {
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
      }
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
