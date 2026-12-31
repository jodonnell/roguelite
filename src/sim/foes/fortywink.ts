import type { Direction } from "@/src/sim/body"
import { boxOf } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const HEALTH = 60
/** Once so many are open, it is awake. */
export const EYES = 5
const HEARS = 7 * CELL
const NOISES: readonly GameEvent["type"][] = ["swing", "slam", "thud"]
/** In a quiet that lasts so long, one eye falls shut again. */
const DROWSY_STEPS = 200
const WINDUP_STEPS = 50
const ROLL_SPEED = 11
const LEAST_SPEED = 7
const MOST_SPEED = 17
/** What a slope of 1 in 1 changes its speed by in each step. */
const DOWNHILL = 0.6
/** On even ground it comes back to the speed that it likes. */
const STEADYING = 0.03
const MOST_WALLS = 2
const ROLL_STEPS = 260
const REST_STEPS = 90
const TRAMPLES = 20
/** A blow in its sleep counts so many times. But one that wakes it never fells it. */
const RUDELY = 3

/** How many of its eyes are open. It is told by its attack, so that it can be drawn. */
export const openEyes = ({ attack }: Foe): number => Number(attack) || 0

const setEyes = (foe: Foe, count: number) => {
  foe.attack = count > 0 ? String(count) : ""
  setMood(foe, "idle")
}

/** With help from the settings foes miss some steps: then it sleeps more soundly. */
const hearsNoise = (foe: Foe, run: Run) =>
  run.events.some(({ type }) => NOISES.includes(type)) &&
  wayToHero(foe, run).distance < HEARS

/** What it had left when it fell asleep. Less than that, and somebody has hit it. */
const healthAsleep = ({ aimY }: Foe) => aimY || HEALTH

const sleep = (foe: Foe, run: Run) => {
  foe.vx = 0
  // It may have to wait for its turn: then it stays wide awake.
  if (openEyes(foe) >= EYES) {
    if (foe.isGrounded) setMood(foe, "windup")
    return
  }
  const lost = healthAsleep(foe) - foe.health
  if (lost > 0) {
    foe.health = Math.max(1, foe.health - (RUDELY - 1) * lost)
    setEyes(foe, EYES)
  } else if (hearsNoise(foe, run)) {
    setEyes(foe, openEyes(foe) + 1)
    const y = foe.y - foe.height
    run.events.push({ type: "peep", x: foe.x, y, value: openEyes(foe) })
  } else if (foe.moodSteps > DROWSY_STEPS && openEyes(foe) > 0) {
    setEyes(foe, openEyes(foe) - 1)
  }
}

const roll = (foe: Foe, run: Run) => {
  if (foe.moodSteps === 1) {
    foe.aimX = foe.facing * ROLL_SPEED
    foe.turns = 0
  } else if (foe.hitWall) {
    foe.turns += 1
    foe.aimX = -foe.aimX
    const back: Direction = foe.aimX < 0 ? -1 : 1
    const { left, right, top } = boxOf(foe)
    const x = back > 0 ? left : right
    run.events.push({ type: "bonk", x, y: top + foe.height / 2 })
    foe.facing = back
  }
  if (foe.turns > MOST_WALLS || foe.moodSteps >= ROLL_STEPS) {
    foe.vx = 0
    setMood(foe, "rest")
    return
  }
  const speed = Math.abs(foe.aimX)
  const downhill = -foe.tilt * foe.facing * DOWNHILL
  const next = speed + downhill + (ROLL_SPEED - speed) * STEADYING
  foe.aimX = foe.facing * Math.max(LEAST_SPEED, Math.min(MOST_SPEED, next))
  foe.vx = foe.aimX
}

/**
 * An old potato, fast asleep. Each swing near it opens one of its eyes. When all are
 * open it rolls through the room, over friend and foe, and falls asleep again. Fight
 * somewhere else, or make the one blow count that it doesn't see coming.
 */
export const fortywink: FoeKind = {
  name: "Fortywink",
  mark: "f",
  width: 94,
  height: 84,
  health: HEALTH,
  weight: 1.8,
  touch: 20,
  gold: 15,
  // They keep the hero swinging.
  goesWith: ["leaflet", "biter"],
  isHarmless: ({ mood }) => mood !== "strike",
  tramples: (foe) =>
    foe.mood === "strike" ? { box: boxOf(foe), damage: TRAMPLES } : null,
  act(foe, run) {
    switch (foe.mood) {
      case "idle":
        sleep(foe, run)
        break
      case "windup":
        foe.vx = 0
        turnToHero(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        roll(foe, run)
        break
      case "rest":
        foe.vx = 0
        if (foe.moodSteps < REST_STEPS) break
        foe.aimY = foe.health
        setEyes(foe, 0)
        break
    }
  },
}
