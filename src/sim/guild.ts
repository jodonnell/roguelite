import type { Feller } from "./feller"
import type { FoeName } from "./foes"
import type { CandleName } from "./candles"
import type { Day } from "./daily"
import type { DeedName } from "./deeds"
import type { Known } from "./folk/folk"
import { handDown } from "./folk/tales"
import { type Arms, bringArmsHome, createArms } from "./gear/arms"
import { bringHome, createWardrobe, type Wardrobe } from "./gear/wardrobe"
import { FIRST_UPGRADE } from "./firstCastle"
import { almanacFor } from "./almanac"
import { roomsSeen } from "./entrance"
import type { Ringer } from "./ringers"
import { carriedBy, type Heaps, heapsOf, isHunted } from "./heaps"
import { addTo, type Hoard, NO_HOARD } from "./hunter/hoard"
import { carriedIn, relievedIn } from "./fellows/guild"
import { type Luck, luckAfter, NO_LUCK } from "./lucky/luck"
import { createLore, type Lore } from "./hidden/lore"
import { type Beaten, beatenIn } from "./ideas"
import type { NewsPlace } from "./news"
import { seedRandom } from "./random"
import { parts } from "./parts"
import { type Remembered, rememberedIn } from "./revenge/memory"
import type { RoomName } from "./rooms"
import { ODDMENT_NAMES, SECRET_NAMES } from "./secrets/names"
import type { Recipe } from "./secrets/recipe"
import type { Panes } from "./secrets/window"
import type { Run } from "./state"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"
import {
  beforeOf,
  branchOf,
  heroOf,
  namesIn,
  needOf,
  priceOf,
} from "./upgrades/tree"
import type { Branch } from "./upgrades/upgrade"
import type { Left } from "./leftBehind"
import { castleOf, type LastCastle } from "./attractions"

/** One who went before: the ringer that it was, and how it did. */
export type Gone = Ringer &
  Readonly<{
    /** What has come home of its gold, and what it had on it when it fell. */
    gold: number
    lost?: number
    /** Who has how much of that, if it fell. */
    heaps?: Heaps
    /** How many rooms it has seen. */
    rooms: number
    hasWon: boolean
    /** It took a way home, and lives. See `homeward.ts`. */
    cameHome?: boolean
    /** The part of the castle that it got to, and how many lords it has beaten. */
    part?: number
    lords?: number
    /** Who or what got it, unless it has won or came home. */
    felledBy?: Feller | null
    /** Whether it has got the better of the hunter. */
    hasBeatenHunter?: true
    /** Whose hat it has got back, and from whom. */
    hatBack?: Readonly<{ name: string; from: FoeName }>
    /** What its castle was like. */
    castle?: LastCastle
    /** Whom it has carried home: only where that is tried out, see `fellows/`. */
    carried?: readonly string[]
  }>

/** What is handed down from one ringer to the next. */
export type Guild = {
  random: number
  gold: number
  levels: Levels
  /** How many lords were beaten, and how many times the last of them. */
  bosses: number
  wins: number
  /** The farthest part of the castle that a way was opened into. */
  deepest: number
  /** The halls of lords that one of them has been in. */
  met: RoomName[]
  /** How often it has beaten each of them. */
  beaten: Beaten
  /** Whom each of them has felled last, and how: see `revenge/memory.ts`. */
  remembered: Remembered
  /** The panes of the great window that were found, by the kind of their secret. */
  panes: Panes
  /** The lines of the soup that were found. */
  recipe: Recipe
  /** All ringers whose runs are over, the first of them first. */
  ringers: Gone[]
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
  /** And what its heroes can fight with, beside their own. */
  arms: Arms
  /** Whether it was told what happened to the castle. */
  hasHeard: boolean
  /** Whether the hunter has been after one of them. */
  hasMetHunter: boolean
  /** What that one holds of their gold: see `hunter/hoard.ts`. */
  hoard: Hoard
  /** Who struts about with the hat of the last one that fell: see `lucky/luck.ts`. */
  luck: Luck
  /** What it has seen of where it needn't go: see `news.ts`. */
  looked: Partial<Record<NewsPlace, string[]>>
}

export const createGuild = (seed: number): Guild => ({
  random: seedRandom(seed),
  gold: 0,
  levels: {},
  bosses: 0,
  wins: 0,
  deepest: 0,
  met: [],
  beaten: {},
  remembered: {},
  panes: {},
  recipe: [],
  ringers: [],
  deeds: [],
  lit: [],
  brightest: 0,
  endings: 0,
  days: [],
  folk: {},
  lore: createLore(),
  gear: createWardrobe(),
  arms: createArms(),
  hasHeard: false,
  hasMetHunter: false,
  hoard: NO_HOARD,
  luck: NO_LUCK,
  looked: {},
})

const names = Object.keys(upgrades) as UpgradeName[]

const levelIn = ({ levels }: Pick<Guild, "levels">, name: UpgradeName) =>
  levels[name] ?? 0

