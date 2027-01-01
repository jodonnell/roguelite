import type { FunName } from "@/src/sim/fun/fun"
import type { HeroName } from "@/src/sim/heroes"
import { createLegacy, type Legacy } from "@/src/sim/legacy"
import type { Levels } from "@/src/sim/upgrades"
import { eggOf } from "@/src/sim/upgrades/eggs"
import { heroes } from "@/src/sim/heroes"
import { type SaveStorage, saveLegacy } from "./save"

/*
 * What an idea that is only tried out begins with: a save of its own, so that the real
 * one is left alone, and a family that has been in the castle for some time, and has
 * every hero at home.
 */

/** What is tried out, and with which hero, if the address says so. */
export type Trying = Readonly<{ name: FunName; hero?: HeroName }>

const WENT: readonly (readonly [string, HeroName])[] = [
  ["Barnaby Underbell", "bellguard"],
  ["Agnes Jugglestone", "miller"],
  ["Jory Bellweather", "foxglove"],
  ["Odalys Pepperpot", "grandmother"],
]

const allHome = (): Levels =>
  Object.fromEntries(
    heroNames.flatMap((name) => {
      const egg = eggOf(name)
      return egg ? [[egg, 1]] : []
    }),
  )

const heroNames = Object.keys(heroes) as HeroName[]

const isHeroName = (name: string | null): name is HeroName =>
  (heroNames as readonly (string | null)[]).includes(name)

export const heroAsked = (name: string | null): HeroName | undefined =>
  isHeroName(name) ? name : undefined

const triedFamily = (seed: number): Legacy => ({
  ...createLegacy(seed),
  hasHeard: true,
  gold: 400,
  levels: { ...allHome(), whetstone: 1, quiltedVest: 1 },
  met: ["bellChamber"],
  family: WENT.map(([name, hero]) => ({
    name,
    hero,
    quirk: "storyteller",
    gold: 0,
    rooms: 5,
    lords: 1,
    hasWon: false,
    felledBy: { type: "foe", kind: "candleback", isChampion: false },
  })),
})

export const funStorage = (
  storage: SaveStorage,
  name: FunName,
  seed: number,
): SaveStorage => {
  const own: SaveStorage = {
    getItem: (key) => storage.getItem(`fun-${name}-${key}`),
    setItem: (key, text) => storage.setItem(`fun-${name}-${key}`, text),
  }
  try {
    if (own.getItem("legacy") === null) saveLegacy(own, triedFamily(seed))
  } catch {
    // It may be forbidden. Then the family begins anew.
  }
  return own
}
