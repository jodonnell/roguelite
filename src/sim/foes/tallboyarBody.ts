import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { type Ledge, NOWHERE } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"

/*
 * The body of the Tallboyar, which is the way up his hall. It has three storeys: two
 * chests with two locks each, and his head. Whatever of him holds a hero is a ledge that
 * lets everything through from below, so nobody is ever shut in by him.
 */

/** Which storey of him is to be beaten now. */
export type Storey = 0 | 1 | 2

/** Where the floor of each storey is, and that of his shoulders. */
export const FLOORS = [52 * CELL, 38 * CELL, 24 * CELL] as const
export const SHOULDERS = 19 * CELL
const MIDDLE = 16 * CELL

/** A basic jump gets from one drawer to the next, whoever jumps. */
const STEP = 2.8 * CELL

type Drawer = Readonly<{
  storey: Storey
  /** It only opens once this storey is won, as it is the way on. */
  isLater: boolean
  left: number
  right: number
  y: number
}>

/** The same at his other side. */
const mirrored = (one: Drawer): Drawer => ({
  ...one,
  left: 2 * MIDDLE - one.right,
  right: 2 * MIDDLE - one.left,
})
const both = (...all: Drawer[]) => [...all, ...all.map(mirrored)]

const up = (storey: Storey, steps: number) => FLOORS[storey] - steps * STEP

/** The four at one side of a chest, by their left and right ends, from below. */
const side = (
  storey: Storey,
  ...ends: readonly (readonly [left: number, right: number])[]
): Drawer[] =>
  ends.map(([left, right], i) => ({
    storey,
    isLater: i > 1,
    left,
    right,
    y: up(storey, i + 1),
  }))

const ofHead = (left: number, right: number, y: number): Drawer => {
  return { storey: 2, isLater: false, left, right, y }
}

/** His lower lip, which is a drawer as well. */
export const LIP = 18
/** All drawers that can hold somebody, from the lowest to the lip and the epaulettes. */
export const DRAWERS: readonly Drawer[] = [
  ...both(...side(0, [190, 440], [440, 740], [200, 450], [450, 740])),
  ...both(...side(1, [700, 950], [420, 720], [680, 930], [400, 690])),
  ...both(ofHead(560, 800, FLOORS[2] - 2.5 * CELL)),
  ofHead(780, 1140, SHOULDERS - 2.7 * CELL),
  ...both(ofHead(290, 580, SHOULDERS - 2.5 * CELL)),
]

type Spot = Readonly<{
  storey: Storey
  /** The drawer beside it, from which everybody reaches it. */
  by: number
  x: number
  y: number
  width: number
  height: number
}>

const lockBeside = (storey: Storey, by: number, x: number): Spot => {
  return { storey, by, x, y: DRAWERS[by].y - 76, width: 92, height: 124 }
}
const eyeBeside = (by: number, x: number): Spot => {
  return { storey: 2, by, x, y: SHOULDERS - 250, width: 150, height: 150 }
}
/** Where he can be hurt: two locks in each chest, and then his eyes and his nose. */
export const LOCKS: readonly Spot[] = [
  lockBeside(0, 1, 795),
  lockBeside(0, 5, 2 * MIDDLE - 795),
  lockBeside(1, 9, 365),
  lockBeside(1, 13, 2 * MIDDLE - 365),
  eyeBeside(19, 660),
  eyeBeside(20, 2 * MIDDLE - 660),
  {
    storey: 2,
    by: LIP,
    x: MIDDLE,
    y: SHOULDERS - 262,
    width: 110,
    height: 130,
  },
]

/** One of his sleeves, as it is out: a cuff, and the cloth between it and the wall. */
export type Sleeve = Readonly<{
  /** The side that it comes from. */
  side: 1 | -1
  /** The middle of the cuff. */
  x: number
  y: number
  /** For how many more steps it is stretched and holds somebody. 0 as it grabs. */
  holds: number
}>

