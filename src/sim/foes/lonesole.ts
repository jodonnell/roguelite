import { clamp } from "@/src/sim/between"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const WIDTH = 232
const HEIGHT = 234
const NOTICES = 11 * CELL
const IDLE_STEPS = 44
/** From which step of its wind-up on it does what. */
export const WINDUP = {
  /** It rocks back onto its heel, after it was startled. */
  rocks: 10,
  /** Its toe is as high as it gets, and there is a mouth under it. */
  gapes: 36,
  /** It claps its sole shut, and crouches. That is the last sign. */
  claps: 62,
  ends: 75,
} as const
/** One that a blow has brought down in the middle of a stride lies there for longer. */
const DROPPED_STEPS = 120
/** How long its sole sticks to the floor, and from which steps on it tugs at it. */
export const REST = { tugs: [24, 52], tears: 82, ends: 98 } as const
const TREAD_DAMAGE = 24
const TREAD_ASIDE = 14

/** So high that there is room under it, and so slowly that one can get there. */
const UP = 23
const ACROSS = 12
/** For how many steps it is in the air when it lands as high as it began. */
const FLIGHT_STEPS = 38

/** While nobody is near it looks for the other one: toe up, a shove, and down again. */
export const CLOMP = { every: 56, lifts: 16, lands: 36 } as const
const CLOMPS = 4
const CLOMPS_EVERY = 7
const SHOVE = 2.1
/** How far it goes from its place. */
const STRAYS = 2.5 * CELL

/** How far into a clomp it is, or -1 while it stands and listens, as it does at first. */
export const clompOf = ({ moodSteps }: Foe): number => {
  const count = Math.floor(moodSteps / CLOMP.every) % CLOMPS_EVERY
  return count > 0 && count <= CLOMPS ? moodSteps % CLOMP.every : -1
}

const trudge = (foe: Foe, run: Run) => {
  const { x, homeX, facing } = foe
  const at = clompOf(foe)
  if (at === 0 && Math.abs(x - homeX) > STRAYS && (x - homeX) * facing > 0)
    foe.facing = facing > 0 ? -1 : 1
  if (at < CLOMP.lifts || at >= CLOMP.lands) return
  patrol(foe, run.rooms[run.at].grid, SHOVE)
}

/** It is larger than it stands as it rears up, as it flies, and as it tugs at its sole. */
const rearing = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps, attack, x, y, facing } = foe
  const isDucked = mood === "windup" && moodSteps >= WINDUP.claps + 4
  if (attack || mood === "idle" || isDucked) return []
  const ends = [x - facing * WIDTH * 0.68, x + facing * WIDTH * 0.56]
  const box = {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - HEIGHT * 1.16,
    bottom: y,
  }
  return [{ box, hurts: false }]
}

const stride = (foe: Foe, run: Run) => {
  const way = wayToHero(foe, run)
  if (foe.isGrounded && foe.mood !== "strike") foe.vx = 0
  switch (foe.mood) {
    case "idle":
      if (!foe.isGrounded) break
      if (way.distance >= NOTICES) {
        trudge(foe, run)
        break
      }
      turnToHero(foe, run)
      if (foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
      break
    case "windup":
      // With its mouth shut it has made up its mind.
      if (foe.moodSteps < WINDUP.claps) turnToHero(foe, run)
      if (foe.moodSteps >= WINDUP.ends) setMood(foe, "strike")
      break
    case "strike":
      if (foe.moodSteps === 1) {
        // Never backwards: whoever has got behind it by now is rid of it.
        const ahead = (way.x * foe.facing) / FLIGHT_STEPS
        foe.aimX = clamp(ahead, 0, ACROSS) * foe.facing
        foe.vx = foe.aimX
        foe.vy = -UP
      } else if (foe.isGrounded) {
        foe.vx = 0
        setMood(foe, "rest")
        tread(foe, run)
        // A wall has stopped it, but it may get over the top of that yet.
      } else foe.vx = foe.aimX
      break
    case "rest":
      if (foe.moodSteps >= REST.ends) setMood(foe, "idle")
      break
  }
}

/** It doesn't look whom it treads on. */
export const tread = (foe: Foe, run: Run) => {
  run.events.push({
    type: "antic",
    foe: "lonesole",
    what: "treads",
    x: foe.x,
    y: foe.y,
  })
  const { left, right, top, bottom } = boxOf(foe)
  const under = {
    left: left - TREAD_ASIDE,
    right: right + TREAD_ASIDE,
    top,
    bottom: bottom + 1,
  }
  const others = run.rooms[run.at].foes.filter((one) => one !== foe)
  for (const other of others) {
    if (!overlaps(under, boxOf(other))) continue
    launch(run, {
      look: "tread",
      size: 20,
      damage: TREAD_DAMAGE,
      gravity: 0,
      x: other.x,
      y: other.y - other.height / 2 + 10,
      vx: 0,
      vy: 0,
      isFriendly: true,
      struck: others
        .filter((one) => one !== other)
        .map(({ id }) => id)
        .concat(foe.id),
      lasts: 1,
    })
  }
}

/**
 * The boot of a giant, which has lost the other one and fills a doorway. It rocks back
 * onto its heel with its toe in the air, claps its sole shut, and takes one huge stride
 * to where the hero is. There is room under it while it is up: run through there, and
 * hit it while its sole sticks to the floor.
 */
export const lonesole: FoeKind = {
  name: "Lonesole",
  mark: "j",
  width: WIDTH,
  height: HEIGHT,
  health: 44,
  weight: 3,
  touch: 18,
  gold: 14,
  // Whom it can tread on.
  goesWith: ["fortywink", "tapewyrm", "battledore"],
  bestWith: ["tapewyrm"],
  parts: rearing,
  softness: ({ mood }) => (mood === "rest" ? 1.3 : 1),
  act(foe, run) {
    if (foe.attack === "dropped") {
      foe.vx *= 0.8
      if (foe.mood !== "rest") {
        if (foe.isGrounded) setMood(foe, "rest")
      } else if (foe.moodSteps >= DROPPED_STEPS) {
        foe.attack = ""
        setMood(foe, "idle")
      }
      return
    }
    stride(foe, run)
  },
}
