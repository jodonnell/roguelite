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
export const FLUNG = -0.15
const GROUND = 0.22
/** For so long it flies out, and then it drags him along. */
const HAUL_STEPS = 8
const DRAG_STEPS = { light: 4, heavy: 36 }

/** What it goes round, from his feet, and how far from there its middle is. */
const HAND = { x: 8, y: -58 }
const ROD = 102
/** How far away from it he holds the stick, as he does without the turning. */
const HELD = 88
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
  angle: FLUNG,
  spin: swings % 2 === 1 ? 1 : -1,
  leftOfRound: ROUND,
  isLetGo: false,
  hauled: null,
})

type Place = Readonly<{ x: number; y: number }>

/**
 * His hand and the middle of the stone, when it is at some angle. Over the ground
 * the stone swings nearer to him.
 */
export const stoneAt = (
  { x, y, facing, isGrounded }: Pick<Hero, "x" | "y" | "facing" | "isGrounded">,
  angle: number,
): Readonly<{ hand: Place; stone: Place }> => {
  const [across, down] = [Math.cos(angle), Math.sin(angle)]
  const deep = HAND.y + down * (ROD + STONE)
  const long = isGrounded && deep > 0 ? -HAND.y / (down * (ROD + STONE)) : 1
  const place = (far: number) => ({
    x: x + facing * (HAND.x + across * far),
    y: y + HAND.y + down * far,
  })
  return { hand: place(ROD - HELD), stone: place(ROD * long) }
}

/** Where the stone hits now. */
export const stoneBox = (hero: Hero, { angle }: Turning): Box => {
  const { x, y } = stoneAt(hero, angle).stone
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
  const past = (((angle - FLUNG) * spin) % ROUND) + ROUND
  return past % ROUND < LET_GO_TURN
}

/** Once it has flown out, it sinks to the ground, and is dragged along there. */
export const sink = (turning: Turning) => {
  turning.hauled = (turning.hauled ?? 0) + 1
  if (turning.hauled > HAUL_STEPS / 2) {
    turning.angle += (GROUND - turning.angle) * 0.2
  }
}

/** Whether it lies still at last, and he has his hands free. */
export const isDone = (turning: Turning): boolean =>
  turning.hauled !== null &&
  turning.hauled >= HAUL_STEPS + byHeft(DRAG_STEPS, turning)

/** How far to both sides it is felt when he comes down with it. */
export const THUMP_REACH = 110

const HITS = { light: 0.34, heavy: 0.64 }
const HAULS = { light: 0.6, heavy: 1.45 }

/** What it takes from a foe as it goes round, and as it flies out. */
export const turnDamage = (turning: Turning, { damage }: Stats) =>
  damage * byHeft(turning.hauled === null ? HITS : HAULS, turning)
