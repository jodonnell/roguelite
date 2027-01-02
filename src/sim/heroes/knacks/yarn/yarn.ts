import { type Body, createBody } from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Stood } from "./opening"

/*
 * The grandmother's yarn. It runs from her hand through all that she has sewn: foes,
 * and needles that stick in walls. `needle.ts` is how it gets there, `tug.ts` what
 * happens as she pulls, `thread.ts` what a thread does by itself,
 * and `loose.ts` how she gets yarn back that has fallen.
 */

export type Place = { x: number; y: number }

/** Something that the thread goes through. The last one is nearest to her hand. */
export type Knot = Place & {
  /** The number of a foe, or none for a needle in a wall. */
  foe: number | null
  wasX: number
  wasY: number
  /** How long the thread is from here to the one before. */
  length: number
}

/** Yarn that lies about. She winds it up by walking over it. */
export type Loose = Body & {
  age: number
  /** It rolls to her by itself, and stops at nothing. */
  isComing: boolean
}

/** A knitting needle in the air, with the thread behind it. */
export type Needle = Place & {
  wasX: number
  wasY: number
  vx: number
  vy: number
  steps: number
  /** It has met nothing, and she reels it in. */
  isBack: boolean
  /** Whom it has gone through, by number. It only does so with wire behind it. */
  through: number[]
}

/** A tug: first the thread goes tight, and then somebody flies. */
export type Pull = Place & {
  /**
   * "gather" brings all foes on the thread together, "fetch" brings the only one to
   * her, and "fly" takes her to where it is fast. In a "swing" she hangs on it, and in a "stitch"
   * she goes along it herself.
   */
  kind: "gather" | "fetch" | "fly" | "swing" | "stitch"
  steps: number
  /** Whom she flies at, if it is a foe. */
  foe: number | null
  /** How long the thread is that she hangs on, and how short she makes it. */
  length?: number
  shortest?: number
  /** For how many steps she has flown on behind the last of a stitch. */
  past?: number
  /** In which of its steps she last went through somebody. */
  piercedAt?: number
}

export type Yarn = {
  of: "grandmother"
  /** What she has left in her bag. */
  balls: number
  knots: Knot[]
  loose: Loose[]
  needle: Needle | null
  pull: Pull | null
  /** For so long all that flies on the thread is pulled down. */
  hemSteps: number
  /** She has held the key ever since she threw. */
  isHeld: boolean
  /** Where she stood before this step back, until a blow has fallen there. */
  stood: Stood | null
  /** Whose wind-up has earned her an answer already, by number. */
  dared: number[]
  /** The foes that a tug has laid down in this step, by number. */
  laid: number[]
}

export const MOST_BALLS = 4
/** Where the thread leaves her hand. */
const HAND_AHEAD = 30
const HAND_HEIGHT = 56

/** What she does with it, for whoever shows it. */
export type YarnDeed =
  | "throw"
  | "sew"
  | "tug"
  | "meet"
  | "arrive"
  | "pierce"
  | "trip"
  | "snap"
  | "tip"
  | "shove"
  | "hang"
  | "evade"
  | "riposte"
  | "mend"
  | "call"
  | "wind"

/** How much of it is felt: it shakes the picture, and says how loud it is. */
const FORCES: Readonly<Record<YarnDeed, number>> = {
  throw: 0,
  sew: 0.05,
  tug: 0.12,
  meet: 0.5,
  arrive: 0.2,
  pierce: 0.35,
  trip: 0.45,
  snap: 0,
  tip: 0.15,
  shove: 0.12,
  hang: 0.1,
  evade: 0.1,
  riposte: 0.4,
  mend: 0,
  call: 0,
  wind: 0,
}

const LOOSE_SIZE = 30
/** A thread is never sewn tighter than this, and has some slack. */
const LEAST_LENGTH = 200
const SLACK = 70

export const createYarn = (): Yarn => ({
  of: "grandmother",
  balls: MOST_BALLS,
  knots: [],
  loose: [],
  needle: null,
  pull: null,
  hemSteps: 0,
  isHeld: false,
  stood: null,
  dared: [],
  laid: [],
})

export const handOf = ({ hero }: Run): Place => ({
  x: hero.x + hero.facing * HAND_AHEAD,
  y: hero.y - HAND_HEIGHT,
})
export const farBetween = (a: Place, b: Place) =>
  Math.hypot(a.x - b.x, a.y - b.y)

export const tell = (run: Run, did: YarnDeed, { x, y }: Place) =>
  run.events.push({
    type: "knack",
    hero: "grandmother",
    what: did,
    force: FORCES[did],
    x,
    y,
  })

/** The foes on the thread, in the order in which they were sewn. */
export const sewnFoes = (run: Run, { knots }: Yarn): Foe[] =>
  knots.flatMap(({ foe }) => foeWith(run, foe) ?? [])

export const isSewn = ({ knots }: Yarn, foe: Foe) =>
  knots.some((knot) => knot.foe === foe.id)

/** Runs the thread through a foe, or round a needle in a wall. */
export const sew = (
  run: Run,
  yarn: Yarn,
  { x, y }: Place,
  foe: number | null,
) => {
  const last = yarn.knots.at(-1)
  const far = last ? farBetween(last, { x, y }) : 0
  const length = Math.max(LEAST_LENGTH, far) + SLACK
  yarn.balls -= 1
  yarn.knots.push({ foe, x, y, wasX: x, wasY: y, length })
  tell(run, "sew", { x, y })
}

/** What was a knot falls down, to be wound up again. */
export const drop = (yarn: Yarn, { x, y }: Place, vx = 0) => {
  yarn.loose.push({
    ...createBody(x, y, LOOSE_SIZE, LOOSE_SIZE),
    vx,
    vy: -7,
    age: 0,
    isComing: false,
  })
}

/** The thread tears, and all that was in it lies about. */
export const tear = (run: Run, yarn: Yarn) => {
  for (const [i, knot] of yarn.knots.entries()) {
    drop(yarn, knot, i % 2 ? 3 : -3)
    tell(run, "snap", knot)
  }
  yarn.knots = []
  yarn.pull = null
}
