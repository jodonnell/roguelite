import { clamp, smooth } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe, Part } from "./foe"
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
  SHOULDERS,
  type Sleeve,
  type Tall,
  tallOf,
  WALLS,
} from "./tallboyarBody"

/*
 * How the Tallboyar tries to shake off who climbs him. What he is about to do is seen at
 * the place where it will happen, as his face may be out of sight. Each of these has an
 * answer that takes his breath.
 */

export type AttackName = "shuts" | "grabs" | "claps" | "leans" | "slaps"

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
  windupSteps: 62,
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

/** So long before a hand of his comes, it stays where it is. */
export const AIMED_STEPS = 32
export const GRABS_SPEED = 18
/** His sleeve stays stretched for so long, and one can walk on it. */
const SLEEVE_STEPS = 210
/** His hand comes so near beforehand that it is in the picture, and then draws back. */
const FEELS_TO = 400
const DRAWS_BACK = 60
const COMES_FOR = 26
/** So far past whom it reached for it still goes. */
const GRABS_PAST = 620

/** The wall that a sleeve of this side comes out of. */
export const edgeOf = (side: 1 | -1) => WALLS[side > 0 ? 1 : 0]

const inHall = (x: number) =>
  clamp(x, WALLS[0] + CUFF.width / 2, WALLS[1] - CUFF.width / 2)

const middleOf = ({ hero }: Run) => hero.y - hero.height / 2

const handFrom = (side: 1 | -1, run: Run): Sleeve => {
  return { side, x: edgeOf(side), y: middleOf(run), holds: 0 }
}

/** From which side there is more room to see it come. */
const farSide = ({ hero }: Run): 1 | -1 =>
  hero.x < (WALLS[0] + WALLS[1]) / 2 ? 1 : -1

/** A hand feels its way to beside the hero, and then draws back to take its swing. */
const feelsFor = (
  hand: Sleeve,
  { hero }: Run,
  steps: number,
  windupSteps: number,
): Sleeve => {
  const { side } = hand
  const aimed = steps - (windupSteps - AIMED_STEPS)
  if (aimed > 0) {
    const back = aimed <= 8 ? (side * DRAWS_BACK) / 8 : 0
    return { ...hand, x: inHall(hand.x + back) }
  }
  const part = smooth(Math.min(1, steps / COMES_FOR))
  const beside = inHall(hero.x + side * FEELS_TO)
  const wanted = edgeOf(side) + (beside - edgeOf(side)) * part
  const y = hero.y - hero.height / 2
  return {
    ...hand,
    x: hand.x + (wanted - hand.x) * 0.35,
    y: hand.y + (y - hand.y) * 0.2,
  }
}

/** One hand, right through where somebody stands. */
export const grabs: Attack = {
  windupSteps: 72,
  restSteps: 30,
  choose: (_, run) => ({
    sleeve: handFrom(farSide(run), run),
    meets: run.hero.x,
  }),
  gather({ sleeve, meets }, run, steps) {
    if (!sleeve) return {}
    const isAimed = steps > grabs.windupSteps - AIMED_STEPS
    return {
      sleeve: feelsFor(sleeve, run, steps, grabs.windupSteps),
      meets: isAimed ? meets : run.hero.x,
    }
  },
  strike({ sleeve, meets }) {
    if (!sleeve) return null
    const { side } = sleeve
    const x = sleeve.x - side * GRABS_SPEED
    const end = inHall(meets - side * GRABS_PAST)
    if ((x - end) * side > 0) return { sleeve: { ...sleeve, x } }
    return null
  },
}

/** So long both hands take to where they meet, however far each has to go. */
const CLAPS_FOR = 20
/** They stop as they touch. */
const TOUCH = CUFF.width / 2

/** Both hands at once. Whoever is between them is caught, and otherwise they catch each other. */
const claps: Attack = {
  windupSteps: 78,
  restSteps: 34,
  choose: (_, run) => ({
    sleeve: handFrom(1, run),
    other: handFrom(-1, run),
    meets: run.hero.x,
    had: run.hero.health,
  }),
  gather({ sleeve, other, meets }, run, steps) {
    if (!sleeve || !other) return {}
    const isAimed = steps > claps.windupSteps - AIMED_STEPS
    return {
      sleeve: feelsFor(sleeve, run, steps, claps.windupSteps),
      other: feelsFor(other, run, steps, claps.windupSteps),
      meets: isAimed ? meets : inHall(run.hero.x),
      had: run.hero.health,
    }
  },
  strike({ sleeve, other, meets }, _, steps) {
    if (!sleeve || !other || steps > CLAPS_FOR) return null
    const left = CLAPS_FOR - steps + 1
    const nearer = (hand: Sleeve): Sleeve => {
      const end = meets + hand.side * TOUCH
      return { ...hand, x: hand.x + (end - hand.x) / left }
    }
    return { sleeve: nearer(sleeve), other: nearer(other) }
  },
}

