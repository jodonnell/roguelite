import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box, Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { isDown, kettleBox } from "./bridegoneFalls"
import {
  flightOf,
  goTo,
  onRoof,
  roofAt,
  runTo,
  setFlight,
  type Spot,
  stay,
} from "./bridegoneWays"
import type { Foe, Part } from "./foe"

type Attack = Readonly<{
  windupSteps: number
  /** Does a step of it, and tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  restSteps: number
}>

const BOOT = { size: 46, damage: 31, gravity: 0.3, flies: 46, apart: 11 }
/** In this part he climbs into chimneys, and has one boot more. */
export const HIDES_IN = 2
/** The last that he throws is his good slipper: it takes longer, and fells him. */
const SLIPPER_FLIES = 62
const HAND = 140
/** Where the boots come down beside the hero, one after the other. */
const ASIDE = [0, 0, 130, -130, 0, 70]
const LEADS = 0.8
/** He runs at somebody so much faster, and so far past them. */
const RUSHES = 15
const RUSHES_PAST = 4.5 * CELL
const SOOT = { half: 84, high: 230, steps: 16 }
/** The kettles go over his head from one side to the other in so many steps. */
const WHIRL_STEPS = 30
/** The first time over is slower, so that one sees how it goes. */
export const FIRST_STEPS = 56
const WHIRLS = 4
const WALKS = 5
const WHIRL = { wide: 225, high: 265 }

/** They fly out of the chimney with him, and come down about it. */
const BURST = [-8.5, -4.2, 4.2, 8.5]
const burstBoots = (foe: Foe, run: Run) => {
  const { size, damage, gravity } = BOOT
  const from = { x: foe.x, y: foe.y - HAND }
  for (const vx of BURST) {
    launch(run, { look: "boot", size, damage, gravity, ...from, vx, vy: -13 })
  }
}

export const throwBoot = (
  foe: Foe,
  run: Run,
  which: number,
  isLast = false,
) => {
  const { x, y } = { x: foe.x + foe.facing * 30, y: foe.y - HAND }
  const { hero } = run
  const { size, damage, gravity } = BOOT
  const flies = isLast ? SLIPPER_FLIES : BOOT.flies
  // Every second one comes down where the hero is running to.
  const ahead = which % 2 ? hero.vx * flies * LEADS : 0
  const aside = ASIDE[which % ASIDE.length]
  const far = { x: hero.x + ahead + aside, y: hero.y - 40 }
  launch(run, {
    look: isLast ? "slipper" : "boot",
    size,
    damage,
    gravity,
    x,
    y,
    vx: (far.x - x) / flies,
    vy: (far.y - y) / flies - (gravity * flies) / 2,
  })
}

/** Where the kettles are as he whirls them about him. */
const whirlAt = ({ x, y }: Foe, steps: number): Spot => {
  const after = steps - FIRST_STEPS
  const turn = after < 0 ? 0 : 1 + Math.floor(after / WHIRL_STEPS)
  const part =
    after < 0 ? steps / FIRST_STEPS : (after % WHIRL_STEPS) / WHIRL_STEPS
  const angle = Math.PI * (turn % 2 ? 1 - part : part)
  return {
    x: x - cosOf(angle) * WHIRL.wide,
    y: y - sinOf(angle) * WHIRL.high,
  }
}

/** He comes nearer as he whirls them, as far as there is a roof. */
const walkAt = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const far = run.hero.x - foe.x
  const x = foe.x + Math.sign(far) * Math.min(WALKS, Math.abs(far))
  const y =
    roofAt(grid, x + Math.sign(far) * 40) === null ? null : roofAt(grid, x)
  if (y === null) stay(foe)
  else goTo(foe, { x, y })
}

const isWhirling = ({ attack, mood }: Foe) =>
  attack === "string" && mood === "strike"

