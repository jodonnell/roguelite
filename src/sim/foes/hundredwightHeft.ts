import type { Direction } from "@/src/sim/body"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import type { Idea } from "./hundredwightAgain"

/*
 * The great scales, and who is in them: what the Hundredwight and his furniture both
 * have to know. The scales themselves are in `furniture/greatScales.ts`.
 */

/** So long he sits there and looks at the other pan, if nobody comes near. */
export const WAKE_STEPS = 190

/**
 * How long he lies on his back. Whoever stands in the other pan is thrown up as he comes
 * down, and has the time to come over to him and strike.
 */
export const OVER_STEPS = 100

/**
 * What leaves him open for a while, besides lying on his back: he is out of breath after
 * a row of attacks, somebody has sent a little one home to him, or he has come down
 * beside the scales, and stands in the floor up to his belly.
 */
export const DISTRACTED = { spent: 80, hugs: 84, stuck: 110 } as const
export const isDistraction = (
  attack: string,
): attack is keyof typeof DISTRACTED => attack in DISTRACTED
export const isDistracted = ({ attack }: Foe) => isDistraction(attack)

/** What he keeps in mind. */
export type Heft = Readonly<{
  /** The pan that he is in, or that he comes down in: the left one, or the right. */
  side: Direction
  isUp: boolean
  /** As soon as his pan is down on the floor, that shakes. */
  shakes: boolean
  /** How he flies, whatever hits him meanwhile. */
  vx: number
  vy: number
  /** The highest place that he has been at since he left his pan. */
  from: number
  /** How high the scales have thrown him, or 0 if he wasn't thrown. */
  height: number
  /** How often he still does again what he does now. */
  left: number
  /** What he does next, until he is out of breath. */
  row: readonly string[]
  /** The row that he did last, by its number, or -1. */
  last: number
  /** How far he rocks from blows in a row, from 0 to 1. At 1 he tips over. */
  rocks: number
  /** His health as he last looked, and for how long no blow has come. */
  had: number
  quiet: number
  /** Where he is on the floor or over it, if that is beside the scales. */
  beside: number | null
  /** The highest place that the hero has been at since it last went up. */
  top: number
  /** Where the hero came in. */
  came: number
  /** What he has thought of since he was beaten: see `hundredwightAgain.ts`. */
  idea?: Idea
  /** His ring is out in the hall. */
  isBare?: boolean
}>

/** From the middle of the room to that of each pan, and half as wide as one is. */
export const PAN_ASIDE = 4.5 * CELL
export const PAN_HALF = 3.5 * CELL
/** So far a pan goes up and down from where both are level. */
export const TRAVEL = 2.5 * CELL
/** This much of the way it goes in a step as something comes down in it. */
export const SLAM_SPEED = 0.3
/**
 * So long it stays down after that. Meanwhile the other hangs high, and throws up again
 * who comes down in it.
 */
const HOLD_STEPS = 26

const MIDDLE = SCREEN_WIDTH / 2

export const flip = (side: Direction): Direction => (side > 0 ? -1 : 1)

export const scalesIn = ({ rooms, at }: Run): Piece | undefined =>
  rooms[at].pieces.find(({ kind }) => kind === "greatScales")

export const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "hundredwight")

/** Whoever stands further from the middle than this is beside the scales. */
const SCALES_END = PAN_ASIDE + PAN_HALF + CELL / 2
/** There he comes down so far from the middle, as neither the wall nor the pan is there. */
const BESIDE = { least: 9.7 * CELL, most: 12 * CELL } as const

/** Where beside the scales he would come down on somebody there, or null if it is in a pan. */
export const besideAt = (x: number): number | null => {
  const aside = Math.abs(x - MIDDLE)
  if (aside < SCALES_END) return null
  const far = Math.max(BESIDE.least, Math.min(BESIDE.most, aside))
  return MIDDLE + sideOf(x) * far
}

/** The middle of a pan. Without any scales he stays where he belongs. */
export const panX = (scales: Piece | undefined, side: Direction, foe?: Foe) =>
  scales || !foe ? MIDDLE + side * PAN_ASIDE : foe.homeX

/** How high a pan hangs. The scales are turned from -1 to 1, where the right is down. */
export const panY = ({ homeY, turn }: Piece, side: Direction) =>
  homeY - TRAVEL + side * turn * TRAVEL

export const isOver = (x: number, side: Direction, more = 0) =>
  Math.abs(x - MIDDLE - side * PAN_ASIDE) < PAN_HALF + more

/** The pan that somebody is in or over, or nearest to. */
export const sideOf = (x: number): Direction => (x < MIDDLE ? -1 : 1)

export const heftOf = (foe: Foe): Heft =>
  foe.heft ?? {
    side: 1,
    isUp: false,
    shakes: false,
    vx: 0,
    vy: 0,
    from: foe.y,
    height: 0,
    left: 0,
    row: [],
    last: -1,
    rocks: 0,
    had: foe.health,
    quiet: 0,
    beside: null,
    top: foe.y,
    came: 0,
  }

export const setHeft = (foe: Foe, change: Partial<Heft>) => {
  foe.heft = { ...heftOf(foe), ...change }
}

/** He sits, stands or lies in his pan. */
export const isIn = (foe: Foe, side: Direction) => {
  const { side: his, isUp, beside } = heftOf(foe)
  return !isUp && beside === null && his === side
}

/** He holds on to the chains until he jumps. For anything else he needs his hands. */
const JUMPS: readonly string[] = ["heave", "leap", "hang"]
/** Whether both of his hands are at the chains. Else the other pan throws him up. */
export const isHoldingOn = (foe: Foe) =>
  !heftOf(foe).isUp && (foe.mood === "idle" || JUMPS.includes(foe.attack))

/** Whether somebody who comes down in this pan now throws him up, or has him met. */
export const isWorthIt = (foe: Foe, side: Direction) => {
  if (foe.safeSteps > 0 || foe.attack === "over" || foe.attack === "thrown")
    return false
  const { isUp, side: his, beside } = heftOf(foe)
  if (beside !== null || his === side) return false
  return isUp || !isHoldingOn(foe)
}

/**
 * Whether the scales are still held as somebody has struck them. If he was in the air
 * then, they wait for him: his pan hangs high until he comes down on it.
 */
export const isHeld = (scales: Piece, him: Foe | undefined) => {
  if (scales.vx === 0) return false
  if (scales.steps <= HOLD_STEPS) return true
  return !!him && isMeeting(scales, him)
}

/** Whether his pan is on its way up, or waits for him up there, as he is in the air. */
export const isMeeting = ({ vx, vy }: Piece, him: Foe) => {
  const { isUp, side, beside } = heftOf(him)
  const isAway = isUp && beside === null && him.attack !== "thrown"
  return isAway && vx === flip(side) && vy > 0
}

/** The little weights that lie in a pan. */
export const ouncesIn = ({ shots }: Run, side: Direction) =>
  shots.filter(
    ({ look, isDown, x }) => look === "ounce" && isDown && isOver(x, side),
  )

/** Something comes down in a pan, and throws up the other. */
export const slam = (scales: Piece, side: Direction, force = 0) => {
  scales.vx = side
  scales.steps = 0
  scales.vy = force
}
