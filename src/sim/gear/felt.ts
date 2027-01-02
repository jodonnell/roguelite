import { type FoeName, foes } from "@/src/sim/foes"
import { lightnessIn } from "@/src/sim/foes/lighter"
import { foeMettleIn } from "@/src/sim/mettle"
import { type Stats, usualDamage } from "@/src/sim/stats"

/*
 * What other stats mean in a fight, in numbers that one can count there: with how many
 * blows a foe falls, and how many of its hits somebody stands.
 */

/** Everybody has met these. The first whose number changes is told of. */
const KNOWN = [
  "candleback",
  "sloshpot",
  "biter",
  "crumbailiff",
  "pewter",
] as const satisfies readonly FoeName[]

/** What is counted, the most important first. */
const WHATS = ["blows", "hits", "fromBehind", "dashes", "plunges"] as const
type What = (typeof WHATS)[number]

type Felt = Readonly<{
  what: What
  foe: FoeName
  /** Infinity if that did nothing before. */
  was: number
  now: number
}>

/** So many it takes to fell this foe there, if each of them takes so much. */
const toFell = (foe: FoeName, part: number, each: number) =>
  Math.ceil((foes[foe].health * foeMettleIn(part).toughness) / each)

const COUNTS: Readonly<
  Record<What, (stats: Stats, foe: FoeName, part: number) => number>
> = {
  blows: (stats, foe, part) => toFell(foe, part, usualDamage(stats)),
  hits: ({ health }, foe, part) =>
    Math.ceil(
      health /
        Math.ceil(foes[foe].touch * lightnessIn(part) * foeMettleIn(part).harm),
    ),
  fromBehind: (stats, foe, part) =>
    toFell(foe, part, usualDamage(stats) * (1 + stats.backstab)),
  dashes: (stats, foe, part) =>
    toFell(foe, part, usualDamage(stats) * stats.dashDamage),
  plunges: (stats, foe, part) => toFell(foe, part, stats.damage * stats.plunge),
}

/** These are told only if this is what has changed, or they say the same as the blows. */
const COMES_FROM: Partial<Record<What, keyof Stats>> = {
  fromBehind: "backstab",
  dashes: "dashDamage",
  plunges: "plunge",
}

/** These take some besides the blows, so that counting blows alone would be unfair. */
const BESIDES = [
  "burns",
  "quoits",
  "afterDash",
] as const satisfies (keyof Stats)[]

/** What is different in the fights of this part, if anything is. */
export const feltIn = (before: Stats, after: Stats, part: number): Felt[] =>
  WHATS.flatMap((what) => {
    const from = COMES_FROM[what]
    const hasMore = BESIDES.some((stat) => before[stat] !== after[stat])
    if (what === "blows" && hasMore) return []
    if (from && before[from] === after[from]) return []
    const count = COUNTS[what]
    const all = KNOWN.map((foe) => ({
      what,
      foe,
      was: count(before, foe, part),
      now: count(after, foe, part),
    }))
    return all.find(({ was, now }) => was !== now) ?? []
  })