/** How many lights are lit on a branch. */
export const lightsIn = (guild: Guild, branch: Branch): number =>
  namesIn(branch).reduce((sum, name) => sum + levelIn(guild, name), 0)

/** Whether all that has a last level is complete on the branch of this one. */
const isWhole = (guild: Guild, name: UpgradeName) =>
  namesIn(branchOf(name)).every(
    (other) =>
      upgrades[other].levels === Infinity ||
      levelIn(guild, other) >= upgrades[other].levels,
  )

/**
 * How deep the guild has been in the castle: how many of its lords it has got past.
 * All that opens with the depth asks here.
 */
const depthOf = ({ deepest, wins }: Guild): number =>
  wins > 0 ? parts.length : deepest

/** Whether the guild has done what an upgrade waits for. */
const isMet = (guild: Guild, name: UpgradeName): boolean => {
  const need = needOf(name)
  const before = beforeOf(name)
  switch (need?.type) {
    case "before":
      return before !== null && levelIn(guild, before) >= need.level
    case "lights":
      return lightsIn(guild, branchOf(name)) >= need.count
    case "whole":
      return isWhole(guild, name)
    case "deep":
      return depthOf(guild) >= need.count
    case "gone":
      return guild.ringers.some(({ hero }) => hero === need.hero)
    case undefined:
      return true
  }
}

/**
 * Whether the hen has grown the feather of this upgrade. As long as it isn't open too,
 * it is only a dark shape.
 */
export const isGrown = (guild: Guild, name: UpgradeName): boolean => {
  if (levelIn(guild, name) > 0) return true
  const before = beforeOf(name)
  if (before) {
    const isNext = levelIn(guild, before) > 0
    return isNext && (needOf(name)?.type !== "whole" || isMet(guild, name))
  }
  return heroOf(name) === null || isMet(guild, name)
}

/** Whether the guild can buy it, if it has the gold. */
export const isOpen = (guild: Guild, name: UpgradeName): boolean =>
  isGrown(guild, name) &&
  almanacFor(guild.ringers.length).has("upgrade", name) &&
  isMet(guild, name)

/** The price of the next level, or null if there is none to buy now. */
export const costOf = (guild: Guild, name: UpgradeName): number | null => {
  if (!isOpen(guild, name)) return null
  const level = levelIn(guild, name)
  return level < upgrades[name].levels ? priceOf(name, level) : null
}

/** What the gold is enough for now, each taken alone. */
export const affordable = (guild: Guild): UpgradeName[] =>
  names.filter((name) => {
    const cost = costOf(guild, name)
    return cost !== null && cost <= guild.gold
  })

/** So many of the last ringers tell what a run brings home. */
const LATELY = 3

const usualGold = ({ ringers }: Guild): number => {
  const last = ringers.slice(-LATELY)
  return last.reduce((sum, { gold }) => sum + gold, 0) / (last.length || 1)
}

/** In how many runs like the last ones so much gold comes home, or null if in none. */
export const runsFor = (guild: Guild, gold: number): number | null => {
  const usual = usualGold(guild)
  return usual > 0 ? Math.ceil(gold / usual) : null
}

/**
 * What the guild can save for: the nearest that is too dear, if there is any. What it
 * has nothing of yet comes first, if one more run can pay for that.
 */
export const goalOf = (
  guild: Guild,
): Readonly<{ name: UpgradeName; missing: number }> | null => {
  const usual = usualGold(guild)
  const isFar = ({ name, missing }: { name: UpgradeName; missing: number }) =>
    levelIn(guild, name) > 0 || missing > usual ? 1 : 0
  const [goal] = names
    .map((name) => ({
      name,
      missing: (costOf(guild, name) ?? 0) - guild.gold,
    }))
    .filter(({ missing }) => missing > 0)
    .sort((a, b) => isFar(a) - isFar(b) || a.missing - b.missing)
  return goal ?? null
}

/** Buys the next level, if there is one and the gold is enough. */
export const buy = (guild: Guild, name: UpgradeName): boolean => {
  const cost = costOf(guild, name)
  if (cost === null || cost > guild.gold) return false
  guild.gold -= cost
  guild.levels[name] = (guild.levels[name] ?? 0) + 1
  return true
}

/** The parts of the castle that a ringer can set out in. */
export const openParts = ({ deepest }: Pick<Guild, "deepest">): number[] =>
  parts.flatMap((_, part) => (part <= deepest ? [part] : []))

/** The panes and the lines of the soup that either of these has. */
export const foundIn = (
  guild: Guild,
  run: Run,
): Pick<Guild, "panes" | "recipe"> => {
  const panes: Partial<Record<keyof Panes, number>> = { ...guild.panes }
  for (const name of SECRET_NAMES) {
    const most = Math.max(panes[name] ?? 0, run.panes[name] ?? 0)
    if (most > 0) panes[name] = most
  }
  const recipe = ODDMENT_NAMES.filter(
    (name) => guild.recipe.includes(name) || run.recipe.includes(name),
  )
  return { panes, recipe }
}

