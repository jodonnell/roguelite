import type { HeroName } from "@/src/sim/heroes"
import { createGuild, type Guild } from "@/src/sim/guild"
import { isWildName, type WildName } from "@/src/sim/wild/wild"
import { type SaveStorage, saveGuild } from "./save"

/*
 * What an idea that is only tried out begins with: a save of its own, so that the real
 * one is left alone, and a guild that has been in the castle for some time.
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

const triedGuild = (seed: number): Guild => ({
  ...createGuild(seed),
  hasHeard: true,
  gold: 900,
  levels: { whetstone: 1, quiltedVest: 1 },
  met: ["bellChamber"],
  ringers: WENT.map(([name, hero, lost]) => ({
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
  name: WildName,
  seed: number,
): SaveStorage => {
  const own: SaveStorage = {
    getItem: (key) => storage.getItem(`fun-${name}-${key}`),
    setItem: (key, text) => storage.setItem(`fun-${name}-${key}`, text),
  }
  if (own.getItem("guild") === null) saveGuild(own, triedGuild(seed))
  return own
}
