import type { Box, Direction } from "./body"
import type { Hero } from "./hero"
import type { Stats } from "./stats"

/*
 * The miller's stone, as it goes round and round him. The longer it turns the
 * heavier it gets: it hits harder, and is harder to steer and to stop.
 */

export type Turning = {
  /** For how many steps it has turned. */
  steps: number
  /** Which way the stone is from his hand: 0 is ahead, and more is down. */
  angle: number
  /** Which way it goes round: on from the blow that it began with. */
  spin: Direction
  /** How far it still has to go until it has gone round him once more. */
  leftOfRound: number
  /** He has let it go, and it still has some way to go. */
  isLetGo: boolean
  /** Steps since it flew out ahead of him, once he has let it go. */
  hauled: number | null
}

const ROUND = Math.PI * 2
/** After so many steps it weighs all that it can. */
const HEAVY_STEPS = 150
/** From here on not even a hit stops it. */
export const HEAVY = 0.6
/** How far it turns in a step, light and heavy, and when it is let go. */
const TURN = { light: 0.2, heavy: 0.32 }
const LET_GO_TURN = 0.55
/** Where it flies out: ahead, and a little up. */
const AHEAD = -0.15
/** For so long it flies out, and then it drags him along. */
const HAUL_STEPS = 8
const DRAG_STEPS = { light: 4, heavy: 36 }

/** His hand, from his feet, and the way from there to the middle of the stone. */
const HAND = { x: 8, y: -58 }
const ROD = 102
/** From the middle of the stone to its edge, and how far out it hits. */
const STONE = 35
const STONE_HITS = 44

const mix = (light: number, heavy: number, part: number) =>
  light + (heavy - light) * part

export const heftOf = (turning: Turning | null): number =>
  turning ? Math.min(1, turning.steps / HEAVY_STEPS) : 0

export const byHeft = (
  { light, heavy }: Readonly<{ light: number; heavy: number }>,
  turning: Turning,
) => mix(light, heavy, heftOf(turning))

/** It goes on the way that the blow before it went. */
export const startTurning = ({ swings }: Hero): Turning => ({
  steps: 0,
  angle: AHEAD,
  spin: swings % 2 === 1 ? 1 : -1,
  leftOfRound: ROUND,
  isLetGo: false,
  hauled: null,
})

/** Where the stone hits now. Over the ground it swings nearer to him. */
export const stoneBox = (hero: Hero, { angle }: Turning): Box => {
  const [across, down] = [Math.cos(angle), Math.sin(angle)]
  const deep = HAND.y + down * (ROD + STONE)
  const isStopped = hero.isGrounded && deep > 0
  const long = isStopped ? -HAND.y / (down * (ROD + STONE)) : 1
  const x = hero.x + hero.facing * (HAND.x + across * ROD * long)
  const y = hero.y + HAND.y + down * ROD * long
  return {
    left: x - STONE_HITS,
    right: x + STONE_HITS,
    top: y - STONE_HITS,
    bottom: y + STONE_HITS,
  }
}

/** Turns it on. Tells whether it has gone round him once more. */
export const turnOn = (turning: Turning): boolean => {
  if (!turning.isLetGo) turning.steps += 1
  const by = turning.isLetGo ? LET_GO_TURN : byHeft(TURN, turning)
  turning.angle += by * turning.spin
  turning.leftOfRound -= by
  if (turning.leftOfRound > 0) return false
  turning.leftOfRound += ROUND
  return true
}

/** Whether a stone that was let go comes by ahead of him now, and flies out. */
export const isAhead = ({ angle, spin }: Turning): boolean => {
  const past = (((angle - AHEAD) * spin) % ROUND) + ROUND
  return past % ROUND < LET_GO_TURN
}

/** Whether it lies still at last, and he has his hands free. */
export const isDone = (turning: Turning): boolean =>
  turning.hauled !== null &&
  turning.hauled >= HAUL_STEPS + byHeft(DRAG_STEPS, turning)

const HITS = { light: 0.3, heavy: 0.65 }
const HAULS = { light: 0.7, heavy: 1.7 }

/** What it takes from a foe as it goes round, and as it flies out. */
export const turnDamage = (turning: Turning, { damage }: Stats) =>
  damage * byHeft(turning.hauled === null ? HITS : HAULS, turning)
