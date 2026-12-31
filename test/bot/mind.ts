import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import {
  HARDENED,
  isGalloping,
  JOUST_DAMAGE,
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
  rooms[run.at] = {
    ...room,
    foes: [],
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
  const isRiding = () => isGalloping(state) && hero.move === "free"
  return {
    ride: () =>
      isRiding() && Math.abs(hero.vx) > run.stats.speed / state.pace
        ? {
            box: lanceOf(hero, mind.stats.reach),
            damage: ownStats(run).damage * RIDE_DAMAGE,
            struck: state.ridden,
          }
        : null,
    edge: () => (state.heavySwing === hero.swings ? JOUST_DAMAGE : 1),
    hasRidden() {
      state.row += 1
    },
    hasKicked() {
      if (hero.blow && !run.weapon) state.kicked = hero.swings
    },
    feels: () => (isGalloping(state) ? HARDENED : 1),
    isOver: ({ id }) => state.ridden.includes(id),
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
