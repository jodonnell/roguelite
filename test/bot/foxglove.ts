import { type Box, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { type Hero, swingPhase } from "@/src/sim/hero"
import {
  type Bolt,
  boxOfBolt,
  feed,
  flyBolt,
  powerOfBolt,
} from "@/src/sim/heroes/knacks/garden/bolts"
import { boxOfFlower } from "@/src/sim/heroes/knacks/garden/flower"
import { allStyles } from "@/src/sim/heroes/styles"
import type { Run } from "@/src/sim/state"
import { type Plan, plan } from "./plan"

/** So far she would like to be from whoever she throws light at, at the least. */
const APART = 5 * CELL
const FARTHEST = 9 * CELL
/** What it is worth to have a flower where light will go through it. */
const PLANT_WORTH = 3.5
/** About so far a seed gets that she throws ahead. */
const SEED_WAY = 5 * CELL

type Hit = Readonly<{
  box: Box
  damage: number
  struck: number[]
  /** Whether it throws a foe out of what it does. */
  stops: boolean
  isPiercing: boolean
}>

/** The lights that a bot throws in its thoughts, by the rules themselves. */
type Caster = Readonly<{
  /** After each step of hers. `hit` tells whether anything was hit. */
  step: (foes: readonly Foe[], hit: (what: Hit) => boolean) => void
  fly: (hit: (what: Hit) => boolean) => void
  isFlying: () => boolean
}>

/** Gives the hero of a thought a lantern of its own, which it can throw from. */
export const lightsIn = (run: Run, hero: Hero): Caster | null => {
  const { stats } = run
  const { knack } = hero
  if (stats.ownAttack !== "foxglove" || knack?.of !== "foxglove") return null
  const garden = { ...knack, bolts: [] as Bolt[] }
  hero.knack = garden
  const room = run.rooms[run.at]
  let hasThrown = swingPhase(hero, stats) !== "windup"
  const fly: Caster["fly"] = (hit) => {
    garden.bolts = garden.bolts.flatMap((bolt) => {
      if (!flyBolt(bolt, room.grid)) return []
      const bolts = feed(bolt, garden.flowers, stats.reach)?.bolts ?? [bolt]
      return bolts.filter((one) => {
        const { struck, isFull } = one
        const isPiercing = isFull && one.fed.length > 0
        const what = {
          box: boxOfBolt(one),
          damage: powerOfBolt(one),
          struck,
          stops: isFull,
          isPiercing,
        }
        return !hit(what) || isFull
      })
    })
  }
  return {
    step(foes, hit) {
      const isOut = swingPhase(hero, stats) === "active"
      if (isOut && !hasThrown) {
        const rooms = [...run.rooms]
        rooms[run.at] = { ...room, foes: [...foes] }
        const thought = { ...run, rooms, hero, events: [] }
        allStyles().foxglove?.attack?.strike?.(thought)
      }
      hasThrown = isOut
      fly(hit)
    },
    fly,
    isFlying: () => garden.bolts.length > 0,
  }
}

/** Whether nothing solid is between these two. */
const isInSight = (
  { rooms, at }: Run,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
) => {
  const looks = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 40)
  return Array.from({ length: looks }, (_, i) => i / looks).every(
    (part) =>
      !isStoneAt(
        rooms[at].grid,
        from.x + (to.x - from.x) * part,
        from.y + (to.y - from.y) * part,
      ),
  )
}

/** Light that goes down gets less far to the side. */
const SLANTS = 0.8

/** So near is somebody whose attack she would rather not wait for. */
const TOO_NEAR = 520
/** To change places she holds the key at once, or only as the blow comes. */
const LEAVES = [1, -1].flatMap((way) =>
  [0, 9].map((castAt) => plan({ way, castAt, castFor: 15 })),
)

/**
 * What somebody who knows her thinks of by themselves whenever they are attacked: to
 * change places, and leave an open hand there.
 */
export const leavingsIn = ({ hero, rooms, at }: Run): readonly Plan[] => {
  const { knack } = hero
  if (knack?.of !== "foxglove") return []
  if (knack.flowers.length === 0 || knack.swapRest > 0) return []
  const isAttacked = rooms[at].foes.some(
    ({ mood, x }) =>
      (mood === "windup" || mood === "strike") &&
      Math.abs(x - hero.x) < TOO_NEAR,
  )
  return isAttacked ? LEAVES : []
}

type Spot = Readonly<{ x: number; y: number; rise: number }>

/** From which spots light gets at a box, and how long that takes about. */
export const spotsToCastFrom = (
  run: Run,
  spots: readonly Spot[],
  box: Box,
  farthest = FARTHEST,
): Map<number, number> => {
  const found = new Map<number, number>()
  const to = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }
  const half = run.hero.height / 2
  spots.forEach(({ x, y, rise }, spot) => {
    const aside = Math.max(box.left - x, x - box.right, 0)
    if (aside > farthest) return
    // Level with it, or in a jump, or from right above, or slanting over an edge.
    const over = y - half - box.bottom
    const under = box.top - (y - half)
    const isSlanting = Math.abs(over - aside) < CELL
    const isBelow =
      (aside < CELL || isSlanting) && over > 0 && over < farthest * SLANTS
    if (under > 14 || (over > Math.max(0, rise) + 14 && !isBelow)) return
    const at = Math.min(y - half, Math.max(to.y, y - half - rise))
    const from = isBelow ? { x, y: y - half } : { x, y: at }
    if (!isInSight(run, from, isBelow ? to : { x: to.x, y: at })) return
    const apart = Math.min(APART, farthest / 3)
    const crowding = Math.max(0, apart - aside) / 14
    const steps = crowding + aside / 40 + (over > 14 ? 14 : 0)
    found.set(spot, steps)
  })
  return found
}

/** What a seed that is thrown now would bring, as a player guesses it. */
export const plantWorth = (
  run: Run,
  hero: Hero,
  foes: readonly Foe[] = [],
): number => {
  const { knack, x, y, facing } = hero
  if (knack?.of !== "foxglove" || foes.length === 0) return 0
  if (knack.rest > 0 || knack.seeds.length > 0) return -1
  const at = x + facing * SEED_WAY
  const isUseful = foes.some(
    (foe) => (foe.x - x) * facing > SEED_WAY * 0.6 && Math.abs(foe.y - y) < 180,
  )
  if (!isUseful || !hero.isGrounded) return -1
  if (!isInSight(run, { x, y: y - 60 }, { x: at, y: y - 60 })) return -1
  const way: Box = {
    left: Math.min(x, x + facing * FARTHEST),
    right: Math.max(x, x + facing * FARTHEST),
    top: y - 80,
    bottom: y - 40,
  }
  const isThere = knack.flowers.some((one) => overlaps(way, boxOfFlower(one)))
  return isThere ? -1 : PLANT_WORTH
}
