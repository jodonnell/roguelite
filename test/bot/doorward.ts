import { type Box, boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import {
  CREAK_STEPS,
  SLAM_DAMAGE,
  SLAM_REACH,
  slamBox,
} from "@/src/sim/heroes/knacks/door/slam"
import { isKeptOut } from "@/src/sim/heroes/knacks/door/keepOut"
import { MOST_TURNS } from "@/src/sim/heroes/knacks/door/wind"
import { COME_DAMAGE, comeBox } from "@/src/sim/heroes/knacks/door/come"
import { bowlBox } from "@/src/sim/heroes/knacks/door/ride"
import {
  type DoorwardKnack,
  isDoorInHand,
} from "@/src/sim/heroes/knacks/door/door"
import { burstBox, burstDamage } from "@/src/sim/heroes/knacks/doorward"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { plan, type Plan } from "./plan"

/** Whether it fights with a door that stands somewhere. */
const standingDoor = (run: Run, hero: Hero = run.hero) =>
  hero.knack?.of === "doorward" ? hero.knack.door : null

type Hit = Readonly<{
  box: Box
  damage: number
  struck: number[]
  isMighty: boolean
}>
type Place = Readonly<{ x: number; y: number }>
type HitsWith = (hit: Hit) => boolean

/** The door in the thoughts of a bot, which steps there by the true rules. */
export type Ward = Readonly<{
  /** After each step, before the knack has had its last word in it. */
  step: (hits: HitsWith, slammed: (door: Place) => void) => void
  /** His back is a door, unless he swings it. */
  isCovered: (x: number) => boolean
  /** Whether the door stops this, or lets it in to fly on behind him. */
  parries: (shot: Shot) => boolean
  /** What it is worth to have wound it up so far, and what it costs to be without it. */
  promise: () => number
}>

const TURN_WORTH = 2
/** Without it his back is open, and so he doesn't stay out for nothing. */
const BARE_COST = 6

export const wardIn = (run: Run, mind: Run | null): Ward | null => {
  const knack = mind?.hero.knack
  if (!mind || knack?.of !== "doorward") return null
  const { hero, stats } = mind
  const state: DoorwardKnack = knack
  // He knows what he is without it by the very stats that were changed.
  if (state.door && state.door.stats === run.stats) state.door.stats = stats
  const wind = () => {
    const { door } = state
    if (door) door.turns = Math.min(MOST_TURNS, door.turns + 1)
  }
  let ridden: number[] = []
  return {
    step(hits, slammed) {
      for (const event of mind.events) {
        if (event.type !== "knack" || !event.what.startsWith("burst")) continue
        const turns = Number(event.what.split(" ")[1])
        hits({
          box: burstBox(event, turns, hero.height),
          damage: burstDamage(stats, turns),
          struck: [],
          isMighty: turns === MOST_TURNS,
        })
      }
      const { ride, door } = state
      if (ride) {
        const how = { damage: stats.doorDamage, isMighty: false }
        hits({ box: bowlBox(hero, ride.way), struck: ridden, ...how })
      } else ridden = []
      const comes = door?.comes
      if (comes) {
        const damage = stats.doorDamage * COME_DAMAGE
        const how = { damage, struck: comes.struck, isMighty: false }
        if (hits({ box: comeBox(mind, door), ...how })) wind()
      }
      const slam = door?.slam
      if (!slam || slam.steps + 1 !== CREAK_STEPS) return
      const damage = stats.doorDamage * SLAM_DAMAGE
      const how = { damage, struck: slam.struck, isMighty: false }
      slammed(door)
      if (hits({ box: slamBox(door), ...how })) wind()
    },
    isCovered(x) {
      const isSwung = hero.move === "swing" && isDoorInHand(run, state)
      return !state.door && !isSwung && (x - hero.x) * hero.facing < 0
    },
    parries(shot) {
      const { door } = state
      if (door) return isKeptOut(run, door, shot)
      const box = boxOf(shot)
      const at = hero.moveSteps + 1 - stats.windup
      if (hero.move !== "swing" || at < -1 || at >= stats.active) return false
      const far = (shot.x - hero.x) * hero.facing
      const isLevel = box.bottom > hero.y - hero.height && box.top < hero.y
      return isLevel && far > 0 && far < stats.reach
    },
    promise: () =>
      (state.door ? -BARE_COST : 0) +
      Math.min(3, state.door?.turns ?? 0) * TURN_WORTH,
  }
}

/** So many steps after he has set it down he walks off, and slams it. */
const SLAMS_AT = [14, 24]
const SIDES = [1, -1]
const setting = [1, -1, 0].flatMap((way) => [
  plan({ way, castAt: 0, castFor: 2 }),
  plan({ way, castAt: 6, castFor: 2 }),
  ...SLAMS_AT.map((attackAt) => plan({ way, castAt: 0, castFor: 2, attackAt })),
  // Out of it, and a blow at once.
  plan({ way, castAt: 0, castFor: 2, attackAt: 4 }),
  plan({ way, jumpAt: 0, castAt: 10, castFor: 2 }),
])
/** He holds his key until it has come to him, and slams it just as something flies at it. */
const calling = [1, -1, 0].flatMap((way) => [
  plan({ way, attackAt: 0, attackFor: 50 }),
  plan({ way, jumpAt: 0, attackAt: 0, attackFor: 50 }),
  plan({ way, attackAt: 0, attackFor: 26 }),
  plan({ way, attackAt: 5 }),
  plan({ way, attackAt: 12 }),
])
/** He rides it as far as he likes, and out of the way of what comes from ahead. */
const riding = SIDES.flatMap((way) => [
  plan({ way, dashAt: 0, dashFor: 46 }),
  plan({ way, dashAt: 0, dashFor: 20 }),
  plan({ way, jumpAt: 0, dashAt: 8, dashFor: 30 }),
  plan({ way, dashAt: 0, dashFor: 40, jumpAt: 16 }),
  plan({ way, dashAt: 0, dashFor: 40, attackAt: 12 }),
])
export const wardOnGround: readonly Plan[] = [...setting, ...calling, ...riding]
export const wardInAir: readonly Plan[] = [
  ...[...setting, ...calling].filter(({ jumpAt }) => jumpAt !== 0),
  ...SIDES.map((way) => plan({ way, dashAt: 0, dashFor: 30 })),
]

type Spot = Readonly<{ x: number; y: number; rise: number }>

/** He waits behind his door for whoever comes after him, as the bait. */
export const spotsBehindDoor = (
  run: Run,
  spots: readonly Spot[],
  box: Box,
): Map<number, number> => {
  const found = new Map<number, number>()
  const door = standingDoor(run)
  if (!door) return found
  const way = (box.left + box.right) / 2 < door.x ? 1 : -1
  spots.forEach(({ x, y }, spot) => {
    const past = (x - door.x) * way
    if (past < SLAM_REACH || past > SLAM_REACH + 4 * CELL) return
    if (Math.abs(y - door.y) > 3 * CELL) return
    found.set(spot, Math.abs(past - SLAM_REACH - CELL) / 20)
  })
  return found
}

/** So near to a door somebody is soon led to it. */
const LED_WITHIN = 420

/** Whether the door stands where this one is, so that it is worth waiting there. */
export const isAtDoor = (run: Run, { left, right }: Box): boolean => {
  const door = standingDoor(run)
  return !!door && Math.abs((left + right) / 2 - door.x) < LED_WITHIN
}
