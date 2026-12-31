import { type Legacy, lordsIn } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import {
  type Item,
  type PieceName,
  pieceNames,
  pieceOf,
  type SetName,
  setNames,
  setOf,
  WHOLE,
  type Worn,
} from "./index"
import type { Slot } from "./piece"

/*
 * What the family has to wear, and the workshop where that gets finer.
 *
 * An heir wears what it finds until it falls, and then that is gone. Of what one brings
 * home the family keeps one piece, and melts the rest. So each run is about what is
 * found in it, and those that end well leave something. How many pieces the next heir may set out in is a matter of
 * pegs: a whole set from the start would leave nothing to look for in a castle.
 */

export type Wardrobe = {
  /** The tier of each piece that there is. */
  has: Partial<Record<PieceName, number>>
  /** What the next heir sets out in. */
  outfit: Partial<Record<Slot, PieceName>>
  /** So many pieces can be taken along. */
  pegs: number
  /** What foes and melted things have left, to make others of. */
  scraps: number
  /** The sets of which something was seen: more of them can be made. */
  known: SetName[]
  /** What the last heir has brought, until the family has chosen. */
  brought: Item[]
  /** So many of them it can keep. */
  picks: number
  /** Whether anything was ever made. */
  hasMade: boolean
}

const FIRST_PEGS = 2
export const MOST_PEGS = 5

export const createWardrobe = (): Wardrobe => ({
  has: {},
  outfit: {},
  pegs: FIRST_PEGS,
  scraps: 0,
  known: [],
  brought: [],
  picks: 0,
  hasMade: false,
})

/** What the workshop asks for. */
export type Order = Readonly<{ gold: number; scraps: number }>

/** Something to be made: a piece, or one more peg. */
export type Craft = PieceName | "peg"

/** Starlight can't be made. It falls out of the sky, far into a castle. */
export const FINEST_MADE = 3
/** The first new piece is for practice, so that there is one after two runs. */
const PRACTICE: Order = { gold: 80, scraps: 8 }
/** By the tier that a piece gets. */
const PRICES: readonly Order[] = [
  { gold: 130, scraps: 18 },
  { gold: 140, scraps: 18 },
  { gold: 320, scraps: 32 },
  { gold: 650, scraps: 52 },
]
/** The same for the third peg, and for each after it. */
const PEG_PRICES: readonly Order[] = [
  { gold: 120, scraps: 14 },
  { gold: 300, scraps: 28 },
  { gold: 600, scraps: 50 },
]

/** What the next step of a piece costs, or null if there is none now. */
export const orderFor = (
  { has, known, hasMade }: Wardrobe,
  name: PieceName,
): Order | null => {
  const tier = has[name]
  if (tier === undefined) {
    return known.includes(setOf(name)) ? (hasMade ? PRICES[0] : PRACTICE) : null
  }
  return tier < FINEST_MADE ? PRICES[tier + 1] : null
}

/**
 * Whether more pegs can be made. Before the family has a whole set, there is nothing that
 * would need them, and nobody is told of them.
 */
export const hasPegs = ({ has, pegs }: Pick<Wardrobe, "has" | "pegs">) => {
  if (pegs > FIRST_PEGS) return true
  const owned = (Object.keys(has) as PieceName[]).map(setOf)
  return setNames.some(
    (set) => owned.filter((other) => other === set).length >= WHOLE,
  )
}

export const orderPeg = (wardrobe: Wardrobe): Order | null =>
  hasPegs(wardrobe) && wardrobe.pegs < MOST_PEGS
    ? PEG_PRICES[wardrobe.pegs - FIRST_PEGS]
    : null

export const orderOf = (wardrobe: Wardrobe, what: Craft) =>
  what === "peg" ? orderPeg(wardrobe) : orderFor(wardrobe, what)

export type Short = Readonly<{ what: "gold" | "scraps"; missing: number }>

/** What an order still lacks. */
const shortOf = (
  { gold, gear }: Pick<Legacy, "gold"> & Readonly<{ gear: Wardrobe }>,
  order: Order,
): Short[] =>
  [
    { what: "scraps" as const, missing: order.scraps - gear.scraps },
    { what: "gold" as const, missing: order.gold - gold },
  ].filter(({ missing }) => missing > 0)

/** Makes a piece, or makes it finer, if there is enough for it. */
export const craft = (legacy: Legacy, what: Craft): boolean => {
  const { gear } = legacy
  const wanted = orderOf(gear, what)
  if (!wanted || shortOf(legacy, wanted).length > 0) return false
  legacy.gold -= wanted.gold
  gear.scraps -= wanted.scraps
  if (what === "peg") gear.pegs += 1
  else {
    if (gear.has[what] === undefined) gear.hasMade = true
    add(gear, what, (gear.has[what] ?? -1) + 1)
  }
  return true
}

const crafts: readonly Craft[] = [...pieceNames, "peg"]

/** What there is enough for now, each taken alone. */
export const craftable = (legacy: Legacy): Craft[] =>
  crafts.filter((what) => {
    const wanted = orderOf(legacy.gear, what)
    return wanted !== null && shortOf(legacy, wanted).length === 0
  })

/** A scrap is about as hard to come by as so much gold. */
const GOLD_A_SCRAP = 12

const weigh = (short: readonly Short[]) =>
  short.reduce(
    (sum, { what, missing }) =>
      sum + missing * (what === "gold" ? 1 : GOLD_A_SCRAP),
    0,
  )

