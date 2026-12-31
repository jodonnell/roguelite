import { type Box, boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Bee } from "@/src/sim/heroes/knacks/bees/bee"
import { isWhirled } from "@/src/sim/heroes/knacks/bees/lift"
import type { Hero } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import {
  AIMS_WITHIN,
  type AnglerKnack,
  isAway,
  SPLASH,
} from "@/src/sim/heroes/knacks/angler"
import { FLIGHTS } from "@/src/sim/heroes/knacks/boat/load"
import {
  HARDENED,
  isGalloping,
  JOUST_DAMAGE,
  lanceReach,
  lanceOf,
  RIDE_DAMAGE,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import { ownStats } from "@/src/sim/heirs"
import { tellKnack } from "@/src/sim/knack"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"

/** Those whose knack moves them, so that they are only foreseen with it. */
const MOVED_BY_IT: readonly HeroName[] = ["angler", "beekeeper", "warhorse"]

/**
 * A run in the thoughts of a bot, in which nobody is but the hero. Its knack steps by
 * the true rules there, and leaves the true one as it is.
 */
export const mindOf = (run: Run, hero: Hero): Run | null => {
  if (!MOVED_BY_IT.includes(run.heir.hero) || !hero.knack) return null
  hero.knack = structuredClone(hero.knack)
  const room = run.rooms[run.at]
  const rooms: Run["rooms"] = []
  const { knack } = hero
  // Who is on the boat comes along.
  const carried = (foe: Foe) => knack.of === "angler" && isAway(knack, foe)
  rooms[run.at] = {
    ...room,
    foes: room.foes.filter(carried).map((foe) => ({ ...foe })),
    props: [],
    pieces: [],
    traps: [],
    loot: [],
  }
  const { stats } = run
  return { ...run, hero, rooms, stats: { ...stats }, events: [], shots: [] }
}

type Ride = Readonly<{ box: Box; damage: number; struck: number[] }>

/** The horse in the thoughts of a bot. */
export type Horse = Readonly<{
  /** After each step: what is on the lance, if it gallops. */
  ride: () => Ride | null
  /** How many times as strong a swing is, which may have a gallop in it. */
  edge: () => number
  /** It has ridden somebody down, or has met one with a swing. */
  hasRidden: () => void
  hasKicked: () => void
  /** The part of a hit that it feels. */
  feels: () => number
  isOver: (foe: Foe) => boolean
}>

export const horseIn = (run: Run, mind: Run | null): Horse | null => {
  const knack = mind?.hero.knack
  if (!mind || knack?.of !== "warhorse") return null
  const { hero } = mind
  const state: WarhorseKnack = knack
  const reach = lanceReach(run)
  const isRiding = () => isGalloping(state) && hero.move === "free"
  return {
    ride: () =>
      isRiding() && Math.abs(hero.vx) > run.stats.speed / state.pace
        ? {
            box: lanceOf(hero, reach),
            damage: ownStats(run).damage * RIDE_DAMAGE,
            struck: state.ridden,
          }
        : null,
    edge: () => (state.heavySwing === hero.swings ? JOUST_DAMAGE : 1),
    hasRidden() {
      state.row += 1
    },
    hasKicked() {
      if (hero.blow?.isByBody) state.kicked = hero.swings
    },
    feels: () => (isGalloping(state) ? HARDENED : 1),
    isOver: ({ id }) => state.ridden.includes(id),
  }
}

/** What a splash of the oar is worth, for the throw that comes of it. */
const FLIP_WORTH = 1.2
/** What it minds the loss of a thing that took a hit. */
const LOST_COST = 7

/** The angler in the thoughts of a bot. */
export type Boat = Readonly<{
  /** After each step: what has just been thrown at one of these, or splashed. */
  step: (foes: readonly Foe[]) => (Ride & { after: number }) | null
  /** What a hit with the oar brings, beside what it takes. */
  flips: () => number
  isUnder: () => boolean
  /** Something on the boat takes a hit. Tells what that costs. */
  shields: () => number | null
}>

export const boatIn = (run: Run, mind: Run | null): Boat | null => {
  const knack = mind?.hero.knack
  if (!mind || knack?.of !== "angler") return null
  const { hero } = mind
  const state: AnglerKnack = knack
  const { damage } = ownStats(run)
  return {
    step(foes) {
      const { x, y, facing } = hero
      if (state.sinceSurfaced === 0) {
        const { aside, high } = SPLASH
        const box = { left: x - aside, right: x + aside, top: y - high }
        const splash = { ...box, bottom: y }
        return { box: splash, damage, struck: [], after: 0 }
      }
      const [toss] = state.tosses
      if (state.sinceThrow !== 0 || !toss) return null
      const aheadOf = (foe: Foe) => (foe.x - x) * facing
      const [foe] = foes
        .filter(
          (one) =>
            !isAway(state, one) &&
            aheadOf(one) > 0 &&
            aheadOf(one) < AIMS_WITHIN,
        )
        .toSorted((a, b) => aheadOf(a) - aheadOf(b))
      if (!foe) return null
      const { vx, damage: part } = FLIGHTS[toss.look]
      const after = Math.ceil(aheadOf(foe) / vx)
      return { box: boxOf(foe), damage: damage * part, struck: [], after }
    },
    flips: () => (state.boat.length === 0 ? damage * FLIP_WORTH : 0),
    isUnder: () => state.phase === "dive",
    shields() {
      if (!state.boat.pop()) return null
      return LOST_COST
    },
  }
}

const STINGS = 8
/** A bee that is sent stings by itself, and yet not always to the end. */
const SENT_PART = 0.5
const TO_GUARD = 3

/** The bees in the thoughts of a bot. */
export type Swarm = Readonly<{
  /** After each step: what it is worth to have sent one at one of these. */
  step: (foes: readonly Foe[]) => number
  isUnder: () => boolean
  shields: () => number | null
}>

export const swarmIn = (run: Run, mind: Run | null): Swarm | null => {
  const knack = mind?.hero.knack
  if (!mind || knack?.of !== "beekeeper") return null
  const { hero } = mind
  const { bees } = knack
  const away = (bee: Bee | undefined) => {
    if (bee) Object.assign(bee, { task: "down", taskSteps: 0 })
  }
  // Nobody is there in its thoughts, so those that are out would come home.
  for (const bee of bees) {
    if (bee.task === "out" || bee.task === "sting") away(bee)
  }
  const isThere = ({ task }: Bee) => task === "home" || task === "carry"
  let strokes = hero.swings
  return {
    step(foes) {
      if (hero.swings === strokes) return 0
      strokes = hero.swings
      const isAhead = foes.some(({ x }) => (x - hero.x) * hero.facing > 0)
      const next = bees.find(isThere)
      if (!isAhead || !next) return -0.5
      away(next)
      return run.stats.beeDamage * STINGS * SENT_PART
    },
    isUnder: () => isWhirled(knack),
    shields() {
      const there = bees.filter(isThere)
      if (there.length < TO_GUARD) return null
      there.slice(0, TO_GUARD).forEach(away)
      return LOST_COST
    },
  }
}

export const thinkOn = (mind: Run | null) => {
  if (!mind) return
  tellKnack(mind, "after")
  mind.events = []
  mind.step += 1
}

/** What it moves by in its thoughts, which a knack may change. */
export const statsIn = (run: Run, mind: Run | null): Stats =>
  mind?.stats ?? run.stats
