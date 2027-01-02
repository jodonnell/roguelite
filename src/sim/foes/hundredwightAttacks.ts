import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import { antic, fly, goUp, PULL, sit, speedUp } from "./hundredwightFlights"
import {
  besideAt,
  flip,
  heftOf,
  panX,
  scalesIn,
  setHeft,
  sideOf,
  TRAVEL,
} from "./hundredwightHeft"
import { plumb } from "./hundredwightPlumb"
import { bowl } from "./hundredwightRing"

export type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** So often he does it, by how often he has cracked. Once, if nothing is said. */
  times?: readonly [number, number, number]
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
}>

/** So long before every blow his heart flares up, whatever he is about to do. */
export const LAST_SIGN = 11

const HEAVES = 240
const LEAPS = 390

const OUNCES_APART = 13
const OUNCE_SIZE = 44
const OUNCE_FLIGHT = 64
const OUNCE_PULL = 0.34
const OUNCE_DAMAGE = 22
/** They jump out of him, and not off the top of him. */
const OPENS_AT = 150

const WHIRL_STEPS = 34
/** How far his ring gets to each side, and how high over his feet it goes round. */
const WHIRL_REACH = 255
const WHIRL_TOP = 96
const WHIRL_BOTTOM = 26

/** The hook hangs so high over the floor: his feet are there while he holds on to it. */
const HOOK = 484
export const HANG_STEPS = 68
const HANG_SPEED = 24
/** For the last of it he no longer follows the hero: it is seen where he will fall. */
const SLIPS_AT = HANG_STEPS - 26

const throwOunce = (foe: Foe, run: Run, i: number) => {
  const { hero } = run
  const y = foe.y - OPENS_AT
  const [far, down] = [hero.x + (i - 1) * 46 - foe.x, hero.y - y]
  launch(run, {
    look: "ounce",
    size: OUNCE_SIZE,
    damage: OUNCE_DAMAGE,
    gravity: OUNCE_PULL,
    x: foe.x,
    y,
    vx: far / OUNCE_FLIGHT,
    vy: down / OUNCE_FLIGHT - (OUNCE_PULL * OUNCE_FLIGHT) / 2,
  })
  antic(foe, run, "throws", y)
}

/** Whether his ring goes round him now. */
export const isWhirling = ({ attack, mood }: Foe) =>
  attack === "whirl" && mood === "strike"

/** How far he reaches to each side and up, and can be hit as all of him. */
type Stretch = Readonly<{ aside: number; up: number }>
const STRETCH: Stretch = { aside: 190, up: 300 }
const FLUNG: Stretch = { aside: 230, up: 400 }
const REBOUNDS: Stretch = { aside: 205, up: 330 }
/** He acts with all of his body: where that is large, there is more of him to hit. */
const STRETCHES: Readonly<Record<string, Stretch>> = {
  "idle crack": FLUNG,
  "windup heave": { aside: 200, up: 300 },
  "strike heave": FLUNG,
  "rest heave": REBOUNDS,
  "windup ounces": { aside: 200, up: 390 },
  "strike ounces": { aside: 200, up: 390 },
  "windup whirl": { aside: 270, up: 340 },
  "rest whirl": { aside: 260, up: 340 },
  "windup leap": { aside: 230, up: 300 },
  "strike leap": FLUNG,
  "rest leap": REBOUNDS,
  "windup hang": { aside: 210, up: 470 },
  "strike hang": { aside: 200, up: 420 },
  "rest hang": REBOUNDS,
  "windup bowl": { aside: 260, up: 320 },
  "windup plumb": { aside: 220, up: 330 },
  "strike plumb": { aside: 220, up: 330 },
}
const ARMS_BOTTOM = 50

const armsOf = ({ x, y, mood, attack }: Foe): Part => {
  const { aside, up } = STRETCHES[`${mood} ${attack}`] ?? STRETCH
  return {
    box: {
      left: x - aside,
      right: x + aside,
      top: y - up,
      bottom: y - ARMS_BOTTOM,
    },
    hurts: false,
  }
}

/** What there is of him besides his body: his arms, and his ring if he swings it. */
export const partsOf = (foe: Foe): readonly Part[] => {
  if (!isWhirling(foe)) return [armsOf(foe)]
  const box: Box = {
    left: foe.x - WHIRL_REACH,
    right: foe.x + WHIRL_REACH,
    top: foe.y - WHIRL_TOP,
    bottom: foe.y - WHIRL_BOTTOM,
  }
  return [armsOf(foe), { box, hurts: true }]
}

