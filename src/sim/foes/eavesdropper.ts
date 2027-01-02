import { clamp } from "@/src/sim/between"
import { CELL, ceilingAbove, type Grid } from "@/src/sim/grid"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { standsFree } from "./apart"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const HEIGHT = 166
/** It hangs so high over the hero's feet: low enough to be hit from the ground. */
const HANGS_AT = 96
const LEAST_ROPE = 24
const SLIDE_SPEED = 5
const NOTICES = 12 * CELL
/** It hears steps far below it, and comes down for them. */
const HEARS = 17 * CELL
const IDLE_STEPS = 14
/** Where another hangs in it, it waits for that to get out of its way, but no longer. */
const WAITS_FOR = 800
/** It has heard somebody: for so long it only starts, before it gathers. */
export const STARTS = 10
/** By then it is as full of air as it gets, and its horn is as long. */
export const IS_FULL = 54
/** So long before it lets go, always, it claps its ears shut: now it has taken aim. */
export const SHUTS_EARS_AT = 66
const WINDUP_STEPS = 78
const STRIKE_STEPS = 20
/** It hangs there without any breath for so long, and then listens whether that has hit. */
export const LISTENS_AT = 38
const REST_STEPS = 56
/** It swings back on its rope before it shouts, and so far ahead with its shout. */
const SWINGS_BACK = 44
const SWINGS_AHEAD = 52
/** How its rope brings it to rest again. */
const PULLS = 0.012
const SLOWS = 0.94
/** Without any breath it slips down by this much. */
const SLIPS = 0.7
const STARTLED_STEPS = 132
/** Startled, it is on the floor by then. */
export const LANDS = 20
/** And gets up again from there on. */
export const GETS_UP = 104
const FALL_ACCELERATION = 1.1
const FALL_SPEED = 16
const HOOT_SPEED = 8.2
const HOOT_DAMAGE = 19
const HOOT_SIZE = 58
/** In this step of its strike the shout leaves its horn. */
export const LETS_GO = 4
/** So far from its rope the horn ends then: further if it is held level. */
const ENDS = { least: 150, level: 35 }
/** How far ahead of it the horn is, as it winds up and as it shouts, and how wide. */
const HORN = { winds: 98, shouts: 160, wide: 36 }
/** For so long after its shout it still holds it out. */
const LOWERS = 12
/** Its ears are wider than it is, and stand up over it. */
const EARS = { wide: 278, above: 72, below: 60 }
/** Its mouth is so high up on it. */
const MOUTH = 0.6
/** Its shout leaves so far from the hero at least, so that one can still meet it. */
const LEAST_FLIGHT = 130

/** Where its rope is tied. */
export const beamOf = ({ homeX, homeY }: Foe, grid: Grid) => ({
  x: homeX,
  y: ceilingAbove(grid, homeX, homeY - HEIGHT),
})

const hootOf = (foe: Foe, { shots }: Run): Shot | undefined =>
  shots.find(({ look, by }) => look === "hoot" && by === foe.id)

/** It looks where its shout is to go, from where it hangs on its rope. */
const aim = (foe: Foe, { hero }: Run) => {
  const x = hero.x - foe.homeX
  const y = hero.y - hero.height / 2 - (foe.y - foe.height * MOUTH)
  const distance = Math.hypot(x, y) || 1
  foe.aimX = x / distance
  foe.aimY = y / distance
}

/** Out of the end of its horn, but never from behind whoever stands right before it. */
const shout = (foe: Foe, run: Run) => {
  const { hero } = run
  const { homeX, y, height, aimX, aimY, id } = foe
  const mouth = y - height * MOUTH
  const away = Math.hypot(hero.x - homeX, hero.y - hero.height / 2 - mouth)
  const ends = ENDS.least + ENDS.level * Math.abs(aimX)
  const far = Math.min(ends, Math.max(0, away - LEAST_FLIGHT))
  launch(run, {
    look: "hoot",
    size: HOOT_SIZE,
    damage: HOOT_DAMAGE,
    gravity: 0,
    x: homeX + aimX * far,
    y: mouth + HOOT_SIZE / 2 + aimY * far,
    vx: aimX * HOOT_SPEED,
    vy: aimY * HOOT_SPEED,
    by: id,
  })
}

