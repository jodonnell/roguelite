import { isLedgeAhead } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { hangTome } from "@/src/sim/tome"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { isToldOf } from "./telltale"

const GLIDE_SPEED = 2.1
/** It comes so near to whoever it wants to hush, and no nearer. */
const NEAR = 4 * CELL
const NOTICES = 11 * CELL
/** What is louder than a step is heard from so far. */
export const HEARS = 8.5 * CELL
const IDLE_STEPS = 74
const WINDUP_STEPS = 46
/** For so long nobody may make a noise. */
export const STARE_STEPS = 96
/** After a book it needs a moment to find the next one. */
const BOOK_EVERY = 26
const REST_STEPS = 54
const NODS = "nods"
const NODS_FOR = 120
/** The blow that wakes it counts so many times. */
const NODDING_SOFTNESS = 2.4

const NOISES: readonly GameEvent["type"][] = [
  "swing",
  "jump",
  "airJump",
  "dash",
  "slam",
  "cast",
]

const isNear = (foe: Foe, { x, y }: Readonly<{ x: number; y: number }>) =>
  Math.hypot(x - foe.x, y - foe.y) < HEARS

const HEIGHT = 112
/** Its finger is so high over it, and can be hit there. */
const FINGER = 40
const LOWERS = 9
const fingerOf = ({ mood, moodSteps, x, y }: Foe): Part[] => {
  const isUp = mood === "strike" || (mood === "rest" && moodSteps <= LOWERS)
  if (!isUp) return []
  const top = y - HEIGHT
  const box = { left: x - 14, right: x + 18, top: top - FINGER, bottom: top }
  return [{ box, hurts: false }]
}

/** Who has just been loud: the hero, or a foe that strikes. */
const loudOne = (foe: Foe, run: Run) => {
  const { hero, events, rooms, at } = run
  const isHeard = isNear(foe, hero) || isToldOf(run, hero, HEARS)
  if (isHeard && events.some(({ type }) => NOISES.includes(type))) {
    return hero
  }
  return rooms[at].foes.find(
    (other) =>
      other !== foe &&
      other.mood === "strike" &&
      other.moodSteps <= 1 &&
      !kindOf(other.kind).helps &&
      isNear(foe, other),
  )
}

const glide = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, distance } = wayToHero(foe, run)
  if (distance > NOTICES || !hasClearWay(foe, run)) {
    patrol(foe, grid, GLIDE_SPEED / 2)
    return
  }
  turnToHero(foe, run)
  const goes = Math.abs(x) > NEAR && !isLedgeAhead(foe, grid, foe.facing)
  foe.vx = goes ? foe.facing * GLIDE_SPEED : 0
  if (foe.moodSteps > IDLE_STEPS && distance < HEARS) setMood(foe, "windup")
}

/** All hold their breath. It counts its books by its turns. */
const stare = (foe: Foe, run: Run) => {
  if (foe.moodSteps === 1) {
    foe.turns = 0
    foe.aimX = 0
  }
  turnToHero(foe, run)
  foe.aimX = Math.max(0, foe.aimX - 1)
  const loud = foe.aimX === 0 && loudOne(foe, run)
  if (loud) {
    hangTome(run, loud, foe.id)
    foe.turns += 1
    foe.aimX = BOOK_EVERY
    const y = foe.y - foe.height
    run.events.push({
      type: "antic",
      foe: "hushpuppet",
      what: "shh",
      x: foe.x,
      y,
    })
  }
  if (foe.moodSteps < STARE_STEPS) return
  if (foe.turns === 0) foe.attack = NODS
  setMood(foe, "rest")
}

/**
 * A glove puppet that wants silence. Once its finger is up, a book falls on whoever
 * jumps, dashes or strikes, friend or foe. An eavesdropper tells it what it is too far
 * away to hear. Hold still, and it nods off, or be loud
 * where a book is wanted, and step aside.
 */
export const hushpuppet: FoeKind = {
  name: "Hushpuppet",
  mark: "n",
  width: 72,
  height: HEIGHT,
  parts: fingerOf,
  health: 28,
  weight: 1.1,
  touch: 10,
  // Others go on while it stares: it is their noise that it minds as well.
  helps: true,
  gold: 14,
  goesWith: ["candleback", "leaflet", "omnibus", "eavesdropper"],
  bestWith: ["candleback", "eavesdropper"],
  isHarmless: ({ mood }) => mood !== "idle",
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === NODS ? NODDING_SOFTNESS : 1,
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle":
        foe.attack = ""
        glide(foe, run)
        break
      case "windup":
        turnToHero(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        stare(foe, run)
        break
      case "rest":
        if (foe.moodSteps >= (foe.attack === NODS ? NODS_FOR : REST_STEPS))
          setMood(foe, "idle")
        break
    }
  },
}