/** The pan that he leaps to. From beside the scales that is the one where somebody is. */
export const leapsTo = (foe: Foe, run: Run) => {
  const { side, beside } = heftOf(foe)
  return beside === null ? flip(side) : sideOf(run.hero.x)
}

/** Whether he comes down on whoever is there. */
export const isFalling = (foe: Foe) =>
  foe.mood === "strike" && heftOf(foe).isUp && foe.vy > 1

export const isHanging = (foe: Foe) =>
  foe.mood === "strike" && foe.attack === "hang" && !isFalling(foe)

/**
 * All that he does. Whoever comes down in the other pan throws him out of it, unless he
 * holds on to the chains: see `isHoldingOn`. In the air his own pan comes up to meet him.
 */
export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Goes up a little, and comes down with all he has: jump what runs along the floor. */
  heave: {
    windupSteps: 66,
    restSteps: 24,
    strike(foe, run) {
      if (!heftOf(foe).isUp) {
        goUp(foe, run, HEAVES)
        return false
      }
      return fly(foe, run)
    },
  },
  /** Throws the little ones. They like it. What misses may lie down in a pan. */
  ounces: {
    windupSteps: 62,
    restSteps: 24,
    times: [3, 4, 4],
    strike(foe, run) {
      sit(foe, run)
      const { left } = heftOf(foe)
      if (foe.moodSteps % OUNCES_APART !== 1) return false
      if (left <= 0) return true
      throwOunce(foe, run, left)
      setHeft(foe, { left: left - 1 })
      return false
    },
  },
  /** Takes the ring off his head, and swings it round him. */
  whirl: {
    windupSteps: 66,
    restSteps: 26,
    strike(foe, run) {
      sit(foe, run)
      return foe.moodSteps >= WHIRL_STEPS
    },
  },
  /** Leaps over into the other pan. The one that he leaves is thrown up. */
  leap: {
    windupSteps: 62,
    restSteps: 18,
    strike(foe, run) {
      const heft = heftOf(foe)
      if (!heft.isUp) {
        const side = leapsTo(foe, run)
        setHeft(foe, { side, beside: null })
        // Up, and then down to where the scales hang when nobody is in them.
        const up = speedUp(LEAPS) / PULL
        const down = Math.sqrt((2 * (LEAPS - TRAVEL)) / PULL)
        const far = panX(scalesIn(run), side, foe) - foe.x
        goUp(foe, run, LEAPS, far / (up + down))
        foe.facing = side
        return false
      }
      const x = panX(scalesIn(run), heft.side, foe)
      if ((x - foe.x) * Math.sign(foe.vx) <= Math.abs(foe.vx))
        foe.vx = x - foe.x
      // He passes the pan that he has left, but he isn't in it.
      if (Math.abs(x - foe.x) > CELL * 2) {
        foe.vy += PULL
        return false
      }
      return fly(foe, run)
    },
  },
  /**
   * Gets hold of the hook that he once hung from, and rolls along with it until he is
   * over the hero. It doesn't hold him. In a pan he shakes the floor, and beside the
   * scales the floor doesn't hold him either.
   */
  hang: {
    windupSteps: 64,
    restSteps: 24,
    strike(foe, run) {
      const top = (scalesIn(run)?.homeY ?? foe.homeY) - HOOK
      if (!heftOf(foe).isUp) {
        goUp(foe, run, foe.y - top)
        setHeft(foe, { beside: null })
        foe.moodSteps = 1
        return false
      }
      if (heftOf(foe).left > 0) {
        foe.vy += PULL
        if (foe.vy < 0 && foe.y + foe.vy > top) return false
        setHeft(foe, { left: 0 })
        antic(foe, run, "catches", top - foe.height)
        foe.moodSteps = 2
      }
      if (foe.moodSteps < HANG_STEPS) {
        foe.vy = top - foe.y
        const { x } = run.hero
        if (foe.moodSteps < SLIPS_AT)
          setHeft(foe, { side: sideOf(x), beside: besideAt(x) })
        const { side, beside } = heftOf(foe)
        const to = beside ?? panX(scalesIn(run), side, foe)
        foe.vx = Math.max(-HANG_SPEED, Math.min(HANG_SPEED, to - foe.x))
        return false
      }
      if (foe.moodSteps === HANG_STEPS) {
        foe.vx = 0
        foe.vy = 0
        antic(foe, run, "slips")
      } else foe.vx = 0
      return fly(foe, run)
    },
  },
  // Only once he has thought about it: see `hundredwightAgain.ts`.
  bowl,
  plumb,
}

/** From so near his ring gets at somebody. */
export const isInRing = (foe: Foe, { hero }: Run) =>
  Math.abs(hero.x - foe.x) < WHIRL_REACH && hero.y > foe.y - 2 * CELL
