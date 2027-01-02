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
  { stat: "damage", words: "damage", way: "part" },
  { stat: "health", words: "health", way: "count" },
  { stat: "speed", words: "speed", way: "part" },
  { stat: "goldShare", words: "gold", way: "share" },
  { stat: "patience", words: "damage after standing still", way: "share" },
  { stat: "backstab", words: "damage from behind", way: "share" },
  { stat: "answer", words: "of each hit goes back", way: "share" },
  { stat: "steadiness", words: "less damage while you swing", way: "share" },
  { stat: "dashDamage", words: "dash damage", way: "share" },
  { stat: "strays", words: "fireflies from swings", way: "count" },
  { stat: "casts", words: "spell charges", way: "count" },
  { stat: "helpings", words: "enemies per firefly", way: "count" },
  { stat: "plunge", words: "plunge damage", way: "share" },
  { stat: "slamReach", words: "size of landing blasts", way: "reach" },
  { stat: "flames", words: "flames where you land", way: "count" },
  { stat: "healthPerFoe", words: "health per kill", way: "count" },
  { stat: "push", words: "knockback", way: "part" },
  { stat: "quoits", words: "ring damage", way: "share" },
  { stat: "burns", words: "burn damage", way: "share" },
  { stat: "gust", words: "jump damage", way: "share" },
  { stat: "afterDash", words: "damage after a dash", way: "share" },
  { stat: "luck", words: "of hits do double damage", way: "share" },
  { stat: "moths", words: "moths in each room", way: "count" },
  { stat: "dashes", words: "dashes in a row", way: "count" },
  { stat: "dashRest", words: "less wait to dash", way: "part", isLess: true },
  { stat: "airJumps", words: "jumps in the air", way: "count" },
  { stat: "mercy", words: "longer safe after a hit", way: "share" },
  { stat: "awe", words: "longer stun", way: "part" },
  { stat: "topples", words: "longer stun", way: "part" },
  { stat: "weight", words: "weight", way: "part" },
  { stat: "bounce", words: "bounce height", way: "part" },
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
type Dressed = Pick<Run, "heir" | "levels"> &
  Readonly<{ gear: Pick<Run["gear"], "worn"> }>

/** What would change if the heir put this on, beside what it has on. */
export const compare = (
  { heir, levels, gear }: Dressed,
  item: Item,
): Comparison => {
  const { slot } = pieceOf(item.piece)
  const old = gear.worn[slot]
  const worn = { ...gear.worn, [slot]: item }
  const before = statsOf(heir, levels, { worn: gear.worn })
  const after = statsOf(heir, levels, { worn })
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
