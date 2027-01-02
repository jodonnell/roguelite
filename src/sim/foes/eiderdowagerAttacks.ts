import { cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { draw } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Air,
  asideOf,
  courseOf,
  LEAKS_AWAY,
  PLUMP,
  sideOf,
} from "./eiderdowagerCourses"
import { type Foe, turnToHero } from "./foe"

type Move = (foe: Foe, run: Run, air: Air) => void

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** So long before the strike she has made up her mind where it goes. */
  settledSteps: number
  /** Decides, as the wind-up begins, from where she attacks. */
  choose?: Move
  /** Moves her through the wind-up, `left` steps before she has decided. */
  gather: (foe: Foe, run: Run, air: Air, left: number) => void
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run, air: Air) => boolean
  rest: Move
}>

const middleOf = ({ hero }: Run) => ({
  x: hero.x,
  y: hero.y - hero.height / 2,
})

/** Gets to a place in just so many steps, slower and slower. */
const arrive = (foe: Foe, x: number, y: number, left: number) => {
  const part = left <= 1 ? 1 : 2 / (left + 1)
  foe.vx = (x - foe.x) * part
  foe.vy = (y - foe.y) * part
}

/** Flies to a place at this speed at most, and stays there. */
export const flyTo = (foe: Foe, x: number, y: number, most: number) => {
  const [right, down] = [x - foe.x, y - foe.y]
  const distance = Math.hypot(right, down) || 1
  const speed = Math.min(most, distance * 0.14)
  foe.vx += ((right / distance) * speed - foe.vx) * 0.22
  foe.vy += ((down / distance) * speed - foe.vy) * 0.22
}

const SINK_SPEED = 13

/** Lets herself down on the floor, and lies there. */
const sink: Move = (foe) => {
  foe.vx *= 0.8
  foe.vy = foe.isGrounded ? 0.5 : Math.min(SINK_SPEED, foe.vy + 0.9)
}

/** Follows the way that is sewn into the air. */
const follow = (foe: Foe, air: Air): boolean => {
  const course = courseOf(foe, air)
  if (!course) return true
  const gone = foe.moodSteps * course.speed
  const { x, y } = course.at(Math.min(gone, course.length))
  foe.vx = x - foe.x
  foe.vy = y - foe.y
  return gone >= course.length
}

/** From the wall that is farther from the hero, towards it. */
const fromFarSide: Move = (foe, { hero }, { middle }) => {
  foe.facing = hero.x > middle ? 1 : -1
}

const startOf = (foe: Foe, air: Air) =>
  courseOf(foe, air)?.at(0) ?? { x: foe.x, y: foe.y }

const thud = (foe: Foe, run: Run) =>
  run.events.push({ type: "thud", x: foe.x, y: foe.y })

/** Just before she lets go she bristles, always so long ahead, whatever she is about to do. */
export const LAST_SIGN = 13

/** So near over the hero that a jump reaches her, and so that both are seen. */
const TUCK_FROM = 320
const TUCK_FOLLOWS = 26
const TUCK_SPEED = 30
/** Light as she is in the end, the floor throws her up again only so far. */
const FLOP_FROM = 260

const PILLOWS = 3
/** Each hangs under her for so long before it falls, and harms nobody until then. */
const PILLOW_WAITS = 20
export const PILLOW_STEPS = 40
const PILLOWS_FROM = 250
const PILLOW_ASIDE = 70
const PILLOW_FOLLOWS = 6.5

/** Near enough to be reached between two honks. */
const HONKS_AWAY = 440
const HONKS_NO_NEARER = 410
const WADDLE_SPEED = 4
const HONKS = 2
export const HONK_STEPS = 60
const HONK_SPEED = 9.5
const HONK_SIZE = 70
/** It goes just over who stands, and right through who jumps. */
const HIGH_HONK = 152

/** She runs at the hero from so far, and a little past, until her beak is stuck. */
const PECKS_FROM = 520
const PECK_SPEED = 17
const PECK_STEPS = 32

/** She pulls at her elastic in jerks, but gets no farther. */
const STRAINS = 2.4

/** Worn out, she comes down this near to the hero, in so many steps. */
const PANTS_BESIDE = 190
const COMES_DOWN_IN = 26

/** For so long she flies on when she was hit out of the air. */
const BATTED_STEPS = 10

/** She never begins one of these: they come over her. */
const fall = {
  windupSteps: 0,
  settledSteps: 0,
  gather() {},
  strike: () => true,
}