/** So high over somebody his hand hangs before it comes down. */
const SLAPS_FROM = 270
const SLAPS_FOR = 9
/** Where his face is: what comes down here hits himself. */
const FACE = { left: 9 * CELL, right: 23 * CELL }

/** His hand comes down flat on whoever stands on his face, as if on a fly. */
const slaps: Attack = {
  windupSteps: 74,
  restSteps: 36,
  suits: (_, { hero }) => hero.y <= SHOULDERS + 2,
  choose: (_, run) => ({
    sleeve: { ...handFrom(farSide(run), run), y: middleOf(run) - SLAPS_FROM },
    meets: run.hero.x,
    had: run.hero.health,
  }),
  gather({ sleeve }, run, steps) {
    if (!sleeve) return {}
    const { hero } = run
    const had = hero.health
    const aimed = steps - (slaps.windupSteps - AIMED_STEPS)
    if (aimed > 0) {
      // It is raised once more, and so one knows that it stays there.
      const y = sleeve.y - (aimed <= 8 ? 6 : 0)
      return { sleeve: { ...sleeve, y }, had }
    }
    const part = smooth(Math.min(1, steps / COMES_FOR))
    const from = edgeOf(sleeve.side)
    const x = from + (inHall(hero.x) - from) * part
    const y = middleOf(run) - SLAPS_FROM
    return {
      sleeve: {
        ...sleeve,
        x: sleeve.x + (x - sleeve.x) * 0.3,
        y: sleeve.y + (y - sleeve.y) * 0.2,
      },
      meets: middleOf(run),
      had,
    }
  },
  strike({ sleeve, meets }, _, steps) {
    if (!sleeve || steps > SLAPS_FOR) return null
    const y = sleeve.y + (meets - sleeve.y) / (SLAPS_FOR - steps + 1)
    return { sleeve: { ...sleeve, y } }
  },
}

/** What his hands have done to himself, if they haven't caught anybody: nothing, mostly. */
export const ownGoal = (foe: Foe, { hero }: Run): "knots" | "slaps" | null => {
  const { sleeve, had } = tallOf(foe)
  if (hero.health < had || !sleeve) return null
  if (foe.attack === "claps") return "knots"
  const isOnFace = sleeve.x > FACE.left && sleeve.x < FACE.right
  return foe.attack === "slaps" && isOnFace ? "slaps" : null
}

const LEANS_FOR = 36
/** He goes so far past the middle as he snaps back. */
const PAST = -0.3
const SNAP_STEPS = 9

/** Nothing else comes meanwhile: his locks hang open until he snaps back. */
const leans: Attack = {
  windupSteps: 82,
  restSteps: 40,
  // He leans over to where somebody hangs on him.
  choose: (_, { hero }) => ({
    which: hero.x < (WALLS[0] + WALLS[1]) / 2 ? 0 : 1,
  }),
  gather({ which, lean }, _, steps) {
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
  claps,
  leans,
  slaps,
}

export const isAttack = (name: string): name is AttackName => name in ATTACKS

/** Whether he does this with his hands. */
export const isByHand = (
  attack: string,
): attack is "grabs" | "claps" | "slaps" =>
  attack === "grabs" || attack === "claps" || attack === "slaps"

const stretched = (hand: Sleeve | null) =>
  hand && { ...hand, holds: SLEEVE_STEPS }

/** What becomes of his sleeves after they came out: they hang there, and hold. */
export const stretch = ({ sleeve, other }: Tall): Partial<Tall> => ({
  sleeve: stretched(sleeve),
  other: stretched(other),
})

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
  if (isByHand(attack) && (isStriking || mood === "windup")) {
    return [tall.sleeve, tall.other].flatMap((hand) =>
      hand ? [{ box: cuffBox(hand), hurts: isStriking }] : [],
    )
  }
  if (attack === "leans" && isStriking) return snapsIn(tall)
  return []
}
