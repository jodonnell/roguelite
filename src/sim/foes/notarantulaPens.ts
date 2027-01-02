import { clamp } from "@/src/sim/between"
import type { Run } from "@/src/sim/state"
import { type Foe, type Part, turnToHero } from "./foe"
import { sitDown } from "./notarantulaThings"
import { antic, setWill } from "./notarantulaWill"

/*
 * What the Notarantula does with her own hands: she stabs with her pens, signs with them
 * right across the floor, and comes down from her thread on her own seal.
 */

/** In steps and pixels. She looks where the hero is until so long before it comes. */
const SETS = 16
/** So long before each blow comes the last sign, which is always the same one. */
export const LAST_SIGN = 14
const STAB = { steps: 16, hurtsUntil: 9, lunges: 11 }
/** From the middle of her to so far ahead, and that high. */
const REACH = { from: -10, to: 236, high: 150 }
/** She signs three times, each a stride further on. */
export const SIGN = {
  times: 3,
  each: 34,
  hurtsUntil: 9,
  strides: 16,
  speed: 10,
}
const STAMP = { crouches: 26, high: 320, rises: 11, follows: 9, sets: 22 }
const SEAL = { half: 104, high: 118 }
const LANDED_FOR = 6

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** With so many steps left. */
  windup: (foe: Foe, run: Run, left: number) => void
  /** Tells whether that was all. */
  strike: (foe: Foe, run: Run) => boolean
  isHarmful: (foe: Foe) => boolean
}>

/** She keeps to the floor, and gets back to it as fast as her thread runs. */
export const comeDown = (foe: Foe) => {
  foe.vy = clamp(foe.homeY - foe.y, -30, 30)
}

const takeAim: Attack["windup"] = (foe, run, left) => {
  if (left > SETS) turnToHero(foe, run)
  comeDown(foe)
}

/** How far she is in one of her strokes. */
const strokeOf = ({ moodSteps }: Foe) => (moodSteps - 1) % SIGN.each

export const PENS: Readonly<Record<string, Attack>> = {
  /** Rears up, and brings both pens down before her. Step back, or get behind her. */
  stab: {
    windupSteps: 66,
    restSteps: 26,
    windup: takeAim,
    strike(foe) {
      foe.vx = foe.moodSteps < 6 ? foe.facing * STAB.lunges : 0
      comeDown(foe)
      return foe.moodSteps >= STAB.steps
    },
    isHarmful: ({ moodSteps }) => moodSteps <= STAB.hurtsUntil,
  },
  /** The same three times, and she strides along: so stepping back is no good now. */
  sign: {
    windupSteps: 72,
    restSteps: 44,
    windup: takeAim,
    strike(foe) {
      foe.vx = strokeOf(foe) < SIGN.strides ? 0 : foe.facing * SIGN.speed
      comeDown(foe)
      return foe.moodSteps > SIGN.each * (SIGN.times - 1) + SIGN.strides
    },
    isHarmful: (foe) => strokeOf(foe) < SIGN.hurtsUntil,
  },
  /** Pulls herself up on her thread, and comes down on her seal. Get out from under it. */
  stamp: {
    windupSteps: 94,
    restSteps: 54,
    windup(foe, run, left) {
      if (foe.moodSteps < STAMP.crouches) {
        comeDown(foe)
        return
      }
      foe.vy = -Math.min(STAMP.rises, foe.y - (foe.homeY - STAMP.high))
      const far = run.hero.x - foe.x
      foe.vx = left > STAMP.sets ? clamp(far, -STAMP.follows, STAMP.follows) : 0
      // So long she has been back on the floor.
      foe.aimY = 0
    },
    strike(foe, run) {
      if (foe.y < foe.homeY - 1) {
        foe.vy = Math.min(foe.homeY - foe.y, 5 + foe.moodSteps * 4)
        return false
      }
      foe.aimY += 1
      if (foe.aimY === 1) {
        antic(foe, run, "stamps", { x: foe.x, y: foe.homeY })
        setWill(foe, { print: { x: foe.x, age: 0 } })
        sitDown(foe, run)
      }
      return foe.aimY >= LANDED_FOR
    },
    isHarmful: () => true,
  },
}

/** Where that hurts now. */
export const pensOf = (foe: Foe): Part[] => {
  const { attack, mood, x, y, facing } = foe
  if (mood !== "strike" || !PENS[attack]?.isHarmful(foe)) return []
  const isStamp = attack === "stamp"
  const [a, b] = isStamp
    ? [x - SEAL.half, x + SEAL.half]
    : [x + facing * REACH.from, x + facing * REACH.to]
  const box = {
    left: Math.min(a, b),
    right: Math.max(a, b),
    top: y - (isStamp ? SEAL.high : REACH.high),
    bottom: y,
  }
  return [{ box, hurts: true, isHard: true }]
}