/** What he is like now. It is never changed in place. */
export type Tall = Readonly<{
  storey: Storey
  /** What each of his locks has still to take before it has had enough. */
  left: readonly number[]
  /**
   * The drawer that somebody stands on, or stood on before the last jump, or -1. In front
   * of a lock it is the one beside that, even if they stand on his sleeve.
   */
  on: number
  /**
   * The lock that he holds his other sleeve over, as it has had enough, and how far
   * that is out, from 0 to 1. It comes out of a drawer at the other side, and is a bridge.
   */
  cover: Readonly<{ lock: number; out: number }> | null
  /** How far he leans over, from -1 to 1. */
  lean: number
  /** How far each drawer is out, from 0 to 1. */
  out: readonly number[]
  /** For how many more steps each stays shut. */
  shut: readonly number[]
  /** Those that have lost their bottom, and can't be shut again. */
  stuck: readonly number[]
  /** The drawer that he is about to shut. */
  which: number
  /** The lock that the hero is nearest to. */
  at: number
  sleeve: Sleeve | null
  /** His other hand, if he comes with both. */
  other: Sleeve | null
  /** The place that a hand has been aimed at: how far along, or how far down if it slaps. */
  meets: number
  /** How much health the hero had as his hands came. */
  had: number
  /** How many attacks he has begun since he last got his breath back. */
  row: number
  /** How often in a row he has done what he does now. */
  again: number
  /** For how many more steps he is out of breath, and blows do more. */
  gasps: number
  /** And for how many he was as he began to be. */
  gaspsOf: number
  /** How fast he still throws the hero up, to above which drawer, and if by his sleeve. */
  throws: Readonly<{ vy: number; onto: number; isPull: boolean }> | null
}>

const isOpening = ({ storey }: Pick<Tall, "storey">, i: number) => {
  const { isLater, storey: own } = DRAWERS[i]
  return own < storey || (own === storey && !isLater)
}

/** So much of all his health each lock takes: two in each of his three storeys. */
const LOCK_PART = 1 / 6

const START = {
  storey: 0,
  left: LOCKS.map(() => LOCK_PART),
  on: -1,
  cover: null,
  lean: 0,
  shut: DRAWERS.map(() => 0),
  stuck: [],
  which: -1,
  at: 0,
  sleeve: null,
  other: null,
  meets: 0,
  had: 0,
  row: 0,
  again: 0,
  gasps: 0,
  gaspsOf: 1,
  throws: null,
} as const
/** Asleep: an old chest of drawers, of which somebody has left a few open. */
export const ASLEEP: Tall = {
  ...START,
  out: DRAWERS.map((_, i) => (isOpening(START, i) ? 1 : 0)),
}

export const tallOf = ({ tall }: Pick<Foe, "tall">): Tall => tall ?? ASLEEP

/** What he leans over at the very top. */
const LEANS = 270
/** How far aside he is at this height, as he leans. */
export const asideAt = ({ lean }: Pick<Tall, "lean">, y: number) =>
  (lean * LEANS * (FLOORS[0] - y)) / FLOORS[0]

/** From here on a drawer is far enough out to stand on. */
const HOLDS_FROM = 0.5
export const isOut = ({ out }: Tall, i: number) => out[i] >= HOLDS_FROM

export const WALLS = [CELL, 31 * CELL] as const
/** His mitten and the cuff behind it, lying and raised as for a clap. */
export const CUFF = { width: 176, height: 108 }
export const UPRIGHT = { width: 124, height: 144 }
/** How far over its middle the sleeve is that one stands on. */
const OVER = 30

export const sleeveLedge = (sleeve: Sleeve | null): Ledge => {
  if (!sleeve || sleeve.holds === 0) return NOWHERE
  const wall = WALLS[sleeve.side > 0 ? 1 : 0]
  const [left, right] = [wall, sleeve.x].sort((a, b) => a - b)
  return { left, right, y: sleeve.y - OVER }
}

/** From the one drawer beside a lock to the other, once his sleeve is all the way out. */
export const bridgeLedge = (tall: Tall): Ledge => {
  const { cover } = tall
  if (!cover || cover.out < 1) return NOWHERE
  const [one, other] = LOCKS.filter(
    ({ storey }) => storey === LOCKS[cover.lock].storey,
  ).map(({ by }) => DRAWERS[by])
  const aside = asideAt(tall, one.y)
  return {
    left: one.right + aside - 4,
    right: other.left + aside + 4,
    y: one.y,
  }
}

/** All of him that holds somebody now. There are always as many. */
export const ledgesOn = (tall: Tall): Ledge[] => [
  ...DRAWERS.map(({ left, right, y }, i) => {
    if (!isOut(tall, i)) return NOWHERE
    const aside = asideAt(tall, y)
    return { left: left + aside, right: right + aside, y }
  }),
  sleeveLedge(tall.sleeve),
  sleeveLedge(tall.other),
  bridgeLedge(tall),
]

/** Leaning over so far, he lies open. */
const SWINGS_OPEN = 0.3

/** Blows do him more as he gasps, and as he leans over. */
export const isGaping = ({ gasps, lean }: Tall) =>
  gasps > 0 || Math.abs(lean) > SWINGS_OPEN

/** Whether the lid of a lock is open: it is of this storey, and hasn't had enough yet. */
export const isOpenLock = (tall: Tall, i: number) =>
  LOCKS[i].storey === tall.storey && tall.left[i] > 0

