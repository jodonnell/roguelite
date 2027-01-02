import { boxOf, type Direction } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  FOE_GRAVITY,
  type FoeKind,
  type Part,
  patrol,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

export const WIDTH = 300
const HEIGHT = 96
export const CRAWL_SPEED = 1.6
/** It draws its tail up and stretches again, once in so many steps. */
export const INCH_STEPS = 44
/** It measures who is this near, and on the same floor. */
const NOTICES = 16 * CELL
const SAME_HEIGHT = 50
const IDLE_STEPS = 40
/** From which step of its wind-up on it does what. */
export const AIMS = {
  /** It draws up its back into a hoop, after it was startled. */
  gathers: 9,
  /** It stands there as high as it gets, and the tape goes through it. */
  arched: 34,
  /** Its head goes back once more. That is the last sign. */
  tells: 62,
  ends: 74,
} as const
/** All of its tape. */
export const LONGEST = 20 * CELL
const TAPE_SPEED = 44
const TAPE_HEIGHT = 28
/** The tape stays out for so long once it is all out. */
const OUT_STEPS = 6
/** The same while its tape is taut, and before it comes along that. */
export const PULLS = {
  /** It digs its feet in, and leans back. */
  digs: 5,
  /** Its tail end goes up. */
  heaves: 20,
  heaved: 40,
  /** The last sign is as long before the end as the other one. */
  tells: 48,
  ends: 60,
} as const
const REEL_SPEED = 17
const REEL_STEPS = 80
/** It is so low as it flies along, and its feet are off the floor. */
const FLYING_HEIGHT = 64
const REST_STEPS = 80
const BACK_SPEED = 24
const SNAPPED_STEPS = 125
/** So high over the floor is the middle of its tape, and its mouth. */
export const TAPE_UP = 38
/** So near the end of its tape it is there. */
const THERE = 8

const middleOf = ({ y }: Foe) => y - TAPE_UP

/** How far the stone is on this side, up to so far. */
const stoneBeside = (foe: Foe, grid: Grid, way: Direction): number | null => {
  for (let far = 0; far <= LONGEST; far += 4) {
    if (isStoneAt(grid, foe.x + way * far, middleOf(foe))) return far
  }
  return null
}

/** How much of its tape is out now. While it is, `aimX` is where it goes to. */
export const tapeOf = ({ mood, moodSteps, attack, x, aimX }: Foe): number => {
  const all = Math.abs(aimX - x)
  if (attack === "fitting") {
    return mood === "idle" ? 0 : Math.min(all, moodSteps * TAPE_SPEED)
  }
  if (attack === "reel") return mood === "rest" ? 0 : all
  if (attack !== "") return 0
  if (mood === "strike") return Math.min(all, moodSteps * TAPE_SPEED)
  if (mood === "rest") return Math.max(0, all - moodSteps * BACK_SPEED)
  return 0
}

/** How far it is drawn up, from 0 to 1, as it crawls like an inchworm. */
export const inchOf = ({ moodSteps }: Foe) => {
  const part = (moodSteps % INCH_STEPS) / INCH_STEPS
  return part < 0.5 ? part * 2 : 2 - part * 2
}

const isMeasuring = ({ mood, attack }: Foe) =>
  mood === "strike" || (mood === "windup" && attack === "reel")

const look = (foe: Foe, run: Run) => {
  const { x, y } = wayToHero(foe, run)
  const isOnFloor = foe.isGrounded && Math.abs(y) <= SAME_HEIGHT
  const sees = isOnFloor && Math.abs(x) < NOTICES && hasClearWay(foe, run)
  if (!sees) {
    patrol(foe, run.rooms[run.at].grid, CRAWL_SPEED)
    return
  }
  foe.vx *= 0.8
  turnToHero(foe, run)
  if (foe.moodSteps < IDLE_STEPS) return
  foe.attack = ""
  setMood(foe, "windup")
}

const announce = (run: Run, foe: Foe, what: string, x = foe.x) =>
  run.events.push({
    type: "antic",
    foe: "tapewyrm",
    what,
    x,
    y: middleOf(foe),
  })

/** Along its tape, to the end. Tells whether it is there. */
const haul = (foe: Foe): boolean => {
  const left = Math.abs(foe.aimX - foe.x)
  // The tape carries it over whatever gap there is.
  foe.vy = -FOE_GRAVITY
  if (left < foe.width / 2 + THERE || foe.moodSteps > REEL_STEPS) return true
  if (foe.hitWall && foe.moodSteps > 1) return true
  foe.vx = foe.facing * REEL_SPEED
  return false
}

/** From its middle the way that it faces, and up from the floor. */
type Bit = readonly [from: number, to: number, high: number]

const HEAD: Bit = [44, 150, 156]
/** It is lower as soon as it has let go. */
const LOW_HEAD: Bit = [30, 150, 126]
const HOOP: Bit = [-80, 70, 204]
const RAMP: Bit = [-132, 0, 206]
/** As it bumps into something, and as its tape snaps, all of it is thrown up. */
const BUMP: Bit = [-120, 120, 166]
/** It is drawn up so fast, and comes down again so fast. */
const RISES = 9
const DROPS = 6

