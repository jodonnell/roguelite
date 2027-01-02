import { heroes } from "@/src/sim/heroes"
import { countOf, setNames, sets, SOME, WHOLE } from "@/src/sim/gear"
import type { SetName } from "@/src/sim/gear"
import { spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { weapons } from "@/src/sim/weapons"
import type { Deed } from "./keys"

/*
 * What a hero can do, in the words of its own files and of those of what it found:
 * nothing is written here that could be said differently there.
 */

type OwnWay = Readonly<{ deed: Deed; name: string; how: string }>

/** What is another thing for each hero, each with its key. */
export const ownWaysOf = ({
  stats,
  heir,
  spell,
  pocket,
  weapon,
}: Run): OwnWay[] => {
  const { attack = "", dash = "", knack, weapon: own } = heroes[heir.hero]
  const ways: OwnWay[] = []
  // What it has found is swung as that says.
  const found = weapon && weapons[weapon]
  if (found) ways.push({ deed: "attack", name: found.name, how: found.blurb })
  else ways.push({ deed: "attack", name: own.name, how: attack })
  if (stats.dashes > 0) ways.push({ deed: "dash", name: "Dash", how: dash })
  if (knack) ways.push({ deed: "spell", name: "Special", how: knack })
  else if (stats.fireflies > 0) {
    ways.push({ deed: "spell", name: "Fireflies", how: "Send them out" })
  }
  for (const held of [spell, pocket]) {
    if (!held) continue
    const { name, blurb } = spells[held.name]
    ways.push({ deed: "conjure", name, how: blurb })
  }
  return ways
}

/** What all can do. */
export const COMMON_WAYS: readonly (readonly [Deed, string])[] = [
  ["move", "Move"],
  ["jump", "Jump"],
  ["strikeUp", "Hit upwards"],
  ["plunge", "Plunge, in the air"],
  ["drop", "Drop through a floor"],
  ["take", "Take or open"],
]

type SetAtWork = Readonly<{ set: SetName; name: string; does: string }>

/** What the sets do that are worn far enough. */
export const setsAtWork = ({ gear: { worn } }: Run): SetAtWork[] =>
  setNames.flatMap((set) => {
    const count = countOf(worn, set)
    const { name, two, four } = sets[set]
    if (count < SOME) return []
    return [{ set, name, does: count < WHOLE ? two : `${two} ${four}` }]
  })