/** What can be hit beside its body: its ears, and the horn that it holds out. */
const partsOf = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps, attack, facing, x, y, height, aimX, aimY } = foe
  // Its ears are down only after the rest of it.
  const lies =
    attack === "startled" && moodSteps > LANDS + 8 && moodSteps < GETS_UP
  const top = y - height
  const ears: Part = {
    box: {
      left: x - EARS.wide / 2,
      right: x + EARS.wide / 2,
      top: lies ? top : top - EARS.above,
      bottom: top + EARS.below,
    },
    hurts: false,
  }
  const isOut =
    attack !== "startled" &&
    ((mood === "windup" && moodSteps > (STARTS + IS_FULL) / 2) ||
      mood === "strike" ||
      (mood === "rest" && moodSteps < LOWERS))
  if (!isOut) return [ears]
  const middle = y - height / 2
  const long = mood === "windup" ? HORN.winds : HORN.shouts
  const end = {
    x: x + aimX * long + facing * (HORN.wide / 4),
    y: middle + aimY * long,
  }
  const half = HORN.wide / 2
  const horn: Part = {
    box: {
      left: Math.min(x, end.x - half),
      right: Math.max(x, end.x + half),
      top: Math.min(middle, end.y - half),
      bottom: Math.max(middle, end.y + half),
    },
    hurts: false,
  }
  return [ears, horn]
}

/** How high it hangs to be over the hero, and over others that hang there on a rope beside its own. */
const perchOf = (foe: Foe, { hero, rooms, at }: Run): number => {
  const below = rooms[at].foes.filter(
    (one) =>
      one.kind === foe.kind &&
      one.id < foe.id &&
      Math.abs(one.homeX - foe.homeX) < EARS.wide,
  )
  return hero.y - HANGS_AT - below.length * (HEIGHT + EARS.above)
}

/** From so far away it gets there while it still winds up. */
const NEARLY = 3 * CELL

/**
 * Up or down its rope, to be just over the hero. It never lets go of its beam. Tells
 * whether it is nearly there.
 */
const slide = (foe: Foe, run: Run): boolean => {
  const beam = beamOf(foe, run.rooms[run.at].grid)
  const { x, y } = wayToHero(foe, run)
  const isHeard = Math.abs(x) < NOTICES && Math.abs(y) < HEARS
  const to = isHeard && hasClearWay(foe, run) ? perchOf(foe, run) : foe.homeY
  const highest = beam.y + LEAST_ROPE + foe.height
  const left = Math.max(highest, to) - foe.y
  foe.vy = clamp(left / 10, -SLIDE_SPEED, SLIDE_SPEED)
  // A blow swings it, and its rope brings it back.
  foe.vx = (beam.x - foe.x) / 8
  return Math.abs(left) < NEARLY
}

/**
 * Two ears as wide as a door, on a bell rope. It shouts what it has heard, and can't
 * bear to hear that itself: hit the shout back, or let it by and have the wall do so,
 * and it falls off its rope.
 */
export const eavesdropper: FoeKind = {
  name: "Eavesdropper",
  mark: "x",
  width: 236,
  height: HEIGHT,
  health: 37,
  weight: 1.4,
  touch: 12,
  flies: true,
  stays: true,
  gold: 12,
  // Its echo hits them too.
  goesWith: ["hushpuppet", "leaflet"],
  parts: partsOf,
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "startled" ? 1.6 : 1,
  act(foe, run) {
    if (foe.attack === "startled" && foe.mood !== "rest") setMood(foe, "rest")
    switch (foe.mood) {
      case "idle": {
        const isSet = slide(foe, run)
        turnToHero(foe, run)
        if (
          isSet &&
          foe.moodSteps > IDLE_STEPS &&
          (standsFree(foe, run) || foe.moodSteps > WAITS_FOR) &&
          !hootOf(foe, run) &&
          wayToHero(foe, run).distance < NOTICES &&
          hasClearWay(foe, run)
        )
          setMood(foe, "windup")
        break
      }
      case "windup": {
        foe.vy = 0
        if (foe.moodSteps < SHUTS_EARS_AT) {
          slide(foe, run)
          turnToHero(foe, run)
          aim(foe, run)
        }
        const back = foe.moodSteps < STARTS ? 0 : SWINGS_BACK
        foe.vx = (foe.homeX - foe.facing * back - foe.x) / 12
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      }
      case "strike":
        if (foe.moodSteps === LETS_GO) shout(foe, run)
        foe.vx = (foe.homeX + foe.aimX * SWINGS_AHEAD - foe.x) / 3
        foe.vy = 0
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest": {
        const isStartled = foe.attack === "startled"
        // To and fro, less and less.
        foe.vx = isStartled
          ? foe.vx * 0.8
          : (foe.vx + (foe.homeX - foe.x) * PULLS) * SLOWS
        foe.vy = isStartled
          ? Math.min(FALL_SPEED, Math.max(0, foe.vy) + FALL_ACCELERATION)
          : foe.moodSteps < LISTENS_AT
            ? SLIPS
            : 0
        if (isStartled ? foe.moodSteps < STARTLED_STEPS : hootOf(foe, run))
          break
        if (foe.moodSteps < REST_STEPS) break
        foe.attack = ""
        setMood(foe, "idle")
        break
      }
    }
  },
}
