import type { Direction } from "@/src/sim/body"
import { boxOf } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const HEALTH = 14
/** Once both are open, it is awake. */
export const EYES = 2
const HEARS = 7 * CELL
const NOISES: readonly GameEvent["type"][] = ["swing", "slam", "thud"]
/** In a quiet that lasts so long, one eye falls shut again. */
const DROWSY_STEPS = 200
const WINDUP_STEPS = 48
const TUMBLE_SPEED = 8.5
/** It goes head over heels, and up by so much each time. */
const BOUNCE = 8
const TUMBLE_STEPS = 74
const REST_STEPS = 80
/** A blow in its sleep counts so many times. */
const RUDELY = 3

/** How many of its eyes are open. It is told by its attack, so that it can be drawn. */
export const openEyes = ({ attack }: Foe): number => Number(attack) || 0

const isAsleep = (foe: Foe) => foe.mood === "idle" && openEyes(foe) < EYES

const setEyes = (foe: Foe, count: number) => {
  foe.attack = count > 0 ? String(count) : ""
  setMood(foe, "idle")
}

/** With help from the settings foes miss some steps: then it sleeps more soundly. */
const hearsNoise = (foe: Foe, run: Run) =>
  run.events.some(({ type }) => NOISES.includes(type)) &&
  wayToHero(foe, run).distance < HEARS

const sleep = (foe: Foe, run: Run) => {
  foe.vx = 0
  // It may have to wait for its turn: then it stays wide awake.
  if (!isAsleep(foe)) {
    if (foe.isGrounded) setMood(foe, "windup")
  } else if (foe.isNicked) {
    foe.isNicked = false
    setEyes(foe, EYES)
  } else if (hearsNoise(foe, run)) {
    setEyes(foe, openEyes(foe) + 1)
    const y = foe.y - foe.height
    run.events.push({ type: "peep", x: foe.x, y, value: openEyes(foe) })
  } else if (foe.moodSteps > DROWSY_STEPS && openEyes(foe) > 0) {
    setEyes(foe, openEyes(foe) - 1)
  }
}

const tumble = (foe: Foe, run: Run) => {
  if (foe.moodSteps > 1 && foe.hitWall) {
    const back: Direction = foe.facing > 0 ? -1 : 1
    const { left, right, top } = boxOf(foe)
    run.events.push({
      type: "bonk",
      x: back > 0 ? left : right,
      y: top + foe.height / 2,
    })
    foe.facing = back
  }
  if (foe.isGrounded) {
    if (foe.moodSteps >= TUMBLE_STEPS) {
      foe.vx = 0
      setMood(foe, "rest")
      return
    }
    foe.vy = -BOUNCE
  }
  foe.vx = foe.facing * TUMBLE_SPEED
}

/**
 * A tiny pillow, fast asleep in a heap with others. A noise near them opens one eye of
 * each, and a second one the other. Then they come, head over heels, and fall asleep
 * again. Sweep them off before they wake: one blow in its sleep is enough for any.
 */
export const fortywink: FoeKind = {
  name: "Fortywink",
  mark: "f",
  width: 54,
  height: 50,
  health: HEALTH,
  weight: 0.7,
  touch: 8,
  gold: 4,
  swarm: 4,
  goesWith: ["lonesole", "hatboa", "battledore", "leaflet", "biter"],
  softness: (foe) => (isAsleep(foe) ? RUDELY : 1),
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
        tumble(foe, run)
        break
      case "rest":
        foe.vx = 0
        foe.isNicked = false
        if (foe.moodSteps >= REST_STEPS) setEyes(foe, 0)
        break
    }
  },
}
