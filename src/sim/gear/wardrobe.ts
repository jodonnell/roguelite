import { type Legacy, lordsIn } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import {
  type Item,
  type PieceName,
  pieceNames,
  pieceOf,
  type SetName,
  setOf,
  type Worn,
} from "./index"
import {
  type Material,
  MATERIALS,
  type Materials,
  noMaterials,
} from "./materials"
import type { Slot } from "./piece"

/*
 * What the family has to wear, and the workshop where that gets finer.
 *
 * An heir wears what it finds until it falls. Then the family keeps one piece of
 * it, and melts the rest. So each run is about what is found in it, and still each
 * one leaves something. How many pieces the next heir may set out in is a matter of
 * pegs: a whole set from the start would leave nothing to look for in a castle.
 */

export type Wardrobe = {
  /** The tier of each piece that there is. */
  has: Partial<Record<PieceName, number>>
  /** What the next heir sets out in. */
  outfit: Partial<Record<Slot, PieceName>>
  /** So many pieces can be taken along. */
  pegs: number
  materials: Materials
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
  materials: noMaterials(),
  known: [],
  brought: [],
  picks: 0,
  hasMade: false,
})

/** What the workshop asks for. */
export type Order = Readonly<{
  gold: number
  materials: Readonly<Partial<Materials>>
}>

/** Something to be made: a piece, or one more peg. */
export type Craft = PieceName | "peg"

/** Starlight can't be made. It falls out of the sky, far into a castle. */
export const FINEST_MADE = 3
/** The first new piece is for practice, so that there is one after two runs. */
const PRACTICE = { gold: 80, each: 3 }
/** The gold and the material of each kind, by the tier that it gets. */
const PRICES = [
  { gold: 130, each: 6 },
  { gold: 140, each: 6 },
  { gold: 320, each: 11 },
  { gold: 650, each: 18 },
]
/** The same for the third peg, and for each after it. */
const PEG_PRICES = [
  { gold: 120, each: 5 },
  { gold: 300, each: 10 },
  { gold: 600, each: 18 },
]
const PEG_OF: readonly Material[] = ["brass", "thread"]

const order = (
  { gold, each }: Readonly<{ gold: number; each: number }>,
  made: readonly Material[],
): Order => ({
  gold,
  materials: Object.fromEntries(made.map((one) => [one, each])),
})

/** What the next step of a piece costs, or null if there is none now. */
export const orderFor = (
  { has, known, hasMade }: Wardrobe,
  name: PieceName,
): Order | null => {
  const { made } = pieceOf(name)
  const tier = has[name]
  if (tier === undefined) {
    return known.includes(setOf(name))
      ? order(hasMade ? PRICES[0] : PRACTICE, made)
      : null
  }
  return tier < FINEST_MADE ? order(PRICES[tier + 1], made) : null
}

export const orderPeg = ({ pegs }: Wardrobe): Order | null =>
  pegs < MOST_PEGS ? order(PEG_PRICES[pegs - FIRST_PEGS], PEG_OF) : null

export const orderOf = (wardrobe: Wardrobe, what: Craft) =>
  what === "peg" ? orderPeg(wardrobe) : orderFor(wardrobe, what)

export type Short = Readonly<{ what: Material | "gold"; missing: number }>

/** What an order still lacks. */
const shortOf = (
  { gold, gear }: Pick<Legacy, "gold"> & Readonly<{ gear: Wardrobe }>,
  { gold: price, materials }: Order,
): Short[] =>
  [
    ...MATERIALS.map((what) => ({
      what,
      missing: (materials[what] ?? 0) - gear.materials[what],
    })),
    { what: "gold" as const, missing: price - gold },
  ].filter(({ missing }) => missing > 0)

/** Makes a piece, or makes it finer, if there is enough for it. */
export const craft = (legacy: Legacy, what: Craft): boolean => {
  const { gear } = legacy
  const wanted = orderOf(gear, what)
  if (!wanted || shortOf(legacy, wanted).length > 0) return false
  legacy.gold -= wanted.gold
  for (const one of MATERIALS) gear.materials[one] -= wanted.materials[one] ?? 0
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
    // There is no use for a peg with nothing to hang on it.
    const isIdle =
      what === "peg" &&
      Object.keys(legacy.gear.has).length < legacy.gear.pegs + 1
    const wanted = isIdle ? null : orderOf(legacy.gear, what)
    return wanted !== null && shortOf(legacy, wanted).length === 0
  })

/** A bit of material is about as hard to come by as so much gold. */
const GOLD_A_BIT = 12

const weigh = (short: readonly Short[]) =>
  short.reduce(
    (sum, { what, missing }) =>
      sum + missing * (what === "gold" ? 1 : GOLD_A_BIT),
    0,
  )

/** How much of what it takes is there, from 0 to 1, or null if it can't be made. */
export const readinessOf = (legacy: Legacy, what: Craft): number | null => {
  const wanted = orderOf(legacy.gear, what)
  if (!wanted) return null
  const nothing = {
    gold: 0,
    gear: { ...legacy.gear, materials: noMaterials() },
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

/** What is left of a piece when it is melted. */
export const meltOf = ({ piece, tier }: Item): Partial<Materials> =>
  Object.fromEntries(pieceOf(piece).made.map((one) => [one, 2 + tier]))

/** How much finer something is than what the family has of it. 1 and more is a gain. */
export const gainOf = ({ has }: Wardrobe, { piece, tier }: Item): number =>
  tier - (has[piece] ?? -1)

/** Those of what was brought that are worth keeping, by their numbers. */
export const worthKeeping = (wardrobe: Wardrobe): number[] =>
  wardrobe.brought.flatMap((item, i) => (gainOf(wardrobe, item) > 0 ? [i] : []))

/** Keeps those with these numbers of what was brought, and melts the others. */
export const keep = (wardrobe: Wardrobe, kept: readonly number[]) => {
  const { brought, materials } = wardrobe
  brought.forEach((item, i) => {
    if (kept.includes(i) && gainOf(wardrobe, item) > 0) {
      add(wardrobe, item.piece, item.tier)
      return
    }
    const left = meltOf(item)
    for (const one of MATERIALS) materials[one] += left[one] ?? 0
  })
  wardrobe.brought = []
  wardrobe.picks = 0
}

/** Whether there is anything to be seen in the wardrobe. */
export const hasWardrobe = ({ known }: Wardrobe): boolean => known.length > 0

/** Brings what foes have left, what was learned of sets, and what was found. */
export const bringHome = (wardrobe: Wardrobe, run: Run) => {
  const { gear, rooms } = run
  wardrobe.brought = finery(run)
  wardrobe.picks = Math.min(keepsOf(run), wardrobe.brought.length)
  for (const one of MATERIALS) wardrobe.materials[one] += gear.scraps[one]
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
