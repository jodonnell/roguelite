import { type FoeName, foes } from "@/src/sim/foes"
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

type Felt = Readonly<{
  what: "blows" | "hits"
  foe: FoeName
  was: number
  now: number
}>

const COUNTS: Readonly<
  Record<Felt["what"], (stats: Stats, foe: FoeName, part: number) => number>
> = {
  blows: (stats, foe, part) =>
    Math.ceil(
      (foes[foe].health * foeMettleIn(part).toughness) / usualDamage(stats),
    ),
  hits: ({ health }, foe, part) =>
    Math.ceil(health / Math.ceil(foes[foe].touch * foeMettleIn(part).harm)),
}

/** What is different in the fights of this part, if anything is. */
export const feltIn = (before: Stats, after: Stats, part: number): Felt[] =>
  (["blows", "hits"] as const).flatMap((what) => {
    const count = COUNTS[what]
    const all = KNOWN.map((foe) => ({
      what,
      foe,
      was: count(before, foe, part),
      now: count(after, foe, part),
    }))
    return all.find(({ was, now }) => was !== now) ?? []
  })