export const lockBox = (tall: Tall, i: number): Box => {
  const { x, y, width, height } = LOCKS[i]
  const middle = x + asideAt(tall, y)
  return {
    left: middle - width / 2,
    right: middle + width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
  }
}

/** The front of a drawer, right under where one stands on it. */
export const frontOf = (tall: Tall, i: number): Box => {
  const { left, right, y } = DRAWERS[i]
  const aside = asideAt(tall, y)
  return { left: left + aside, right: right + aside, top: y, bottom: y + 96 }
}

export const cuffBox = (
  { x, y }: Pick<Sleeve, "x" | "y">,
  { width, height } = CUFF,
): Box => ({
  left: x - width / 2,
  right: x + width / 2,
  top: y - height / 2,
  bottom: y + height / 2,
})

/** So far under somebody who jumps a drawer is still the one that they came from. */
const BELOW = 260

/** The drawer that the hero stands on, or is over as it jumps, or -1. */
export const drawerBelow = (tall: Tall, { hero }: Pick<Run, "hero">) => {
  const ledges = ledgesOn(tall).slice(0, DRAWERS.length)
  const highest = ledges.reduce((best, { left, right, y }, i) => {
    const isOver = hero.x > left && hero.x < right
    const isNear = y > hero.y - 2 && y < hero.y + BELOW
    return isOver && isNear && y < (ledges[best]?.y ?? Infinity) ? i : best
  }, -1)
  return highest < 0 ? drawerUnder(tall, { hero }) : highest
}

/** The drawer that the hero stands on, or -1. */
export const drawerUnder = (tall: Tall, { hero }: Pick<Run, "hero">) => {
  if (!hero.isGrounded) return -1
  const half = hero.width / 2
  return ledgesOn(tall).findIndex(
    ({ left, right, y }, i) =>
      i < DRAWERS.length &&
      Math.abs(y - hero.y) < 2 &&
      hero.x + half > left &&
      hero.x - half < right,
  )
}

/** So near a lock somebody stands in front of it, whatever they stand on. */
const AT_LOCK = { aside: 1.6 * CELL, up: CELL }

/** The drawer of the lock that the hero stands in front of, as on his sleeve, or -1. */
const besideLock = (tall: Tall, { hero }: Pick<Run, "hero">) => {
  const at = LOCKS.find(({ storey, by, x, y }) => {
    const aside = Math.abs(x + asideAt(tall, y) - hero.x)
    const up = Math.abs(DRAWERS[by].y - hero.y)
    return storey === tall.storey && aside < AT_LOCK.aside && up < AT_LOCK.up
  })
  return at ? at.by : -1
}

/** What of him somebody stands on. A jump doesn't count as getting off. */
export const stoodOn = (tall: Tall, run: Pick<Run, "hero">) => {
  if (!run.hero.isGrounded) return tall.on
  const under = drawerUnder(tall, run)
  return under < 0 ? besideLock(tall, run) : under
}

/** Of the locks that still have to be struck now, the one that is nearest to the hero. */
export const nearestLock = (tall: Tall, { hero }: Pick<Run, "hero">) => {
  const farOf = ({ x, y }: Spot) =>
    Math.hypot(x - hero.x, y - (hero.y - hero.height / 2))
  return LOCKS.reduce(
    (best, lock, i) =>
      lock.storey === tall.storey &&
      tall.left[i] > 0 &&
      (best < 0 || farOf(lock) < farOf(LOCKS[best]))
        ? i
        : best,
    -1,
  )
}

/** The same one in peace: straight, and with each drawer open that may be. */
export const inPeace = (tall: Tall): Tall => ({
  ...ASLEEP,
  storey: tall.storey,
  left: tall.left,
  cover: tall.cover && { ...tall.cover, out: 1 },
  out: DRAWERS.map((_, i) => (isOpening(tall, i) ? 1 : 0)),
})

const OPENS = 1 / 14
const SHUTS = 1 / 4
const COVERS = 1 / 16

/** Lets his drawers open and shut, as far as they may, and his sleeve come out. */
export const moveDrawers = (tall: Tall): Tall => ({
  ...tall,
  cover: tall.cover && {
    ...tall.cover,
    out: Math.min(1, tall.cover.out + COVERS),
  },
  shut: tall.shut.map((steps) => Math.max(0, steps - 1)),
  out: tall.out.map((out, i) => {
    const isWanted = isOpening(tall, i) && tall.shut[i] === 0
    return isWanted ? Math.min(1, out + OPENS) : Math.max(0, out - SHUTS)
  }),
})
