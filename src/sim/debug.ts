import { createGear } from "./gear/bag"
import { drawItem } from "./gear/draws"
import { type PieceName, pieceOf } from "./gear"
import { bringHome, buyPiece, knownPrints, offerOf } from "./gear/wardrobe"
import type { BeginsAt } from "./beginAt"
import { drawHeirs } from "./heirs"
import type { HeroName } from "./heroes"
import { buy, costOf, createLegacy, type Legacy } from "./legacy"
import { lordsOf, parts } from "./parts"
import { seedRandom } from "./random"
import type { RoomName } from "./rooms"
import { type UpgradeName, upgrades } from "./upgrades"
import { eggOf } from "./upgrades/eggs"
import { heroOf } from "./upgrades/tree"

/*
 * For whoever makes the game and wants to see a place of it at once: every place that a
 * run can begin at, and a family that is as far as somebody who gets there by playing.
 */

/** A place to begin at. Without `beginsAt`, that is the entrance of its part. */
export type DebugPlace = Readonly<{
  /** By this it is kept. */
  id: string
  part: number
  lord?: RoomName
  beginsAt?: BeginsAt
}>

/** A row for each part, with its lords, and one for the hunter. */
export const debugPlaces: readonly (readonly DebugPlace[])[] = [
  ...parts.map((_, part) => [
    { id: `area ${part + 1}`, part },
    ...lordsOf(part).map((lord): DebugPlace => ({
      id: lord,
      part,
      lord,
      beginsAt: "greatDoor",
    })),
  ]),
  [{ id: "hunter", part: 0, beginsAt: "hunter" }],
]

export const STRENGTHS = ["right", "none", "all"] as const
export type Strength = (typeof STRENGTHS)[number]

/**
 * How many have gone before, and what gold they have brought home, as somebody comes to
 * each part. Each part is balanced for that: these are the young families of
 * `scripts/balance.mjs`. In the first one it is what a player had spent when it first met
 * the lord there, in its eleventh run.
 */
const SO_FAR = [
  { gone: 10, gold: 1500 },
  { gone: 10, gold: 3000 },
  { gone: 10, gold: 7000 },
  { gone: 14, gold: 14_000 },
  { gone: 15, gold: 20_000 },
]

const names = Object.keys(upgrades) as UpgradeName[]
/** Nobody gets anything from what only another hero can do. */
const isFor = (hero: HeroName) => (name: UpgradeName) =>
  (heroOf(name) ?? hero) === hero

/** One blueprint has come home from each part before, and is made if there is gold. */
const makeGear = (legacy: Legacy, part: number) => {
  for (let at = 0; at < part; at += 1) {
    const known = knownPrints(legacy.gear)
    const item = drawItem(createGear(at, { known }), at)
    if (item) bringHome(legacy.gear, [item])
  }
  const { prints, outfit } = legacy.gear
  const tierOf = (name: PieceName) => offerOf(legacy, name)?.tier ?? -1
  const finest = (Object.keys(prints) as PieceName[]).sort(
    (a, b) => tierOf(b) - tierOf(a),
  )
  for (const name of finest)
    if (!outfit[pieceOf(name).slot]) buyPiece(legacy, name)
}

/** Buys the cheapest thing that helps this hero, again and again. */
const buyUpgrades = (legacy: Legacy, hero: HeroName) => {
  for (;;) {
    const [cheapest] = names
      .filter(isFor(hero))
      .map((name) => ({ name, cost: costOf(legacy, name) ?? Infinity }))
      .sort((a, b) => a.cost - b.cost)
    if (!buy(legacy, cheapest.name)) return
  }
}

type Wanted = Readonly<{ part: number; strength: Strength; hero: HeroName }>

/** The family that this hero is from. But for what it draws next, it is always the same. */
export const debugFamily = (
  { part, strength, hero }: Wanted,
  seed: number,
): Legacy => {
  const legacy = createLegacy(part)
  const { gone, gold } = SO_FAR[part]
  while (legacy.family.length < gone) {
    const [heir] = drawHeirs(legacy)
    legacy.family.push({
      ...heir,
      // Else its hero would be new to the family, and have to practice first.
      hero: legacy.family.length === 0 ? hero : heir.hero,
      gold: 0,
      rooms: 1,
      hasWon: false,
      felledBy: { type: "foe", kind: "candleback", isChampion: false },
    })
  }
  const beaten = parts.slice(0, part).map(({ boss }) => boss)
  Object.assign(legacy, {
    hasHeard: true,
    deepest: part,
    bosses: part,
    met: beaten,
    beaten: Object.fromEntries(beaten.map((hall) => [hall, 1])),
  } satisfies Partial<Legacy>)
  const egg = eggOf(hero)
  if (egg) legacy.levels[egg] = 1
  if (strength === "right") {
    legacy.gold = gold
    makeGear(legacy, part)
    buyUpgrades(legacy, hero)
    legacy.gold = 0
  }
  if (strength === "all") {
    for (const name of names.filter(isFor(hero))) {
      const { levels } = upgrades[name]
      // Some have no last one.
      legacy.levels[name] = levels === Infinity ? 1 : levels
    }
  }
  legacy.random = seedRandom(seed)
  return legacy
}

/** How much a hero sets out with. That it is there at all isn't counted. */
export const debugKit = (wanted: Wanted) => {
  const { levels, gear } = debugFamily(wanted, 0)
  const egg = eggOf(wanted.hero)
  const bought = names.filter((name) => name !== egg)
  return {
    upgrades: bought.reduce((sum, name) => sum + (levels[name] ?? 0), 0),
    pieces: Object.keys(gear.outfit).length,
  }
}