/** How much of what it takes is there, from 0 to 1, or null if it can't be made. */
export const readinessOf = (legacy: Legacy, what: Craft): number | null => {
  const wanted = orderOf(legacy.gear, what)
  if (!wanted) return null
  const nothing = {
    gold: 0,
    gear: { ...legacy.gear, scraps: 0 },
  }
  return 1 - weigh(shortOf(legacy, wanted)) / weigh(shortOf(nothing, wanted))
}

/** What is nearest to being made, and what it lacks. */
export const goalOfGear = (
  legacy: Legacy,
): Readonly<{ what: Craft; short: readonly Short[] }> | null => {
  const [goal] = pieceNames
    .flatMap((what) => {
      const wanted = orderFor(legacy.gear, what)
      const short = wanted ? shortOf(legacy, wanted) : []
      return short.length > 0 ? [{ what, short }] : []
    })
    .sort((a, b) => weigh(a.short) - weigh(b.short))
  return goal ?? null
}

const add = (wardrobe: Wardrobe, piece: PieceName, tier: number) => {
  const { has, outfit, pegs } = wardrobe
  const isNew = has[piece] === undefined
  has[piece] = Math.max(tier, has[piece] ?? 0)
  const { slot } = pieceOf(piece)
  if (isNew && !outfit[slot] && Object.keys(outfit).length < pegs) {
    outfit[slot] = piece
  }
}

/** What an heir has on that sets out in this. */
export const outfitOf = ({ has, outfit }: Wardrobe): Worn =>
  Object.fromEntries(
    Object.entries(outfit).map(([slot, piece]) => [
      slot,
      { piece, tier: has[piece] ?? 0, isOwn: true },
    ]),
  )

/**
 * Puts a piece of the wardrobe on, in the place of another of its kind, or takes it
 * off. Tells whether it did: there may be no peg left for it.
 */
export const wearOwn = (
  { has, outfit, pegs }: Wardrobe,
  piece: PieceName,
): boolean => {
  if (has[piece] === undefined) return false
  const { slot } = pieceOf(piece)
  if (outfit[slot] === piece) {
    delete outfit[slot]
    return true
  }
  if (!outfit[slot] && Object.keys(outfit).length >= pegs) return false
  outfit[slot] = piece
  return true
}

/** All that an heir had on at the end, or won, and that isn't the family's yet. */
export const finery = ({ gear }: Pick<Run, "gear">): Item[] => [
  ...Object.values(gear.worn).filter(({ isOwn }) => !isOwn),
  ...gear.spoils,
]

/** How many of them the family can keep: one more if a lord has fallen. */
export const keepsOf = (run: Run): number => (lordsIn(run) > 0 ? 2 : 1)

/** How many scraps are left of a piece when it is melted. */
export const meltOf = ({ tier }: Item): number => 2 * (2 + tier)

/** How much finer something is than what the family has of it. 1 and more is a gain. */
export const gainOf = ({ has }: Wardrobe, { piece, tier }: Item): number =>
  tier - (has[piece] ?? -1)

/** Those of what was brought that are worth keeping, by their numbers. */
export const worthKeeping = (wardrobe: Wardrobe): number[] =>
  wardrobe.brought.flatMap((item, i) => (gainOf(wardrobe, item) > 0 ? [i] : []))

/** Keeps those with these numbers of what was brought, and melts the others. */
export const keep = (wardrobe: Wardrobe, kept: readonly number[]) => {
  const { brought } = wardrobe
  brought.forEach((item, i) => {
    if (kept.includes(i) && gainOf(wardrobe, item) > 0) {
      add(wardrobe, item.piece, item.tier)
      return
    }
    wardrobe.scraps += meltOf(item)
  })
  wardrobe.brought = []
  wardrobe.picks = 0
}

/** Whether there is anything to be seen in the wardrobe. */
export const hasWardrobe = ({ known }: Wardrobe): boolean => known.length > 0

/** Brings what foes have left, and what was found. */
export const bringHome = (wardrobe: Wardrobe, run: Run) => {
  wardrobe.brought = finery(run)
  wardrobe.picks = Math.min(keepsOf(run), wardrobe.brought.length)
  wardrobe.scraps += run.gear.scraps
}

/** Learns of the sets that were seen, also from who doesn't come home. */
export const learnSets = (wardrobe: Wardrobe, run: Run) => {
  const { gear, rooms } = run
  const seen = [
    ...Object.values(gear.worn),
    ...gear.spoils,
    ...gear.lying
      .filter(({ room }) => rooms[room].isVisited)
      .map(({ item }) => item),
  ]
  const known = seen.map(({ piece }) => setOf(piece))
  wardrobe.known = [...new Set([...wardrobe.known, ...gear.glimpsed, ...known])]
}

/** How many tiers a family gains in the end, and what gets it half of the way. */
const MOST_RENOWN = 3
const HALFWAY = 80
const LORD_COUNTS_FOR = 8

/** By how many tiers what is found is better, for all that the family has done. */
export const renownOf = ({
  levels,
  bosses,
}: Pick<Legacy, "levels" | "bosses">): number => {
  const bought = Object.values(levels).reduce((sum, level) => sum + level, 0)
  const done = bought + bosses * LORD_COUNTS_FOR
  return (MOST_RENOWN * done) / (done + HALFWAY)
}
