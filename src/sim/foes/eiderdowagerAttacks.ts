import { draw } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  type Air,
  airOf,
  courseOf,
  perchNear,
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

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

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

const TUCK_FROM = 640
const TUCK_FOLLOWS = 26
const TUCK_SPEED = 30

const QUILLS = 5
const QUILL_SPEED = 13
const QUILL_SPREAD = 0.48
const QUILLS_AWAY = 540
/** She hangs so high over the floor then that a jump gets there. */
const QUILLS_FROM = 225
const VOLLEY_STEPS = 34

const PILLOWS = 5
const PILLOW_STEPS = 24
const PILLOWS_FROM = 520
const PILLOW_FOLLOWS = 6.5

const HONKS = 3
const HONK_STEPS = 48
const HONK_SPEED = 12
const HONK_SIZE = 70
/** It goes just over who stands, and right through who jumps. */
const HIGH_HONK = 152

const MOULT_FROM = 540
const MOULT_STEPS = 105
const DOWN_STEPS = 6
/** Each falls this part of the room on from the last, so that they lie even. */
const NEXT_DOWN = 0.618

/** A fan of quills to where the hero is, with room between any two. */
const throwQuills = (foe: Foe, run: Run, count: number) => {
  const y = foe.y - foe.height / 2
  const from = foe.x + (foe.facing * foe.width) / 4
  const to = middleOf(run)
  const way = Math.atan2(to.y - y, to.x - from)
  for (let i = 0; i < count; i += 1) {
    const turn = way + (i - (count - 1) / 2) * QUILL_SPREAD
    launch(run, {
      look: "quill",
      size: 30,
      damage: 19,
      gravity: 0,
      x: from,
      y: y + 15,
      vx: Math.cos(turn) * QUILL_SPEED,
      vy: Math.sin(turn) * QUILL_SPEED,
    })
  }
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Dives at the hero and slides on along the floor. Jump over her. */
  swoop: {
    windupSteps: 62,
    settledSteps: 22,
    restSteps: 78,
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
  /** Throws her quills in a fan. Cut them, or stand between. */
  quills: {
    windupSteps: 50,
    settledSteps: 12,
    restSteps: 66,
    choose: fromFarSide,
    gather(foe, { hero }, air, left) {
      const x = clamp(
        hero.x - foe.facing * QUILLS_AWAY,
        sideOf(air, 1),
        sideOf(air, -1),
      )
      arrive(foe, x, air.floor - QUILLS_FROM, left)
    },
    strike(foe, run) {
      foe.vx = 0
      foe.vy = 0
      if (foe.moodSteps === 1) throwQuills(foe, run, QUILLS)
      if (foe.cracks > 0 && foe.moodSteps === VOLLEY_STEPS) {
        // The second goes between where the first went.
        throwQuills(foe, run, QUILLS - 1)
      }
      return foe.moodSteps >= (foe.cracks > 0 ? VOLLEY_STEPS : 1) + 14
    },
    rest(foe) {
      foe.vx = 0
      foe.vy = Math.sin(foe.moodSteps / 11) * 1.2
    },
  },
  /** Spreads out over the hero, and drops flat. Run out from under her. */
  tuck: {
    windupSteps: 58,
    settledSteps: 20,
    restSteps: 92,
    gather(foe, { hero }, { left: wall, right, floor }, left) {
      const half = 165
      const x = clamp(hero.x, wall + half, right - half)
      foe.vx = clamp((x - foe.x) * 0.3, -TUCK_FOLLOWS, TUCK_FOLLOWS)
      foe.vy = (floor - TUCK_FROM - foe.y) * (left <= 1 ? 1 : 2 / (left + 1))
    },
    strike(foe, run) {
      foe.vx = 0
      foe.vy = Math.min(TUCK_SPEED, foe.vy + 2.4)
      if (!foe.isGrounded || foe.moodSteps < 3) return false
      thud(foe, run)
      return true
    },
    rest: sink,
  },
  /** Drops pillows on the hero as she follows it. Keep going. */
  pillows: {
    windupSteps: 48,
    settledSteps: 8,
    restSteps: 124,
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
          damage: 19,
          gravity: 0.5,
          x: foe.x,
          y: foe.y,
          vx: 0,
          vy: 3,
        })
      }
      return foe.moodSteps >= PILLOWS * PILLOW_STEPS
    },
    /** With so little left in her she drifts down like a feather. */
    rest(foe) {
      foe.vx = Math.cos(foe.moodSteps / 13) * 5
      foe.vy = foe.isGrounded ? 0.5 : 4.4 + Math.sin(foe.moodSteps / 6.5) * 2
      if (foe.isGrounded) foe.vx = 0
    },
  },
  /** Goes through the room as a needle does. Stand where the thread is high. */
  hem: {
    windupSteps: 66,
    settledSteps: 30,
    restSteps: 84,
    choose: fromFarSide,
    gather(foe, run, air, left) {
      foe.aimX = run.hero.x
      const { x, y } = startOf(foe, air)
      arrive(foe, x, y, left)
    },
    strike: (foe, _, air) => follow(foe, air),
    rest: sink,
  },
  /** Honks along the floor, low or high. Jump the low ones, not the high. */
  honk: {
    windupSteps: 58,
    settledSteps: 18,
    restSteps: 80,
    choose: fromFarSide,
    gather(foe, _, { left: wall, right, floor }, left) {
      const off = PLUMP.width / 2 + 8
      arrive(foe, foe.facing > 0 ? wall + off : right - off, floor, left)
    },
    strike(foe, run, { floor }) {
      foe.vx = 0
      foe.vy = 0.5
      const honks = HONKS + Math.max(0, foe.cracks - 1)
      if (
        foe.moodSteps % HONK_STEPS === 1 &&
        foe.moodSteps < honks * HONK_STEPS
      ) {
        // Never the same three times: `aimY` counts how often it was in a row.
        const isSame = Math.abs(foe.aimY) < 2 && draw(run, 2) === 0
        const was = Math.sign(foe.aimY) || (draw(run, 2) ? 1 : -1)
        foe.aimY = isSame ? foe.aimY + was : -was
        const x = foe.x + foe.facing * 90
        const y = floor - (foe.aimY > 0 ? HIGH_HONK : 0)
        launch(run, {
          look: "honk",
          size: HONK_SIZE,
          damage: 19,
          gravity: 0,
          x,
          y,
          vx: foe.facing * HONK_SPEED,
          vy: 0,
        })
        run.events.push({ type: "honk", x, y })
      }
      return foe.moodSteps >= (honks - 1) * HONK_STEPS + 20
    },
    rest: sink,
  },
  /** Shakes her down out all over the room. Go where none falls, or cut it. */
  moult: {
    windupSteps: 52,
    settledSteps: 10,
    restSteps: 100,
    gather(foe, _, { middle, floor }, left) {
      arrive(foe, middle, floor - MOULT_FROM, left)
    },
    strike(foe, run, { left, right, top }) {
      foe.vx = 0
      foe.vy = 0
      if (foe.moodSteps % DOWN_STEPS === 1) {
        // Every fourth is meant for the hero, so that it can't just stand there.
        const isAimed = foe.moodSteps % (DOWN_STEPS * 4) === 1
        const part = ((foe.moodSteps / DOWN_STEPS) * NEXT_DOWN) % 1
        const from = isAimed
          ? run.hero.x
          : left + part * (right - left) + draw(run, 60) - 30
        launch(run, {
          look: "down",
          size: 34,
          damage: 16,
          gravity: 0,
          x: clamp(from, left + 20, right - 20),
          y: top + 34,
          vx: 0,
          vy: 7.5,
        })
      }
      return foe.moodSteps >= MOULT_STEPS
    },
    /** She is cold now, and sits down on the nearest platform to shiver. */
    rest(foe, run) {
      const { grid } = run.rooms[run.at]
      const perch = perchNear(grid, foe.x, airOf(grid))
      flyTo(foe, perch.x, perch.y, 16)
    },
  },
  /** Bursts, and goes off like a balloon. Stand off the thread. */
  leak: {
    windupSteps: 76,
    settledSteps: 38,
    restSteps: 116,
    choose: fromFarSide,
    gather(foe, run, air, left) {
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
}
