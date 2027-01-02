import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box, Direction } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { antic, isDown, kettleBox } from "./bridegoneFalls"
import {
  flightOf,
  goTo,
  leapTo,
  onRoof,
  piecesOf,
  POT_TOP,
  roofAt,
  runTo,
  setFlight,
  type Spot,
  stay,
  stepLeap,
  type Stop,
} from "./bridegoneWays"
import type { Foe, Part } from "./foe"

type Attack = Readonly<{
  windupSteps: number
  /** Does a step of it, and tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  restSteps: number
}>

const BOOT = { size: 46, damage: 20, gravity: 0.26, flies: 52, apart: 16 }
/** In this part he has one boot more. */
const LAST = 2
/** The last that he throws is his good slipper: it takes longer, and fells him. */
const SLIPPER_FLIES = 62
/** He has to get it off his foot first, and is sorry for it. */
const TAKES_OFF = 36
const HAND = 168
/** So long before each of his blows his hat jumps, and it is always the same. */
export const HAT_JUMPS = 14
/** Where the boots come down beside the hero, one after the other. */
const ASIDE = [0, 0, 130]
const LEADS = 0.8
/** He runs at somebody so fast, and so far past them: the kettles come to lie beside them. */
const RUSHES = 13
const RUSHES_PAST = 3.6 * CELL
/** From up there he comes down so fast, and from so much higher. He leads a little. */
const SPRING = { speed: 11, over: 190, leads: 12, most: 11 * CELL }
/** What is farther away is of no use to him. */
const PERCH_WITHIN = 10 * CELL
/** So long he is down there, before he comes up again. */
const BOWS_FOR = 12
/** So long it takes him to come up again, as he begins to pant. */
const RISES_IN = 8
/** The kettles go over his head from one side to the other in so many steps. */
const WHIRL_STEPS = 32
/** The first time over is slower, so that one sees how it goes. */
export const FIRST_STEPS = 56
const WHIRLS = 4
const WALKS = 4
const WHIRL = { wide: 225, high: 310 }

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

const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part

/** They go out as far as the string does while he gets them off the roof. */
const PAYS_OUT = 24
const SHORT = 166
/** Where the kettles are as he whirls them about him: from behind him over to the hero. */
const whirlAt = ({ x, y, facing }: Foe, steps: number): Spot => {
  const after = steps - FIRST_STEPS
  const turn = after < 0 ? 0 : 1 + Math.floor(after / WHIRL_STEPS)
  const part =
    after < 0 ? steps / FIRST_STEPS : (after % WHIRL_STEPS) / WHIRL_STEPS
  const angle = Math.PI * (turn % 2 ? 1 - part : part)
  const wide = mix(SHORT, WHIRL.wide, Math.min(1, steps / PAYS_OUT))
  return {
    x: x - facing * cosOf(angle) * wide,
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

/** Before that he hauls them past his feet, until they lie behind him. */
const HAULS = { from: 10, until: 36 }
export const haul = (foe: Foe, run: Run) => {
  if (foe.moodSteps < HAULS.from) return
  const { kettles } = flightOf(foe)
  const left = Math.max(1, HAULS.until - foe.moodSteps)
  const x = mix(kettles.x, foe.x - foe.facing * SHORT, 1 / left)
  const y = roofAt(run.rooms[run.at].grid, x) ?? foe.y
  setFlight(foe, { kettles: { x, y }, wasKettles: kettles, falls: 0 })
}

/** The line or the chimney from which he would come down on the hero, if one is near. */
export const perchFor = (foe: Foe, run: Run): Stop | null => {
  const lines = piecesOf(run, "washLine")
    .filter(({ state }) => state !== "slack")
    .map(({ homeX, homeY, id }): Stop => ({ x: homeX, y: homeY, on: id }))
  const pots = piecesOf(run, "flue").map(({ homeX, homeY, id }): Stop => ({
    x: homeX,
    y: homeY - POT_TOP,
    on: id,
  }))
  const near = [...lines, ...pots]
    .filter(({ x }) => Math.abs(x - run.hero.x) < PERCH_WITHIN)
    .toSorted((a, b) => Math.abs(a.x - foe.x) - Math.abs(b.x - foe.x))
  return near[0] ?? null
}

/** Off it, high up, and down to where the hero is. */
const springOff = (foe: Foe, run: Run) => {
  const { hero } = run
  const far = hero.x + hero.vx * SPRING.leads - foe.x
  const aside = Math.sign(far) * Math.min(SPRING.most, Math.abs(far))
  const to = onRoof(run.rooms[run.at].grid, foe.x + aside)
  leapTo(foe, { ...to, on: null }, SPRING.speed, SPRING.over)
}

/** In which of his steps something flies, and the last of them is his slipper. */
export const throwsOf = ({ cracks }: Foe): readonly number[] => {
  const boots = Array.from(
    { length: cracks < LAST ? 2 : 3 },
    (_, i) => 1 + i * BOOT.apart,
  )
  return [...boots, boots[boots.length - 1] + TAKES_OFF]
}

export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Old boots, which were for luck. */
  boots: {
    windupSteps: 68,
    strike(foe, run) {
      stay(foe)
      const throws = throwsOf(foe)
      const which = throws.indexOf(foe.moodSteps)
      const isLast = which === throws.length - 1
      if (which >= 0) throwBoot(foe, run, isLast ? 0 : which, isLast)
      return isLast
    },
    restSteps: 44,
  },
  /** He has cold feet, and runs for the door: whoever came in by it is in his way. */
  feet: {
    windupSteps: 66,
    strike(foe, run) {
      const { rush } = flightOf(foe)
      const { grid } = run.rooms[run.at]
      const y = roofAt(grid, rush) ?? foe.y
      return runTo(foe, run, { x: rush, y, on: null }, RUSHES)
    },
    restSteps: 44,
  },
  /** Up on the washing or a chimney he crouches, and comes down on the hero. */
  spring: {
    windupSteps: 66,
    strike(foe, run) {
      if (foe.moodSteps === 1) springOff(foe, run)
      if (stepLeap(foe)) return false
      stay(foe)
      antic(foe, run, "lands")
      return true
    },
    restSteps: 46,
  },
  /** To whoever stays at his feet he bows, and lower than anybody: hat and tails sweep the roof. */
  bow: {
    windupSteps: 72,
    strike(foe) {
      stay(foe)
      return foe.moodSteps >= BOWS_FOR
    },
    restSteps: 46,
  },
  /** He has nowhere to go, and whirls the kettles about him. */
  string: {
    windupSteps: 72,
    strike(foe, run) {
      walkAt(foe, run)
      whirl(foe, foe.moodSteps)
      return foe.moodSteps >= FIRST_STEPS + WHIRL_STEPS * (WHIRLS - 1)
    },
    restSteps: 50,
  },
}

/** Where he means to run to, as he lowers his hat. */
export const aimRush = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const way: Direction = run.hero.x < foe.x ? -1 : 1
  const wide = grid[0].length * CELL
  const most = Math.max(1.6 * CELL, run.hero.x + way * RUSHES_PAST)
  const x = Math.min(wide - 1.6 * CELL, most)
  setFlight(foe, { rush: onRoof(grid, x).x })
}

/** How far he goes out from where he stands, ahead, behind and up: his arms, tails and hat. */
type Outline = readonly [ahead: number, behind: number, top: number]
const STANDS: Outline = [104, 92, 252]
const LIES: Outline = [150, 150, 96]
const BOWS: Outline = [165, 165, 110]
/** Each thing that he does has an outline of its own, and a blow hits what is seen. */
const OUTLINES: Readonly<Record<string, Outline>> = {
  "idle wake": [96, 96, 296],
  "idle crack": [104, 104, 312],
  "idle bolt": [108, 112, 262],
  "windup boots": [104, 192, 274],
  "strike boots": [108, 168, 264],
  "windup bow": [94, 130, 408],
  "strike bow": [204, 165, 330],
  "rest bow": BOWS,
  "windup feet": [134, 144, 266],
  "strike feet": [140, 146, 200],
  "rest feet": [134, 92, 258],
  "rest pant": [126, 96, 258],
  "windup spring": [110, 116, 240],
  "strike spring": [116, 104, 260],
  "rest spring": [140, 110, 228],
  "windup string": [162, 96, 250],
  "strike string": [136, 112, 258],
  "rest string": [120, 92, 256],
}
/** And this much of it hurts, which is a little less than what is seen. */
const HURTS: Readonly<Record<string, Outline>> = {
  feet: [74, 50, 126],
  spring: [74, 74, 208],
  bow: [165, 165, 100],
}
const outlineOf = (foe: Foe): Outline => {
  if (isDown(foe)) return flightOf(foe).leap ? STANDS : LIES
  if (isBent(foe)) return BOWS
  return OUTLINES[`${foe.mood} ${foe.attack}`] ?? STANDS
}
const around = ({ x, y, facing }: Foe, [ahead, behind, top]: Outline): Box => ({
  left: x - (facing > 0 ? behind : ahead),
  right: x + (facing > 0 ? ahead : behind),
  top: y - top,
  bottom: y,
})
const limbsOf = (foe: Foe): Part[] => {
  const all = { box: around(foe, outlineOf(foe)), hurts: false }
  const isHurting = isRushing(foe) || isSpringing(foe) || isBowing(foe)
  return isHurting
    ? [{ box: around(foe, HURTS[foe.attack]), hurts: true }, all]
    : [all]
}

/** His limbs, and his kettles: a blow at those is one at him. */
export const partsOf = (foe: Foe): Part[] => {
  if (!foe.flight) return []
  const limbs = limbsOf(foe)
  if (foe.flight.isHugged) return limbs
  const box: Box = kettleBox(foe.flight.kettles)
  return [...limbs, { box, hurts: isWhirling(foe) }]
}

const isRushing = ({ attack, mood }: Foe) =>
  attack === "feet" && mood === "strike"
const isBowing = ({ attack, mood }: Foe) =>
  attack === "bow" && mood === "strike"
/** He stays down there for a while, and does nobody any harm. */
const isBent = ({ attack, solo, mood, moodSteps }: Foe) =>
  solo === "bow" &&
  mood === "rest" &&
  (attack === "bow" || (attack === "pant" && moodSteps < RISES_IN))
/** He only hurts as he comes down. */
const isSpringing = ({ attack, mood, vy }: Foe) =>
  attack === "spring" && mood === "strike" && vy > 0
export const isHarmful = (foe: Foe) =>
  isRushing(foe) || isSpringing(foe) || isBowing(foe) || isWhirling(foe)
