import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
import { dropMothball } from "./mothball"
import {
  asideAt,
  CUFF,
  cuffBox,
  DRAWERS,
  drawerBelow,
  frontOf,
  isOut,
  LIP,
  ledgesOn,
  type Tall,
  tallOf,
  WALLS,
} from "./tallboyarBody"

/*
 * How the Tallboyar tries to shake off who climbs him. What he is about to do is seen at
 * the place where it will happen, as his face may be out of sight. Each of these has an
 * answer that takes his breath.
 */

export type AttackName = "shuts" | "grabs" | "drops" | "leans"

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** Whether it makes sense now. */
  suits?: (tall: Tall, run: Run) => boolean
  /** What he makes up his mind about as he begins. */
  choose?: (tall: Tall, run: Run) => Partial<Tall>
  gather?: (tall: Tall, run: Run, steps: number) => Partial<Tall>
  /** A step of the strike, or null once it is over. */
  strike: (tall: Tall, run: Run, steps: number) => Partial<Tall> | null
}>

const change = <Value>(list: readonly Value[], at: number, value: Value) =>
  list.map((one, i) => (i === at ? value : one))

/** A drawer that he has shut stays so for this long. */
const SHUT_STEPS = 80
/** His lip he opens again sooner, or he couldn't scold. */
const BITES_STEPS = 60
const SNAPS_FOR = 9

const shuts: Attack = {
  windupSteps: 46,
  restSteps: 40,
  suits(tall, run) {
    const under = drawerBelow(tall, run)
    // What he shuts is never so high that one falls further than two steps.
    return (
      under >= 0 &&
      DRAWERS[under].storey === tall.storey &&
      !tall.stuck.includes(under)
    )
  },
  choose: (tall, run) => ({ which: drawerBelow(tall, run) }),
  strike({ which, shut }, _, steps) {
    if (steps >= SNAPS_FOR) return null
    if (steps > 1) return {}
    const isLip = which === LIP
    return { shut: change(shut, which, isLip ? BITES_STEPS : SHUT_STEPS) }
  },
}

/** So long before he grabs, the cuff stays where it is. */
const AIMED_STEPS = 20
const GRABS_SPEED = 25
/** His sleeve stays stretched for so long, and one can walk on it. */
const SLEEVE_STEPS = 210
/** It comes out of the wall so far, to feel about. */
const FEELS = 130

/** The wall that a sleeve of this side comes out of. */
export const edgeOf = (side: 1 | -1) => WALLS[side > 0 ? 1 : 0]

export const grabs: Attack = {
  windupSteps: 62,
  restSteps: 34,
  choose(_, run) {
    const side = draw(run, 2) === 0 ? 1 : -1
    const y = run.hero.y - run.hero.height / 2
    return { sleeve: { side, x: edgeOf(side), y, holds: 0 } }
  },
  gather({ sleeve }, { hero }, steps) {
    if (!sleeve) return {}
    const { side } = sleeve
    const part = Math.min(1, steps / 24)
    const isAimed = steps > grabs.windupSteps - AIMED_STEPS
    // It draws back a little before it comes.
    const back = isAimed ? 0.75 : 1
    const x = edgeOf(side) - side * FEELS * part * back
    const wanted = hero.y - hero.height / 2
    const y = isAimed ? sleeve.y : sleeve.y + (wanted - sleeve.y) * 0.2
    return { sleeve: { side, x, y, holds: 0 } }
  },
  strike({ sleeve }) {
    if (!sleeve) return null
    const { side } = sleeve
    const x = sleeve.x - side * GRABS_SPEED
    const end = edgeOf(side > 0 ? -1 : 1) + (side * CUFF.width) / 2
    if ((x - end) * side > 0) return { sleeve: { ...sleeve, x } }
    return null
  },
}

/** They come from so far over the hero, or from under his hat. */
const FALLS_FROM = 900
/** So far beside the hero the others come down. */
const BESIDE = [230, 420]

const DROPS_EVERY = 9

const aboveHero = ({ hero }: Run) => Math.max(120, hero.y - FALLS_FROM)