const whirl = (foe: Foe, steps: number) => {
  const { kettles } = flightOf(foe)
  const at = whirlAt(foe, steps)
  setFlight(foe, { wasKettles: kettles, kettles: at, falls: 0 })
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Old boots, which were for luck. */
  boots: {
    windupSteps: 50,
    strike(foe, run) {
      stay(foe)
      const count = foe.cracks < HIDES_IN ? 3 : 4
      const { moodSteps } = foe
      if (moodSteps % BOOT.apart === 1) {
        const which = Math.floor(moodSteps / BOOT.apart)
        const isLast = which === count - 1
        throwBoot(foe, run, isLast ? 0 : which, isLast)
      }
      return moodSteps > (count - 1) * BOOT.apart
    },
    restSteps: 16,
  },
  /** He has cold feet, and runs the other way: at whoever is there. */
  feet: {
    windupSteps: 52,
    strike(foe, run) {
      const { rush, on } = flightOf(foe)
      const { grid } = run.rooms[run.at]
      const y = on === null ? (roofAt(grid, rush) ?? foe.y) : foe.y
      return runTo(foe, run, { x: rush, y, on }, RUSHES)
    },
    restSteps: 30,
  },
  /** Into one chimney, and out of another. */
  pots: {
    windupSteps: 0,
    strike(foe, run) {
      stay(foe)
      if (foe.moodSteps === 1) burstBoots(foe, run)
      return foe.moodSteps >= SOOT.steps
    },
    restSteps: 84,
  },
  /** He has nowhere to go, and whirls the kettles about him. */
  string: {
    windupSteps: 46,
    strike(foe, run) {
      walkAt(foe, run)
      whirl(foe, foe.moodSteps)
      return foe.moodSteps >= FIRST_STEPS + WHIRL_STEPS * (WHIRLS - 1)
    },
    restSteps: 44,
  },
}

/** Where he means to run to, as he lowers his hat. */
export const aimRush = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { on } = flightOf(foe)
  const way: Direction = run.hero.x < foe.x ? -1 : 1
  const wide = grid[0].length * CELL
  const most = Math.max(1.6 * CELL, run.hero.x + way * RUSHES_PAST)
  const x = Math.min(wide - 1.6 * CELL, most)
  setFlight(foe, { rush: on === null ? onRoof(grid, x).x : x })
}

const sootBox = ({ x, y }: Foe): Box => ({
  left: x - SOOT.half,
  right: x + SOOT.half,
  top: y - SOOT.high,
  bottom: y,
})

/** How far his arms, his tails and his knees go out from him, and where he lies. */
const LIMBS = { half: 74, top: 208, foot: 8 }
const LYING = { half: 96, high: 74 }
const limbsOf = (foe: Foe): Part => {
  const { x, y } = foe
  const isLow = isDown(foe) && !flightOf(foe).leap
  const { half } = isLow ? LYING : LIMBS
  return {
    box: {
      left: x - half,
      right: x + half,
      top: y - (isLow ? LYING.high : LIMBS.top),
      bottom: y - (isLow ? 0 : LIMBS.foot),
    },
    hurts: isRushing(foe),
  }
}

/** The soot that comes out with him, and his kettles: a blow at those is one at him. */
export const partsOf = (foe: Foe): Part[] => {
  if (!foe.flight) return []
  if (foe.attack === "pots" && foe.mood === "strike") {
    return [{ box: sootBox(foe), hurts: true }]
  }
  if (foe.attack === "pots") return []
  const limbs = limbsOf(foe)
  if (foe.flight.isHugged) return [limbs]
  const { kettles } = foe.flight
  return [limbs, { box: kettleBox(kettles), hurts: isWhirling(foe) }]
}

/** Whether his own body does harm now. */
export const isRushing = ({ attack, mood }: Foe) =>
  attack === "feet" && mood === "strike"
export const isHarmful = (foe: Foe) =>
  isRushing(foe) ||
  isWhirling(foe) ||
  (foe.attack === "pots" && foe.mood === "strike")