/** As much of this as it has by now, or still has. */
const grown = ([from, to, high]: Bit, part: number): readonly Bit[] =>
  part > 0 ? [[from, to, HEIGHT + (high - HEIGHT) * Math.min(1, part)]] : []

/** What of it is higher than its body as it holds itself now, if anything is. */
const heightsOf = ({ mood, moodSteps, attack }: Foe): readonly Bit[] => {
  const drops = 1 - Math.max(0, moodSteps - 2) / DROPS
  const isReel = attack === "reel"
  switch (mood) {
    case "idle":
      return [HEAD]
    case "windup":
      return isReel
        ? [LOW_HEAD, ...grown(RAMP, (moodSteps - PULLS.heaves) / RISES)]
        : [HEAD, ...grown(HOOP, (moodSteps - AIMS.gathers + 4) / RISES)]
    case "strike":
      return [LOW_HEAD, ...grown(isReel ? RAMP : HOOP, drops)]
    case "rest":
      return [LOW_HEAD, ...grown(BUMP, attack === "" ? 0 : 2 - moodSteps / 11)]
  }
}

const bitOf = (foe: Foe, [from, to, high]: Bit): Part => {
  const size = foe.width / WIDTH
  const ends = [from, to].map((at) => foe.x + foe.facing * at * size)
  const box = {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: foe.y - high * size,
    bottom: foe.y,
  }
  return { box, hurts: false }
}

const isFlying = ({ mood, attack }: Foe) =>
  mood === "strike" && attack === "reel"

/** All of it, as low as it is while it flies along its tape. */
const flyingPartOf = (foe: Foe): Part => ({
  box: { ...boxOf(foe), top: foe.y - FLYING_HEIGHT },
  hurts: true,
})

/** What of it is higher than its body now. */
export const bitsOf = (foe: Foe): readonly Part[] =>
  heightsOf(foe).map((bit) => bitOf(foe, bit))

/** What it has beside its body: what of it is higher, and its tape. */
export const partsOf = (foe: Foe): readonly Part[] => [
  ...bitsOf(foe),
  ...(isFlying(foe) ? [flyingPartOf(foe)] : []),
  ...tapePartsOf(foe),
]

/** Its tape, which hurts as it runs out and can be hit for as long as it is there. */
export const tapePartsOf = (foe: Foe): readonly Part[] => {
  const long = tapeOf(foe)
  if (long < 1) return []
  const to = foe.x + foe.facing * long
  return [
    {
      box: {
        left: Math.min(foe.x, to),
        right: Math.max(foe.x, to),
        top: middleOf(foe) - TAPE_HEIGHT / 2,
        bottom: middleOf(foe) + TAPE_HEIGHT / 2,
      },
      hurts: foe.mood === "strike" && foe.attack === "",
    },
  ]
}

/**
 * A tailor's tape as long as a sofa, which crawls along the floor and measures whoever
 * stands there. It draws up its back into a hoop, and then it strikes low: first its tape runs out along the floor, and then it
 * comes along that itself. So jump, twice. A blow while the tape is out, also at the
 * tape, makes it snap.
 */
export const tapewyrm: FoeKind = {
  name: "Tapewyrm",
  mark: "y",
  width: WIDTH,
  height: HEIGHT,
  health: 38,
  weight: 1.8,
  touch: 16,
  gold: 13,
  goesWith: ["hatboa", "lonesole", "fortywink"],
  bestWith: ["lonesole"],
  parts: partsOf,
  isBodyHarmless: isFlying,
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "snapped" ? 1.6 : 1,
  onHit(foe, run) {
    if (!isMeasuring(foe)) return
    foe.attack = "snapped"
    announce(run, foe, "snaps")
  },
  act(foe, run) {
    if (foe.attack === "snapped" && foe.mood !== "rest") setMood(foe, "rest")
    switch (foe.mood) {
      case "idle":
        look(foe, run)
        break
      case "windup": {
        foe.vx = 0
        if (foe.attack === "reel") {
          if (foe.moodSteps >= PULLS.ends) setMood(foe, "strike")
          break
        }
        // Where its tape will end is settled, and to be seen, from the start.
        const far = stoneBeside(foe, run.rooms[run.at].grid, foe.facing)
        foe.aimX = foe.x + foe.facing * (far ?? LONGEST)
        foe.aimY = far === null ? 0 : 1
        if (foe.moodSteps >= AIMS.ends) setMood(foe, "strike")
        break
      }
      case "strike": {
        foe.vx = 0
        if (foe.attack === "reel") {
          if (haul(foe)) setMood(foe, "rest")
          break
        }
        const outAt = Math.ceil(Math.abs(foe.aimX - foe.x) / TAPE_SPEED)
        if (foe.moodSteps === outAt && foe.aimY)
          announce(run, foe, "hooks", foe.aimX)
        if (foe.moodSteps < outAt + OUT_STEPS) break
        if (foe.aimY) foe.attack = "reel"
        setMood(foe, foe.aimY ? "windup" : "rest")
        break
      }
      case "rest":
        foe.vx *= 0.8
        if (
          foe.moodSteps <
          (foe.attack === "snapped" ? SNAPPED_STEPS : REST_STEPS)
        )
          break
        foe.attack = ""
        setMood(foe, "idle")
        break
    }
  },
}
