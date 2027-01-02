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
 * What leaves him open for a while, besides lying on his back: coming down on his feet,
 * from a jump of his own or from a hop that was too small to turn him over, and a little one that somebody has sent home to him.
 */
export const DISTRACTED = { reels: 70, hugs: 84 } as const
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
  /** How high the scales have thrown him, or 0 if he went up by himself. */
  height: number
  /** How often he still does again what he does now. */
  left: number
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
/** He is only met by it if it was so strong: no little hop throws up what weighs a hundred. */
export const MEET_FORCE = 170

const MIDDLE = SCREEN_WIDTH / 2

export const flip = (side: Direction): Direction => (side > 0 ? -1 : 1)

export const scalesIn = ({ rooms, at }: Run): Piece | undefined =>
  rooms[at].pieces.find(({ kind }) => kind === "greatScales")

export const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "hundredwight")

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
    top: foe.y,
    came: 0,
  }

export const setHeft = (foe: Foe, change: Partial<Heft>) => {
  foe.heft = { ...heftOf(foe), ...change }
}

/** He sits, stands or lies in his pan. */
export const isIn = (foe: Foe, side: Direction) => {
  const { side: his, isUp } = heftOf(foe)
  return !isUp && his === side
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
  const { isUp, side } = heftOf(him)
  const isAway = isUp && him.attack !== "thrown"
  return isAway && vx === flip(side) && vy >= MEET_FORCE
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
