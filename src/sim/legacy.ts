import type { Feller } from "./feller"
import type { CandleName } from "./candles"
import type { Day } from "./daily"
import type { DeedName } from "./deeds"
import type { Known } from "./folk/folk"
import { handDown } from "./folk/tales"
import { bringHome, createWardrobe, type Wardrobe } from "./gear/wardrobe"
import { FIRST_UPGRADE } from "./firstCastle"
import { almanacFor } from "./almanac"
import type { Heir } from "./heirs"
import { createLore, type Lore } from "./hidden/lore"
import type { NewsPlace } from "./news"
import { seedRandom } from "./random"
import { parts } from "./parts"
import type { Panes } from "./secrets/window"
import type { Run } from "./state"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"
import type { Upgrade } from "./upgrades/upgrade"
import type { WeaponName } from "./weapons"
import type { Left } from "./leftBehind"

/** One who went before: the heir that it was, and how it did. */
export type Ancestor = Heir &
  Readonly<{
    gold: number
    /** How many rooms it has seen. */
    rooms: number
    hasWon: boolean
    /** The part of the castle that it got to, and how many lords it has beaten. */
    part?: number
    lords?: number
    /** Who or what got it, unless it has won. */
    felledBy?: Feller | null
    /** What it had found and held at the end. */
    weapon?: WeaponName | null
  }>

/** What is handed down from one heir to the next. */
export type Legacy = {
  random: number
  gold: number
  levels: Levels
  /** How many lords were beaten, and how many times the last of them. */
  bosses: number
  wins: number
  /** The farthest part of the castle that a way was opened into. */
  deepest: number
  /** The panes of the great window that were found, by the kind of their secret. */
  panes: Panes
  /** All heirs whose runs are over, the first of them first. */
  family: Ancestor[]
  /** What it has done, in the order in which it was done. */
  deeds: DeedName[]
  /** The candles that burn at the gate, and the most that it has won with. */
  lit: CandleName[]
  brightest: number
  /** How much of the end of the story it has seen: see `endings.ts`. */
  endings: number
  /** How it did in the castles of the day. */
  days: Day[]
  /** What those who live in the castle know of them. */
  folk: Known
  /** What they know of rooms that nobody knows of. */
  lore: Lore
  /** What it has to wear. */
  gear: Wardrobe
  /** Whether it was told what happened to the castle. */
  hasHeard: boolean
  /** What it has seen of where it needn't go: see `news.ts`. */
  looked: Partial<Record<NewsPlace, string[]>>
}

export const createLegacy = (seed: number): Legacy => ({
  random: seedRandom(seed),
  gold: 0,
  levels: {},
  bosses: 0,
  wins: 0,
  deepest: 0,
  panes: {},
  family: [],
  deeds: [],
  lit: [],
  brightest: 0,
  endings: 0,
  days: [],
  folk: {},
  lore: createLore(),
  gear: createWardrobe(),
  hasHeard: false,
  looked: {},
})

const names = Object.keys(upgrades) as UpgradeName[]

/** Whether the family is ready for this upgrade, and has done what it waits for. */
export const isOpen = (legacy: Legacy, name: UpgradeName): boolean => {
  if (!almanacFor(legacy.family.length).has("upgrade", name)) return false
  const { needs }: Upgrade = upgrades[name]
  switch (needs?.type) {
    case "lit":
      return (legacy.levels[needs.upgrade as UpgradeName] ?? 0) >= needs.level
    case "bosses":
      return legacy.bosses >= needs.count
    case "gone":
      return legacy.family.some(({ hero }) => hero === needs.hero)
    case undefined:
      return true
  }
}

/** The price of the next level, or null if there is none to buy now. */
export const costOf = (legacy: Legacy, name: UpgradeName): number | null => {
  if (!isOpen(legacy, name)) return null
  const { levels } = legacy
  const { cost, growth, levels: most } = upgrades[name]
  const level = levels[name] ?? 0
  return level < most ? Math.round(cost * growth ** level) : null
}

/** What the gold is enough for now, each taken alone. */
export const affordable = (legacy: Legacy): UpgradeName[] =>
  names.filter((name) => {
    const cost = costOf(legacy, name)
    return cost !== null && cost <= legacy.gold
  })

/** What the family can save for: the nearest that is too dear, if there is any. */
export const goalOf = (
  legacy: Legacy,
): Readonly<{ name: UpgradeName; missing: number }> | null => {
  const [goal] = names
    .map((name) => ({
      name,
      missing: (costOf(legacy, name) ?? 0) - legacy.gold,
    }))
    .filter(({ missing }) => missing > 0)
    .sort((a, b) => a.missing - b.missing)
  return goal ?? null
}

/** Buys the next level, if there is one and the gold is enough. */
export const buy = (legacy: Legacy, name: UpgradeName): boolean => {
  const cost = costOf(legacy, name)
  if (cost === null || cost > legacy.gold) return false
  legacy.gold -= cost
  legacy.levels[name] = (legacy.levels[name] ?? 0) + 1
  return true
}

/** The parts of the castle that an heir can set out in. */
export const openParts = ({ deepest }: Pick<Legacy, "deepest">): number[] =>
  parts.flatMap((_, part) => (part <= deepest ? [part] : []))

/** How many lords have fallen at the end of a part in this run. */
export const lordsIn = ({ part, from, way, ending }: Run): number =>
  part - from + (way || ending === "won" ? 1 : 0)

/** What the family has with all that this run has brought until now. */
export const gainedIn = (legacy: Legacy, run: Run): Legacy => ({
  ...legacy,
  gold: legacy.gold + run.gold,
  panes: run.panes,
  lore: run.hidden.lore ?? legacy.lore,
  bosses: legacy.bosses + lordsIn(run),
  deepest: Math.max(legacy.deepest, run.way ? run.part + 1 : run.part),
})

/** Hands down what an heir has gained, at the end of its run. */
export const endRun = (legacy: Legacy, run: Run) => {
  if (legacy.family.length === 0) {
    run.gold = Math.max(upgrades[FIRST_UPGRADE].cost, run.gold)
  }
  const { heir, gold, ending, rooms, weapon, candles, felledBy, part } = run
  const hasWon = ending === "won"
  Object.assign(legacy, gainedIn(legacy, run))
  if (hasWon) {
    legacy.wins += 1
    legacy.brightest = Math.max(legacy.brightest, candles.lit.length)
  }
  bringHome(legacy.gear, run)
  const seen = rooms.filter(({ isVisited }) => isVisited).length
  legacy.folk = handDown(run)
  legacy.family.push({
    ...heir,
    gold,
    rooms: run.seenBefore + seen,
    hasWon,
    part,
    lords: lordsIn(run),
    felledBy: hasWon ? null : felledBy,
    weapon,
  })
}

/** What the one who sets out next finds at the start, of the last that went. */
export const leftOf = ({ family }: Legacy): Left | undefined => {
  const last = family.at(-1)
  return last && { weapon: last.weapon ?? null, hasWon: last.hasWon }
}

/** A castle never has more color than this at the start: some is always lost. */
const MOST_START_COLOR = 0.35
/** How many upgrades it takes to get half of that, and what a boss counts for. */
const HALFWAY = 20
const BOSS_COUNTS_FOR = 5

/** The color that a new castle has, from bosses beaten and upgrades bought. */
export const startColorOf = ({ levels, bosses }: Legacy): number => {
  const bought = Object.values(levels).reduce((sum, level) => sum + level, 0)
  const gained = bought + bosses * BOSS_COUNTS_FOR
  return (MOST_START_COLOR * gained) / (gained + HALFWAY)
}