/** Over whoever is under her, this high, until she has made up her mind. */
const hangOver =
  (high: number): Attack["gather"] =>
  (foe, { hero }, { left: wall, right, floor }, left) => {
    const half = 165
    const x = clamp(hero.x, wall + half, right - half)
    const wanted = clamp((x - foe.x) * 0.3, -TUCK_FOLLOWS, TUCK_FOLLOWS)
    foe.vx += (wanted - foe.vx) * 0.45
    foe.vy = (floor - high - foe.y) * (left <= 1 ? 1 : 2 / (left + 1))
  }

/** Straight down. */
const drop: Attack["strike"] = (foe, run) => {
  foe.vx = 0
  foe.vy = Math.min(TUCK_SPEED, foe.vy + 2.4)
  if (!foe.isGrounded || foe.moodSteps < 3) return false
  thud(foe, run)
  return true
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Dives at the hero and slides on along the floor. Jump over her. */
  swoop: {
    windupSteps: 72,
    settledSteps: 30,
    restSteps: 62,
    choose(foe, run, air) {
      fromFarSide(foe, run, air)
      foe.aimY = air.floor
    },
    gather(foe, { hero }, air, left) {
      foe.aimX = hero.x
      // She comes just as low as the hero stands, on a platform too.
      if (hero.isGrounded) foe.aimY = hero.y
      const { x, y } = startOf(foe, air)
      arrive(foe, x, y, left)
    },
    strike(foe, run, air) {
      if (!follow(foe, air)) return false
      thud(foe, run)
      return true
    },
    rest: sink,
  },
  /** Her elastic pulls her back, tail first. Jump over her again, or cut it before. */
  recoil: {
    windupSteps: 60,
    settledSteps: 0,
    restSteps: 40,
    choose() {},
    gather(foe) {
      foe.vx = sinOf(foe.moodSteps * 0.9) * STRAINS
      foe.vy = (foe.aimY - foe.y) * 0.2
    },
    strike(foe, run, air) {
      if (!follow(foe, air)) return false
      thud(foe, run)
      return true
    },
    rest: sink,
  },
  /** Spreads out over the hero, and drops flat. Run out from under her. */
  tuck: {
    windupSteps: 80,
    settledSteps: 46,
    restSteps: 76,
    gather: hangOver(TUCK_FROM),
    strike: drop,
    rest: sink,
  },
  /** The floor throws the empty quilt up again, and it comes down where the hero is now. */
  flop: {
    windupSteps: 60,
    settledSteps: 24,
    restSteps: 60,
    choose() {},
    gather: hangOver(FLOP_FROM),
    strike: drop,
    rest: sink,
  },
  /** Drops pillows on the hero as she follows it. Keep going. */
  pillows: {
    windupSteps: 66,
    settledSteps: 16,
    restSteps: 56,
    gather(foe, run, { floor }, left) {
      turnToHero(foe, run)
      arrive(foe, run.hero.x, floor - PILLOWS_FROM, left)
    },
    strike(foe, run) {
      const way = run.hero.x - foe.x
      foe.vx = clamp(way * 0.12, -PILLOW_FOLLOWS, PILLOW_FOLLOWS)
      foe.vy = 0
      if (foe.moodSteps % PILLOW_STEPS === 1) {
        launch(run, {
          look: "pillow",
          size: 64,
          damage: 17,
          gravity: 0.32,
          // She can't get over a corner, but it can be dropped into one.
          x: foe.x + clamp(way, -PILLOW_ASIDE, PILLOW_ASIDE),
          y: foe.y,
          vx: 0,
          vy: 3,
          waits: PILLOW_WAITS,
        })
      }
      return foe.moodSteps >= PILLOWS * PILLOW_STEPS
    },
    /** With so little left in her she drifts down like a feather. */
    rest(foe) {
      foe.vx = cosOf(foe.moodSteps / 13) * 5
      foe.vy = foe.isGrounded ? 0.5 : 5.8 + sinOf(foe.moodSteps / 6.5) * 2
      if (foe.isGrounded) foe.vx = 0
    },
  },
  /** Runs at the hero with her beak along the floor. Get past that, and it is stuck there. */
  peck: {
    windupSteps: 70,
    settledSteps: 26,
    restSteps: 84,
    choose(foe, { hero }, air) {
      turnToHero(foe, { hero } as Run)
      const from = hero.x - foe.facing * PECKS_FROM
      // Without room for that on her side, she comes from the other one.
      if (from < sideOf(air, 1) || from > sideOf(air, -1)) {
        foe.facing = foe.facing > 0 ? -1 : 1
      }
    },
    gather(foe, { hero }, air, left) {
      const x = asideOf(air, hero.x, -foe.facing, PECKS_FROM)
      arrive(foe, x, air.floor, left)
    },
    strike(foe) {
      foe.vx = foe.facing * PECK_SPEED
      foe.vy = 0.5
      return foe.moodSteps >= PECK_STEPS
    },
    rest(foe, run, air) {
      foe.vx = 0
      if (foe.moodSteps === 0) thud(foe, run)
      sink(foe, run, air)
    },
  },
  /** Honks along the floor, low or high, and waddles after whoever backs away. Jump the low ones, not the high, or strike one back. */
  honk: {
    windupSteps: 68,
    settledSteps: 24,
    restSteps: 62,
    choose(foe, run, air) {
      fromFarSide(foe, run, air)
      // One is high and one is low, and `aimY` says which comes first: so she is seen to aim.
      foe.aimY = draw(run, 2) ? 1 : -1
    },
    gather(foe, { hero }, { left: wall, right, floor }, left) {
      const off = PLUMP.width / 2 + 8
      const x = hero.x - foe.facing * HONKS_AWAY
      arrive(foe, clamp(x, wall + off, right - off), floor, left)
    },
    strike(foe, run, { floor }) {
      const far = (run.hero.x - foe.x) * foe.facing - HONKS_NO_NEARER
      foe.vx = foe.facing * clamp(far * 0.05, 0, WADDLE_SPEED)
      foe.vy = 0.5
      if (
        foe.moodSteps % HONK_STEPS === 1 &&
        foe.moodSteps < HONKS * HONK_STEPS
      ) {
        if (foe.moodSteps > 1) foe.aimY = -foe.aimY
        const x = foe.x + foe.facing * 90
        const y = floor - (foe.aimY > 0 ? HIGH_HONK : 0)
        launch(run, {
          look: "honk",
          size: HONK_SIZE,
          damage: 17,
          gravity: 0,
          x,
          y,
          vx: foe.facing * HONK_SPEED,
          vy: 0,
        })
        run.events.push({ type: "honk", x, y })
      }
      return foe.moodSteps >= (HONKS - 1) * HONK_STEPS + 20
    },
    rest: sink,
  },
  /** Bursts, and goes off like a balloon. Stand off the thread. */
  leak: {
    windupSteps: 76,
    settledSteps: 36,
    restSteps: 24,
    choose: fromFarSide,
    gather(foe, run, air, left) {
      foe.homeX = asideOf(air, run.hero.x, -foe.facing, LEAKS_AWAY)
      const from = startOf(foe, air)
      const to = middleOf(run)
      // Steep enough to get about, and not so steep that she stays in one place.
      const right = Math.abs(to.x - from.x) || 1
      const down = clamp((to.y + 60 - from.y) / right, 0.55, 1.1)
      const long = Math.hypot(1, down)
      foe.aimX = foe.facing / long
      foe.aimY = down / long
      arrive(foe, from.x, from.y, left)
    },
    strike: (foe, _, air) => follow(foe, air),
    rest: sink,
  },
  tangled: {
    ...fall,
    restSteps: 135,
    /** She gropes about under the linen. */
    rest(foe, run, air) {
      sink(foe, run, air)
      if (foe.isGrounded) foe.vx = sinOf(foe.moodSteps / 19) * 1.6
    },
  },
  stuffed: { ...fall, restSteps: 125, rest: sink },
  /** All her down is out, and she drops where she is. */
  beaten: { ...fall, restSteps: 130, rest: sink },
  /** After a row of attacks she comes down right beside the hero, and pants. */
  worn: {
    ...fall,
    restSteps: 120,
    rest(foe, run, air) {
      turnToHero(foe, run)
      const left = COMES_DOWN_IN - foe.moodSteps
      if (left <= 0) {
        sink(foe, run, air)
        return
      }
      const way = foe.x < run.hero.x ? -1 : 1
      const x = asideOf(air, run.hero.x, way, PANTS_BESIDE)
      arrive(foe, x, air.floor, left)
    },
  },
  unstrung: { ...fall, restSteps: 56, rest: sink },
  batted: {
    ...fall,
    restSteps: 105,
    rest(foe, run, air) {
      if (foe.moodSteps < BATTED_STEPS) foe.vy = 0
      else sink(foe, run, air)
    },
  },
}
