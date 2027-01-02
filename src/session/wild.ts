import type { HeroName } from "@/src/sim/heroes"
import { createLegacy, type Legacy } from "@/src/sim/legacy"
import { isWildName, type WildName } from "@/src/sim/wild/wild"
import { type SaveStorage, saveLegacy } from "./save"

/*
 * What an idea that is only tried out begins with: a save of its own, so that the real
 * one is left alone, and a family that has been in the castle for some time.
 */

/** Which idea the address asks for, if it asks for one: `/?debug&fun=ribbon`. */
export const wildIn = (query: URLSearchParams): WildName | undefined => {
  const name = query.has("debug") ? query.get("fun") : null
  return isWildName(name) ? name : undefined
}

const WENT: readonly (readonly [string, HeroName, number])[] = [
  ["Barnaby Underbell", "bellguard", 0],
  ["Agnes Jugglestone", "miller", 310],
  ["Jory Bellweather", "foxglove", 275],
  ["Odalys Pepperpot", "grandmother", 420],
]

const triedFamily = (seed: number): Legacy => ({
  ...createLegacy(seed),
  hasHeard: true,
  gold: 900,
  levels: { whetstone: 1, quiltedVest: 1 },
  met: ["bellChamber"],
  family: WENT.map(([name, hero, lost]) => ({
    name,
    hero,
    quirk: "storyteller",
    gold: 0,
    lost,
    rooms: 5,
    lords: 1,
    hasWon: false,
    felledBy: { type: "foe", kind: "candleback", isChampion: false },
  })),
})

export const wildStorage = (
  storage: SaveStorage,
  name: WildName | "oomph",
  seed: number,
): SaveStorage => {
  const own: SaveStorage = {
    getItem: (key) => storage.getItem(`fun-${name}-${key}`),
    setItem: (key, text) => storage.setItem(`fun-${name}-${key}`, text),
  }
  if (own.getItem("legacy") === null) saveLegacy(own, triedFamily(seed))
  return own
}
