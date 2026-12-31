import type { Box, Direction } from "./body"
import type { Hero } from "./hero"
import { statsOf } from "./heirs"
import type { Run } from "./state"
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
  /** Which key he holds to keep it turning. */
  key: "attack" | "spell"
  /** How far from his feet the tip is of what he has found, or null for his stone. */
  tip: number | null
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

/** What it goes round, from his feet, and how far from there his hands are. */
const HAND = { x: 8, y: -58 }
const HELD = 14
/**
 * How far from there the middle of the stone is, then from that to its edge, and
 * how far out it hits.
 */
const STONE = { rod: 102, edge: 35, hits: 44 }
/** The end of what he has found is not as large. */
const END = { edge: 20, hits: 30 }
/** One that is thrown reaches far, but isn't longer for that. */
const THROWN_TIP = 105
/** What is longer than the stone hits less hard, as it gets more. */
const OWN_TIP = HAND.x + STONE.rod + STONE.hits

const sizeOf = ({ tip }: Pick<Turning, "tip">) =>
  tip === null ? STONE : { ...END, rod: tip - HAND.x - END.edge }

/** Whether to hold the attack on means nothing else with this weapon. */
export const isFreeToHold = (stats: Stats): boolean =>
  !stats.repeats &&
  !stats.isThrown &&
  stats.chargeSteps === 0 &&
  stats.vault === 0

/** What he is by himself, whatever he has found. */
export const ownStats = ({ weapon, stats, heir, levels }: Run): Stats =>
  weapon ? statsOf(heir, levels) : stats

const mix = (light: number, heavy: number, part: number) =>
  light + (heavy - light) * part

export const heftOf = (turning: Turning | null): number =>
  turning ? Math.min(1, turning.steps / HEAVY_STEPS) : 0

export const byHeft = (
  { light, heavy }: Readonly<{ light: number; heavy: number }>,
  turning: Turning,
) => mix(light, heavy, heftOf(turning))

/** It goes on the way that the blow before it went. */
export const startTurning = (
  { hero: { swings }, weapon, stats }: Run,
  key: Turning["key"],
): Turning => ({
  steps: 0,
  angle: FLUNG,
  spin: swings % 2 === 1 ? 1 : -1,
  leftOfRound: ROUND,
  isLetGo: false,
  key,
  tip: weapon ? (stats.isThrown ? THROWN_TIP : stats.reach) : null,
  hauled: null,
})

type Place = Readonly<{ x: number; y: number }>

/**
 * His hand and the middle of the stone, or the end of what else he turns, and how
 * large that is. Over the ground it swings nearer to him.
 */
export const stoneAt = (
  { x, y, facing, isGrounded }: Pick<Hero, "x" | "y" | "facing" | "isGrounded">,
  turning: Pick<Turning, "angle" | "tip">,
): Readonly<{ hand: Place; stone: Place; edge: number }> => {
  const { rod, edge } = sizeOf(turning)
  const [across, down] = [Math.cos(turning.angle), Math.sin(turning.angle)]
  const deep = HAND.y + down * (rod + edge)
  const long = isGrounded && deep > 0 ? -HAND.y / (down * (rod + edge)) : 1
  const place = (far: number) => ({
    x: x + facing * (HAND.x + across * far),
    y: y + HAND.y + down * far,
  })
  return { hand: place(HELD), stone: place(rod * long), edge }
}

/** Where it hits now: the stone by itself, and all else along the whole of it. */
export const stoneBoxes = (hero: Hero, turning: Turning): Box[] => {
  const { hits, rod } = sizeOf(turning)
  const { hand, stone } = stoneAt(hero, turning)
  const count = turning.tip === null ? 1 : Math.ceil(rod / (hits * 2))
  return Array.from({ length: count }, (_, i) => {
    const x = stone.x + ((hand.x - stone.x) * i) / count
    const y = stone.y + ((hand.y - stone.y) * i) / count
    return { left: x - hits, right: x + hits, top: y - hits, bottom: y + hits }
  })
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
  damage *
  Math.min(1, OWN_TIP / (turning.tip ?? OWN_TIP)) *
  byHeft(turning.hauled === null ? HITS : HAULS, turning)
