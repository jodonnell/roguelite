import { type HeroName, heroes } from "./heroes"
import { type QuirkName, quirks, quirksOf } from "./quirks"
import { type Keeper, pick } from "./random"
import type { Stats } from "./stats"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"

export type Heir = Readonly<{
  name: string
  hero: HeroName
  quirk: QuirkName
  /** Some heirs of an old family have two. */
  second?: QuirkName
}>

const HEIRS = 3

const FIRST_NAMES = [
  "Barnaby",
  "Clover",
  "Edda",
  "Fennel",
  "Hob",
  "Isolde",
  "Linnet",
  "Maud",
  "Oda",
  "Osric",
  "Perrin",
  "Quill",
  "Rowan",
  "Tansy",
  "Tobias",
  "Wren",
]
const LAST_NAMES = [
  "Ashwick",
  "Candlewright",
  "Dogear",
  "Halfpenny",
  "Inkthumb",
  "Larkspire",
  "Mossgrave",
  "Pagewell",
  "Quarto",
  "Thistledown",
  "Underbell",
  "Vellum",
]

/** Draws a few heirs that have nothing in common. */
export const drawHeirs = (keeper: Keeper): Heir[] => {
  const heirs: Heir[] = []
  const pickNew = <Item>(items: readonly Item[], used: readonly unknown[]) =>
    pick(
      keeper,
      items.filter((item) => !used.includes(item)),
    )
  const used: string[] = []
  for (let i = 0; i < HEIRS; i += 1) {
    const hero = pickNew(Object.keys(heroes) as HeroName[], used)
    const quirk = pickNew(Object.keys(quirks) as QuirkName[], used)
    const first = pickNew(FIRST_NAMES, used)
    const last = pickNew(LAST_NAMES, used)
    used.push(hero, quirk, first, last)
    heirs.push({ name: `${first} ${last}`, hero, quirk })
  }
  return heirs
}

/**
 * What an heir is good and bad at: its hero's stats, changed by the
 * upgrades and by its quirks.
 */
export const statsOf = (heir: Heir, levels: Levels): Stats => {
  const stats: Stats = { ...heroes[heir.hero].stats }
  for (const [name, level] of Object.entries(levels)) {
    if (level > 0) upgrades[name as UpgradeName].change(stats, level)
  }
  for (const { change } of quirksOf(heir)) change?.(stats)
  return stats
}
