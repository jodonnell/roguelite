import { statsOf } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { countOf, type Item, pieceOf, type SetName, setOf } from "./index"
import type { Slot } from "./piece"

/** How a stat is told: what it adds, a part more than now, or a part as such. */
type Way = "count" | "part" | "share" | "reach"
/** Reaches are told as a part of this, about as far as a sword gets. */
const REACH = 200

/**
 * What is told of a piece, the most important first. A stat that isn't here can be
 * changed by a piece, but nobody hears of it.
 */
const TOLD: readonly Readonly<{
  stat: keyof Stats
  words: string
  way: Way
  isLess?: boolean
}>[] = [
  { stat: "damage", words: "strength of blows", way: "part" },
  { stat: "health", words: "health", way: "count" },
  { stat: "speed", words: "speed", way: "part" },
  { stat: "goldShare", words: "gold", way: "share" },
  { stat: "patience", words: "after standing still", way: "share" },
  { stat: "backstab", words: "from behind", way: "share" },
  { stat: "answer", words: "of a hit goes back", way: "share" },
  { stat: "steadiness", words: "steadiness in a swing", way: "share" },
  { stat: "dashDamage", words: "to whom you dash through", way: "share" },
  { stat: "charm", words: "third swings that fly on", way: "share" },
  { stat: "strays", words: "stray fireflies", way: "count" },
  { stat: "casts", words: "found spell kept ready", way: "count" },
  { stat: "fireflyDamage", words: "strength of fireflies", way: "part" },
  {
    stat: "fireflyRest",
    words: "rest of fireflies",
    way: "part",
    isLess: true,
  },
  { stat: "helpings", words: "foes for each firefly", way: "count" },
  { stat: "plunge", words: "strength of plunges", way: "share" },
  { stat: "slamReach", words: "reach of landings", way: "reach" },
  { stat: "flames", words: "flames where you land", way: "count" },
  { stat: "healthPerFoe", words: "health for each foe", way: "count" },
  { stat: "push", words: "force of blows", way: "part" },
  { stat: "weight", words: "weight", way: "part" },
  { stat: "bounce", words: "height of bounces", way: "part" },
]

export type Change = Readonly<{
  stat: keyof Stats
  words: string
  /** In whole numbers, below 0 if there is less of it. */
  by: number
  isPercent: boolean
  isBetter: boolean
}>

type Comparison = Readonly<{
  slot: Slot
  old: Item | undefined
  changes: readonly Change[]
  /** The sets that it belongs to or takes from, and how much of each is worn. */
  sets: readonly Readonly<{ set: SetName; before: number; after: number }>[]
}>

const byOf = (way: Way, before: number, after: number): number => {
  if (way === "count") return after - before
  if (way === "reach") return ((after - before) / REACH) * 100
  if (way === "share") return (after - before) * 100
  return before === 0 ? 0 : (after / before - 1) * 100
}

/** All of a run that says what somebody is like. */
type Dressed = Pick<Run, "heir" | "levels" | "weapon"> &
  Readonly<{ gear: Pick<Run["gear"], "worn"> }>

/** What would change if the hero put this on now, beside what it has on. */
export const compare = (
  { heir, levels, weapon, gear }: Dressed,
  item: Item,
): Comparison => {
  const { slot } = pieceOf(item.piece)
  const old = gear.worn[slot]
  const worn = { ...gear.worn, [slot]: item }
  const before = statsOf(heir, levels, weapon, gear.worn)
  const after = statsOf(heir, levels, weapon, worn)
  const changes = TOLD.flatMap(({ stat, words, way, isLess = false }) => {
    const change = byOf(way, Number(before[stat]), Number(after[stat]))
    const by = Math.round(isLess ? -change : change)
    if (by === 0) return []
    return [{ stat, words, by, isPercent: way !== "count", isBetter: by > 0 }]
  })
  const sets = [item, ...(old ? [old] : [])].map(({ piece }) => setOf(piece))
  return {
    slot,
    old,
    changes,
    sets: [...new Set(sets)].map((set) => ({
      set,
      before: countOf(gear.worn, set),
      after: countOf(worn, set),
    })),
  }
}
