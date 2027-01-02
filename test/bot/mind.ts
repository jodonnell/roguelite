import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  type Bee,
  hasHoney,
  HEARS,
  HONEY_STEPS,
  HONEYED,
} from "@/src/sim/heroes/knacks/bees/bee"
import {
  aimOf,
  inDipperReach,
  pointedAt,
} from "@/src/sim/heroes/knacks/bees/order"
import { BEES_TO_GUARD, settledIn } from "@/src/sim/heroes/knacks/bees/guard"
import { isWhirled } from "@/src/sim/heroes/knacks/bees/lift"
import type { Hero } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import {
  AIMS_WITHIN,
  ANSWER_PART,
  type AnglerKnack,
  isAway,
  LANDS_AFTER,
  nextUp,
  HEFTS,
  hopsOf,
  SPLASH,
  staysOn,
  MOST_ON_BOAT,
} from "@/src/sim/heroes/knacks/angler"
import { fishUp, FLIGHTS } from "@/src/sim/heroes/knacks/boat/load"
import {
  HARDENED,
  isAtFullTilt,
  isGalloping,
  JOUST_DAMAGE,
  hoovesAs,
  hoovesOf,
  lanceReach,
  LEAP_DAMAGE,
  LEAP_SAFE_STEPS,
  lanceOf,
  rideDamage,
  STAMP_AT,
  STAMP_DAMAGE,
  stampOf,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import { ownStats } from "@/src/sim/heirs"
import { tellKnack } from "@/src/sim/knack"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { clone } from "./clone"

/** Those whose knack moves them, so that they are only foreseen with it. */
const MOVED_BY_IT: readonly HeroName[] = [
  "angler",
  "beekeeper",
  "doorward",
  "warhorse",
]

/**
 * A run in the thoughts of a bot, in which nobody is but the hero. Its knack steps by
 * the true rules there, and leaves the true one as it is.
 */
export const mindOf = (run: Run, hero: Hero): Run | null => {
  if (!MOVED_BY_IT.includes(run.heir.hero) || !hero.knack) return null
  hero.knack = clone(hero.knack)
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
    fallen: [],
  }
  const { stats, tricks, gear, finds } = run
  return {
    ...run,
    hero,
    rooms,
    stats: { ...stats },
    events: [],
    shots: [],
    // These two are of no room, and aren't beaten by what is only thought of.
    lucky: null,
    hunter: null,
    // Whoever is thrown there may fall by it, and all of these hear of that.
    tricks: clone(tricks),
    gear: clone(gear),
    finds: clone(finds),
  }
}

type Ride = Readonly<{
  box: Box
  damage: number
  struck: number[]
  isMighty?: boolean
}>

/** Both are open then, and it can turn round and come back. */
const KNOCK_WORTH = 60

