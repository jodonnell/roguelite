import { isEntrance } from "./entrance"
import { type CandleName, candleNames } from "./candles"
import { drawRingers, type Ringer } from "./ringers"
import { foundIn, isHome, type Legacy } from "./legacy"
import { parts } from "./parts"
import { draw, pick, seedRandom } from "./random"
import type { Run } from "./state"
import { type Levels, type UpgradeName, upgrades } from "./upgrades"
import { heroOf } from "./upgrades/tree"

/*
 * The castle of the day. All of it comes from the date, so that it is the same for
 * everybody, with nothing to look up. Nothing that a family owns counts there.
 */

/** What everybody has of upgrades there: it is enough for a fair chance. */
const LEVELS = 12
/** And so many more for each part further in. */
const LEVELS_EACH = 4
const FEWEST_CANDLES = 1
const MOST_CANDLES = 3

/** The best that a family has done on a day. */
export type Day = {
  /** As in 2031-04-09. */
  day: string
  hasWon: boolean
  steps: number
  /** Rooms full of light, of so many. */
  rooms: number
  of: number
  tries: number
  /** Whether somebody has come home from there with gold for the family. */
  hasPaid?: boolean
}

type Daily = Readonly<{
  random: number
  ringer: Ringer
  levels: Levels
  candles: readonly CandleName[]
  /** The part of the castle that it is. Its lord is the last. */
  part: number
}>

/** A whole number from a text (FNV-1a), the same everywhere. */
const numberFrom = (text: string): number => {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  }
  return hash >>> 0
}

export const dailyOf = (day: string): Daily => {
  const keeper = { random: seedRandom(numberFrom(`castle of ${day}`)) }
  const part = draw(keeper, parts.length)
  const [ringer] = drawRingers(keeper)
  const levels: Levels = {}
  const names = (Object.keys(upgrades) as UpgradeName[]).filter(
    (name) =>
      upgrades[name].levels < Infinity &&
      (heroOf(name) ?? ringer.hero) === ringer.hero,
  )
  for (let i = 0; i < LEVELS + part * LEVELS_EACH; i += 1) {
    const name = pick(
      keeper,
      names.filter((one) => (levels[one] ?? 0) < upgrades[one].levels),
    )
    levels[name] = (levels[name] ?? 0) + 1
  }
  const count = FEWEST_CANDLES + draw(keeper, MOST_CANDLES - FEWEST_CANDLES + 1)
  const chosen = new Set<CandleName>()
  while (chosen.size < count) chosen.add(pick(keeper, candleNames))
  return {
    random: draw(keeper, 2 ** 32),
    ringer,
    levels,
    part,
    candles: candleNames.filter((name) => chosen.has(name)),
  }
}

/** A win is best, and then a fast one. Without one, it is the rooms that count. */
const isBetter = (a: Omit<Day, "tries" | "hasPaid">, b: Day) => {
  if (a.hasWon !== b.hasWon) return a.hasWon
  return a.hasWon ? a.steps < b.steps : a.rooms > b.rooms
}

/**
 * Notes how a run on a day went. Its gold is for the family as any other is, but once a
 * day: of the first who comes home from there.
 */
export const endDaily = (legacy: Legacy, day: string, run: Run) => {
  const counted = run.rooms.filter((_, room) => !isEntrance(run, room))
  const now = {
    day,
    hasWon: run.ending === "won",
    steps: run.step,
    rooms: counted.filter(({ color, isVisited }) => isVisited && color >= 1)
      .length,
    of: counted.length,
  }
  // The castle hides them as from a family without any, so that it is the same for all.
  Object.assign(legacy, foundIn(legacy, run))
  const before = legacy.days.find((one) => one.day === day)
  const pays = isHome(run) && !before?.hasPaid
  if (pays) legacy.gold += run.gold
  if (!before) {
    legacy.days.push({ ...now, tries: 1, hasPaid: pays })
    return
  }
  before.tries += 1
  before.hasPaid ||= pays
  if (isBetter(now, before)) Object.assign(before, now)
}