/** How many lords have fallen at the end of a part in this run. */
const lordsIn = ({ part, from, way, ending }: Run): number =>
  part - from + (way || ending === "won" ? 1 : 0)

/**
 * What the guild has with all that this run has found out until now. That is safe at
 * once, however the run ends. What the ringer carries isn't, before it is home.
 */
export const learnedIn = (guild: Guild, run: Run): Guild => ({
  ...guild,
  // While this run was kept, others may have found some in the castle of a day.
  ...foundIn(guild, run),
  met: [...new Set([...guild.met, ...run.met])],
  beaten: beatenIn(run),
  remembered: rememberedIn(run),
  hoard: run.hoard,
  lore: {
    ...(run.hidden.lore ?? guild.lore),
    hasWon: guild.lore.hasWon || run.ending === "won",
  },
  bosses: guild.bosses + lordsIn(run),
  deepest: Math.max(guild.deepest, run.way ? run.part + 1 : run.part),
})

/** Whether all that the ringer has on it is the guild's now. */
export const isHome = ({ ending }: Pick<Run, "ending">): boolean =>
  ending === "home" || ending === "won"

/**
 * What the first ringer of all is found to have had in its boots, whatever became of its
 * purse: the first upgrade teaches what gold is for. Nobody after it has any there.
 */
const bootMoney = ({ ringers }: Guild): number =>
  ringers.length === 0 ? priceOf(FIRST_UPGRADE, 0) : 0

/** Who has the gold of a ringer at the end of its run. */
const sharedOut = (guild: Guild, run: Run): Heaps => {
  const heaps = isHome(run)
    ? { home: run.gold, lucky: 0, hunter: 0 }
    : heapsOf(run)
  return { ...heaps, home: Math.max(bootMoney(guild), heaps.home) }
}

/** A ringer whom nobody goes on with has fallen where it stood, to nobody. */
export const giveUp = (run: Run) => {
  run.ending = "fallen"
  run.felledBy = null
}

/** Hands down what a ringer has gained, at the end of its run. */
export const endRun = (guild: Guild, run: Run) => {
  const heaps = sharedOut(guild, run)
  const { ringer, ending, candles, felledBy, part } = run
  const hasWon = ending === "won"
  Object.assign(guild, learnedIn(guild, run))
  guild.gold += heaps.home
  // What fell into its own hands, it has already.
  const found = isHunted(run) ? 0 : heaps.hunter
  guild.hoard = addTo(guild.hoard, found + (run.lucky?.due ?? 0))
  if (hasWon) {
    guild.wins += 1
    guild.brightest = Math.max(guild.brightest, candles.lit.length)
  }
  if (isHome(run)) {
    bringHome(guild.gear, run.gear.prints)
    bringArmsHome(guild.arms, run.gear.prints)
  }
  guild.folk = handDown(run)
  guild.luck = luckAfter(run, heaps.lucky)
  guild.hasMetHunter ||= (run.hunter?.hunts ?? 0) > 0
  const carried = carriedIn(run)
  guild.ringers.push(...relievedIn(run), {
    ...ringer,
    gold: heaps.home,
    lost: isHome(run) ? 0 : carriedBy(run),
    ...(!isHome(run) && { heaps }),
    rooms: run.seenBefore + roomsSeen(run),
    hasWon,
    cameHome: ending === "home",
    part,
    lords: lordsIn(run),
    felledBy: isHome(run) ? null : felledBy,
    ...(run.hunter?.isBeaten && { hasBeatenHunter: true }),
    ...(run.lucky?.mood === "beaten" && {
      hatBack: { name: run.lucky.hats[0].name, from: run.lucky.foe.kind },
    }),
    castle: castleOf(run),
    ...(carried.length > 0 && { carried }),
  })
}

/** What the one who sets out next finds of the last that went. */
export const leftOf = ({ ringers }: Guild): Left | undefined => {
  const last = ringers.at(-1)
  if (!last) return undefined
  const { hasWon, castle } = last
  const fellers = ringers
    .toReversed()
    .flatMap(({ felledBy }) => (felledBy?.type === "foe" ? felledBy.kind : []))
  return {
    hasWon,
    castle,
    grudges: [...new Set(fellers)],
    last: { name: last.name, felledBy: last.felledBy ?? null },
  }
}

/** A castle never has more color than this at the start: some is always lost. */
const MOST_START_COLOR = 0.35
/** How many upgrades it takes to get half of that, and what a boss counts for. */
const HALFWAY = 40
const BOSS_COUNTS_FOR = 8

/** The color that a new castle has, from bosses beaten and upgrades bought. */
export const startColorOf = ({ levels, bosses }: Guild): number => {
  const bought = Object.values(levels).reduce((sum, level) => sum + level, 0)
  const gained = bought + bosses * BOSS_COUNTS_FOR
  return (MOST_START_COLOR * gained) / (gained + HALFWAY)
}