/** The horse in the thoughts of a bot. */
export type Horse = Readonly<{
  /** After each step: what is on the lance, if it gallops. */
  ride: () => Ride | null
  /** After each step: whom of these its hooves get in a leap. */
  leap: (foes: readonly Foe[]) => (Ride & { how: "plunge" | "knack" }) | null
  /** How many times as strong a swing is, which may have a gallop in it. */
  edge: () => number
  /** It has ridden somebody down, or has met one with a swing. */
  hasRidden: (foes: readonly Foe[]) => void
  /** What it is worth that two lords have just had their heads knocked together. */
  knocks: (foes: readonly Foe[]) => number
  hasKicked: () => void
  hasLeapt: (whom: readonly number[]) => void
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
  let ridden = state.ridden.length
  // Those that it has ridden down before have had it already.
  let hasKnocked = ridden > 1
  return {
    ride: () =>
      isRiding() && Math.abs(hero.vx) > run.stats.speed / state.pace
        ? {
            box: lanceOf(hero, reach),
            damage: rideDamage(state, run),
            struck: state.ridden,
            isMighty: isAtFullTilt(state),
          }
        : null,
    leap(foes) {
      if (state.phase === "stamp" && state.steps === STAMP_AT) {
        const damage = ownStats(run).damage * STAMP_DAMAGE
        return { box: stampOf(hero), damage, struck: [], how: "knack" }
      }
      if (hero.isGrounded) {
        state.leapt = []
        return null
      }
      if (hero.move !== "free" && hero.move !== "swing") return null
      const beside = foes.filter(
        (foe) => !kindOf(foe.kind).isHollow && foe.y - foe.height < hero.y - 10,
      )
      return {
        box: hoovesOf(hero),
        damage: ownStats(run).damage * LEAP_DAMAGE,
        struck: [...state.leapt, ...beside.map(({ id }) => id)],
        how: hoovesAs(foes, state.leapt),
      }
    },
    edge: () => (state.heavySwing === hero.swings ? JOUST_DAMAGE : 1),
    hasRidden(foes) {
      const count = foes.filter(({ id }) => state.ridden.includes(id)).length
      state.row += Math.max(1, count - ridden)
      ridden = count
    },
    knocks(foes) {
      const both = foes.filter(
        ({ id, kind, wary }) =>
          state.ridden.includes(id) && kindOf(kind).isTugged && wary !== "tug",
      )
      if (hasKnocked || both.length < 2) return 0
      hasKnocked = true
      return KNOCK_WORTH
    },
    hasLeapt(whom) {
      state.leapt.push(...whom)
      if (hero.isGrounded) return
      hero.safeSteps = Math.max(hero.safeSteps, LEAP_SAFE_STEPS)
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
/** The same for one that stays, as it does so only once. */
const HELD_COST = 2
/** How often what flies back at them lands. */
const LANDS = 0.7
/** What one more thing on the boat is worth, and the one that stops a lord, in blows. */
const LOAD_WORTH = 0.9
/** And for each, so much of what it adds to all the throws. */
const FULL_WORTH = 0.6
/** A boot that hops off one who is broad comes down on them again. */
const HOPS_BACK = 0.8
/** What it is worth that the next one can take what is coming, and a part of its throw. */
const MEANT_WORTH = 0.5
const NEXT_WORTH = 0.25
const BROAD = 120

/** The angler in the thoughts of a bot. */
export type Boat = Readonly<{
  /** After each step: what has just been thrown at some of these, or splashed. */
  step: (foes: readonly Foe[]) => (Ride & { after: number })[]
  /** What a hit with the oar brings, beside what it takes. */
  flips: () => number
  isUnder: () => boolean
  /** Something on the boat takes a hit. Tells what that costs. */
  shields: (hit: "shot" | "blow") => number | null
  /** What it is worth to have all that on the boat. */
  promise: () => number
}>

export const boatIn = (run: Run, mind: Run | null): Boat | null => {
  const knack = mind?.hero.knack
  if (!mind || knack?.of !== "angler") return null
  const { hero } = mind
  const state: AnglerKnack = knack
  const { damage } = ownStats(run)
  const aheadOf = (foe: Foe) => (foe.x - hero.x) * hero.facing
  /** What a throw of this would take from whoever is there now, in blows. */
  const { foes: there } = run.rooms[run.at]
  const isBroad = there.some(({ width }) => width > BROAD)
  const isShotAt = run.shots.some(({ isFriendly }) => !isFriendly)
  const isHit = there.some(({ mood }) => mood !== "rest")
  const worthOfNext = () => {
    const look = nextUp(state)
    const { damage: part, holds } = FLIGHTS[look]
    const hops = hopsOf(look, state.boat.length + 1)
    const kicks = isBroad ? 1 + hops * HOPS_BACK : 1
    const isMeant = holds === "shot" ? isShotAt : holds === "blow" && isHit
    return part * kicks + (isMeant ? MEANT_WORTH : 0)
  }
  const flight = (
    look: keyof typeof FLIGHTS,
    foes: readonly Foe[],
    heft: number,
  ) => {
    const { vx, damage: part, pierces, breaks } = FLIGHTS[look]
    const hops = hopsOf(look, heft)
    const isThere = (one: Foe) =>
      !isAway(state, one) && aheadOf(one) > 0 && aheadOf(one) < AIMS_WITHIN
    const row = foes.filter(isThere).toSorted((a, b) => aheadOf(a) - aheadOf(b))
    return row.slice(0, pierces ? 3 : 1).map((foe) => ({
      box: boxOf(foe),
      damage:
        damage *
        HEFTS[heft - 1] *
        part *
        (foe.width > BROAD ? 1 + hops * HOPS_BACK : 1),
      struck: [],
      after: Math.ceil(aheadOf(foe) / vx),
      isMighty: breaks,
    }))
  }
  return {
    step(foes) {
      const { x, y } = hero
      if (state.sinceSurfaced === 0) {
        const { aside, high } = SPLASH
        const box = { left: x - aside, right: x + aside, top: y - high }
        const splash = { ...box, bottom: y }
        // Under anybody it gets something onto the boat, if there is room.
        const isMet = foes.some((foe) =>
          boxesOf(foe).some((one) => overlaps(splash, one)),
        )
        if (isMet && state.boat.length < MOST_ON_BOAT) {
          state.boat.push(fishUp(nextUp(state), x, y))
          state.fished += 1
        }
        return [{ box: splash, damage, struck: [], after: 0 }]
      }
      if (state.sinceThrow > 0) return []
      return state.tosses
        .filter(({ heft, steps }) => heft && steps <= 1)
        .flatMap(({ look, heft = 1 }) => flight(look, foes, heft))
    },
    flips: () => (state.boat.length === 0 ? damage * FLIP_WORTH : 0),
    isUnder: () => state.phase === "dive",
    shields(hit) {
      const top = state.boat.at(-1)
      if (!top || top.steps < LANDS_AFTER) return null
      if (staysOn(top, hit)) {
        top.isSpent = true
        return HELD_COST
      }
      state.boat.pop()
      // It flies at who did that, and does a part of what it does when it is thrown.
      const answer = top.look === "foe" ? 0 : damage * ANSWER_PART
      return LOST_COST - answer * FLIGHTS[top.look].damage * LANDS
    },
    promise: () =>
      damage *
      (state.boat.reduce(
        (sum, _, i) => sum + LOAD_WORTH * (1 + (HEFTS[i] - 1) * FULL_WORTH),
        0,
      ) +
        worthOfNext() * NEXT_WORTH),
  }
}

const STINGS = 8
/** A bee that is sent stings by itself, and yet not always to the end. */
const SENT_PART = 0.5
/** What a dab takes by itself, in the damage of what she holds. */
const DABS = 1.3
/** That they go for whoever struck at her is worth more than it costs to fetch them. */
const AVENGED_WORTH = 10
/** What it is worth to run over one that lies there, and more if that makes a wall. */
const FETCHED = 2.5
const MAKES_WALL = 4
/** Those that it only thinks away lie nowhere, and can't be fetched. */
const NOWHERE = -1000
/** With less than this left it wants to put on more of it. */
const HONEY_LOW = 60

/** The bees in the thoughts of a bot. */
export type Swarm = Readonly<{
  /** After each step: what it is worth to have sent one at one of these. */
  step: (foes: readonly Foe[]) => number
  /** Where her dipper is, if she has pointed in this step. */
  dab: () => Box | null
  isUnder: () => boolean
  shields: () => number | null
}>

export const swarmIn = (run: Run, mind: Run | null): Swarm | null => {
  const knack = mind?.hero.knack
  if (!mind || knack?.of !== "beekeeper") return null
  const { hero } = mind
  const { bees } = knack
  const away = (bee: Bee | undefined) => {
    if (bee) Object.assign(bee, { task: "down", taskSteps: NOWHERE })
  }
  // Nobody is there in its thoughts, so those that are out would come home.
  for (const bee of bees) {
    if (bee.task === "out" || bee.task === "sting") away(bee)
  }
  const isThere = ({ task }: Bee) => task === "home" || task === "carry"
  const lying = new Set(
    bees.filter((bee) => bee.taskSteps >= 0 && bee.task === "down"),
  )
  const fetch = () => {
    let worth = 0
    for (const bee of lying) {
      if (!isThere(bee)) continue
      lying.delete(bee)
      const isWall = bees.filter(isThere).length === BEES_TO_GUARD
      worth += FETCHED + (isWall ? MAKES_WALL : 0)
    }
    return worth
  }
  let strokes = hero.swings
  let dabbed: Box | null = null
  return {
    dab: () => dabbed,
    step(foes) {
      dabbed = null
      const fetched = fetch()
      if (hero.swings === strokes) return fetched
      strokes = hero.swings
      const reach = inDipperReach(hero, run.stats, aimOf(hero))
      dabbed = reach
      const isNear = (foe: Foe) =>
        boxesOf(foe).some((box) => overlaps(box, reach))
      const worth = run.stats.beeDamage * STINGS * SENT_PART * HONEYED
      // Honey is worth more than a bee, for as long as there is little left.
      const near = foes.filter(isNear)
      const isLow = ({ id }: Foe) => !hasHoney(knack, mind.step + HONEY_LOW, id)
      const honey = near.some(isLow) ? worth : 0
      const dab = near.length * run.stats.damage * DABS
      for (const { id } of near) knack.honey[id] = mind.step + HONEY_STEPS
      // They only go where there is honey, and she is near.
      const sticky = foes.filter(
        ({ id, x }) =>
          hasHoney(knack, mind.step, id) && Math.abs(x - hero.x) < HEARS,
      )
      const meant = pointedAt(hero, sticky)
      const next = bees.find(isThere)
      if (!meant || !next) return fetched + (honey + dab || -0.5)
      away(next)
      return fetched + honey + dab + worth
    },
    isUnder: () => isWhirled(knack),
    shields() {
      const there = settledIn(knack)
      if (there.length < BEES_TO_GUARD) return null
      there.slice(0, BEES_TO_GUARD).forEach(away)
      const honeyed = Object.keys(knack.honey)
        .map(Number)
        .find((id) => hasHoney(knack, mind.step, id))
      if (honeyed === undefined) return LOST_COST
      knack.honey[honeyed] = 0
      return LOST_COST - AVENGED_WORTH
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