const drops: Attack = {
  windupSteps: 50,
  restSteps: 8,
  choose(_, run) {
    const { x } = run.hero
    const [near, far] = BESIDE
    const way = draw(run, 2) === 0 ? 1 : -1
    // The first where somebody is, the others where they could go, one side after the other.
    const falls = [0, near, -near, far, -far]
      .map((aside) => x + aside * way)
      .filter((at) => at > WALLS[0] + 40 && at < WALLS[1] - 40)
    return { falls }
  },
  strike({ falls }, run, steps) {
    const at = (steps - 1) / DROPS_EVERY
    if (Number.isInteger(at) && falls[at] !== undefined) {
      dropMothball(run, falls[at], aboveHero(run))
    }
    return at >= falls.length - 1 ? null : {}
  },
}

const LEANS_FOR = 36
/** Mothballs roll out as he leans, one after the other: which drawer is safe? */
const SHAKEN_AT = [22, 34]
/** He goes so far past the middle as he snaps back. */
const PAST = -0.3
const SNAP_STEPS = 9

const leans: Attack = {
  windupSteps: 82,
  restSteps: 40,
  suits: (tall, run) => drawerBelow(tall, run) >= 0,
  // He leans over to where somebody hangs on him.
  choose: (_, { hero }) => ({
    which: hero.x < (WALLS[0] + WALLS[1]) / 2 ? 0 : 1,
    falls: [
      hero.x,
      hero.x < (WALLS[0] + WALLS[1]) / 2
        ? hero.x + BESIDE[1]
        : hero.x - BESIDE[1],
    ],
  }),
  gather({ which, lean, falls }, run, steps) {
    const shaken = falls[SHAKEN_AT.indexOf(steps)]
    if (shaken !== undefined) dropMothball(run, shaken, aboveHero(run))

    const way = which === 0 ? -1 : 1
    const part = Math.min(1, steps / LEANS_FOR)
    const wanted = way * part * part * (3 - 2 * part)
    return { lean: Math.abs(wanted) > Math.abs(lean) ? wanted : lean }
  },
  strike({ which }, _, steps) {
    if (steps > SNAP_STEPS) return null
    const way = which === 0 ? -1 : 1
    return { lean: way * (1 + (PAST - 1) * (steps / SNAP_STEPS)) }
  },
}

export const ATTACKS: Readonly<Record<AttackName, Attack>> = {
  shuts,
  grabs,
  drops,
  leans,
}

export const isAttack = (name: string): name is AttackName => name in ATTACKS

/** What becomes of a sleeve after a grab: it hangs across, and holds. */
export const stretch = ({ sleeve }: Tall): Partial<Tall> =>
  sleeve ? { sleeve: { ...sleeve, holds: SLEEVE_STEPS } } : {}

/** So high over a drawer one is out of the way as he snaps. */
const OVER = 26

const snapsIn = (tall: Tall): Part[] =>
  ledgesOn(tall)
    .filter((_, i) => i < DRAWERS.length && isOut(tall, i))
    .map(({ left, right, y }) => ({
      box: { left, right, top: y - OVER, bottom: y + 4 },
      hurts: true,
      isHard: true,
    }))

/** What of him beside his locks can be hit now, and what hurts. */
export const partsOfAttack = (foe: Foe): Part[] => {
  const tall = tallOf(foe)
  const { attack, mood } = foe
  const isStriking = mood === "strike"
  if (attack === "shuts" && tall.which >= 0) {
    if (mood === "windup")
      return [{ box: frontOf(tall, tall.which), hurts: false }]
    if (!isStriking) return []
    const { left, right, y } = DRAWERS[tall.which]
    const aside = asideAt(tall, y)
    const box = {
      left: left + aside,
      right: right + aside,
      top: y - OVER,
      bottom: y + 30,
    }
    return [{ box, hurts: true, isHard: true }]
  }
  if (attack === "grabs" && tall.sleeve && (isStriking || mood === "windup")) {
    return [{ box: cuffBox(tall.sleeve), hurts: isStriking }]
  }
  if (attack === "leans" && isStriking) return snapsIn(tall)
  return []
}
