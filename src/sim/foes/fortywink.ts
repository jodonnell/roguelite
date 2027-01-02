import type { Direction } from "@/src/sim/body"
import { boxOf, isLedgeAhead } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const HEALTH = 14
/** Once both are open, it is awake. */
export const EYES = 2
const HEARS = 7 * CELL
const NOISES: readonly GameEvent["type"][] = ["swing", "slam", "thud"]
/** In a quiet that lasts so long, one eye falls shut again. */
const DROWSY_STEPS = 200
/** From which step of its wind-up on it does what. */
export const WINDUP = {
  /** It yawns, and blows itself up with that. */
  yawns: 9,
  /** It shuts its mouth on all that air, and goes where it looks now. */
  holds: 40,
  /** Its nightcap whips forward. That is the last sign. */
  nods: 64,
  ends: 76,
} as const
const TUMBLE_SPEED = 8
/** It goes head over heels, and up by so much each time. */
export const BOUNCE = 11
/** For so many steps it is squashed on the floor before the next one. */
export const SQUASHED = 4
/** Half a turn each: so it ends on its feet. */
const HOPS = 4
export const REST_STEPS = 96
const WIDTH = 96
const HEIGHT = 84
/** How far it reaches to each side and up, as it lies, swells, flies or is flat. */
const REACHES = {
  idle: [58, 110],
  awake: [62, 150],
  windup: [110, 198],
  strike: [70, 138],
  rest: [84, 100],
} as const
/** So far apart two of them have room to swell, and so fast one makes it. */
const ROOMY = 170
const SHUFFLE = 3
const OFF = { hops: 0, squashed: 0 } as const
/** A blow in its sleep counts so many times. */
const RUDELY = 3

/** How many of its eyes are open. It is told by its attack, so that it can be drawn. */
export const openEyes = ({ attack }: Foe): number => Number(attack) || 0

const isAsleep = (foe: Foe) => foe.mood === "idle" && openEyes(foe) < EYES

const setEyes = (foe: Foe, count: number) => {
  foe.attack = count > 0 ? String(count) : ""
  setMood(foe, "idle")
}

const wake = (foe: Foe, run: Run, eyes: number) => {
  setEyes(foe, eyes)
  turnToHero(foe, run)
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
    wake(foe, run, EYES)
  } else if (hearsNoise(foe, run)) {
    wake(foe, run, openEyes(foe) + 1)
    const y = foe.y - foe.height
    run.events.push({ type: "peep", x: foe.x, y, value: openEyes(foe) })
  } else if (foe.moodSteps > DROWSY_STEPS && openEyes(foe) > 0) {
    setEyes(foe, openEyes(foe) - 1)
  }
}

/**
 * Two that swell side by side would hide each other: the one farther from the hero
 * shuffles back meanwhile.
 */
const makeRoom = (foe: Foe, { rooms, at }: Run) => {
  const { grid, foes } = rooms[at]
  const back = foe.facing > 0 ? -1 : 1
  const isCrowded = foes.some(({ id, kind, mood, x, y }) => {
    const before = (x - foe.x) * foe.facing
    const isBefore = before > 0 || (before === 0 && id < foe.id)
    const isWide = kind === foe.kind && mood === "windup" && id !== foe.id
    return isWide && y === foe.y && isBefore && before < ROOMY
  })
  if (isCrowded && !isLedgeAhead(foe, grid, back)) foe.vx = back * SHUFFLE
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
  const { hops, squashed } = foe.tumble ?? OFF
  if (squashed > 0) {
    foe.vx = 0
    foe.tumble = { hops, squashed: squashed - 1 }
    if (squashed > 1) return
    if (hops === HOPS) {
      setMood(foe, "rest")
      return
    }
  } else if (foe.isGrounded && foe.moodSteps > 1) {
    foe.vx = 0
    foe.tumble = { hops: hops + 1, squashed: SQUASHED }
    return
  }
  if (foe.isGrounded) foe.vy = -BOUNCE
  foe.vx = foe.facing * TUMBLE_SPEED
}

/** It is still as large as it was for so many steps as it lets go. */
const LETS_GO = 10

/** All that is seen of it can be hit: its ears, its cap, and all the air in it. */
const reaches = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps, x, y } = foe
  const isAwake = mood === "idle" && openEyes(foe) > 0
  const isFull = mood === "strike" && moodSteps < LETS_GO
  const [half, tall] = REACHES[isAwake ? "awake" : isFull ? "windup" : mood]
  const box = { left: x - half, right: x + half, top: y - tall, bottom: y }
  return [{ box, hurts: false }]
}

/**
 * A pillow, fast asleep in a heap with others. A noise near them opens one eye of each,
 * and a second one the other. Then they yawn, hold their breath, and come, head over
 * heels, the way that they looked last. They land flat, and fall asleep again. Sweep them off before they wake: one blow in its sleep is enough for any.
 */
export const fortywink: FoeKind = {
  name: "Fortywink",
  mark: "f",
  width: WIDTH,
  height: HEIGHT,
  health: HEALTH,
  weight: 0.7,
  touch: 8,
  gold: 4,
  swarm: 3,
  comesLast: true,
  goesWith: ["lonesole", "hatboa", "battledore", "leaflet", "biter"],
  parts: reaches,
  softness: (foe) => (isAsleep(foe) ? RUDELY : 1),
  act(foe, run) {
    switch (foe.mood) {
      case "idle":
        sleep(foe, run)
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps < WINDUP.holds) {
          turnToHero(foe, run)
          makeRoom(foe, run)
        }
        if (foe.moodSteps < WINDUP.ends) break
        foe.tumble = OFF
        setMood(foe, "strike")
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
