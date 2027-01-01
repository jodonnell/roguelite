import type { HeroName } from "@/src/sim/heroes"
import { KIN_NAMES, type KinName } from "@/src/sim/kin/kin"
import { type Ancestor, createLegacy, type Legacy } from "@/src/sim/legacy"
import { type SaveStorage, saveLegacy } from "./save"

/*
 * What an idea about the family begins with: a save of its own, so that the real one is
 * left alone, and a family that has been in the castle for some time.
 */

/** Which idea the page was asked for, if any. Without `debug` there is none. */
export const kinFrom = (query: URLSearchParams): KinName | undefined =>
  query.has("debug")
    ? KIN_NAMES.find((name) => name === query.get("fun"))
    : undefined

type Went = Readonly<{
  name: string
  hero: HeroName
  quirk: Ancestor["quirk"]
  /** What it came home with, if it did. */
  home?: number
}>

const WENT: Readonly<Record<KinName, readonly Went[]>> = {
  piggyback: [
    { name: "Agnes Jugglestone", hero: "miller", quirk: "greenFingers" },
    { name: "Barnaby Underbell", hero: "bellguard", quirk: "wellMannered" },
    { name: "Odalys Pepperpot", hero: "grandmother", quirk: "storyteller" },
  ],
  relief: [
    { name: "Agnes Jugglestone", hero: "miller", quirk: "greenFingers" },
    {
      name: "Barnaby Underbell",
      hero: "bellguard",
      quirk: "wellMannered",
      home: 90,
    },
    {
      name: "Jory Bellweather",
      hero: "magpie",
      quirk: "springHeels",
      home: 160,
    },
    {
      name: "Odalys Pepperpot",
      hero: "grandmother",
      quirk: "storyteller",
      home: 240,
    },
  ],
}

const triedFamily = (name: KinName, seed: number): Legacy => ({
  ...createLegacy(seed),
  hasHeard: true,
  gold: 300,
  levels: { whetstone: 1, quiltedVest: 1 },
  met: ["bellChamber"],
  family: WENT[name].map(({ home, ...heir }) => ({
    ...heir,
    gold: home ?? 0,
    rooms: 5,
    hasWon: false,
    cameHome: home !== undefined,
    felledBy:
      home === undefined
        ? { type: "foe", kind: "candleback", isChampion: false }
        : null,
  })),
})

export const kinStorage = (
  storage: SaveStorage,
  name: KinName,
  seed: number,
): SaveStorage => {
  const own: SaveStorage = {
    getItem: (key) => storage.getItem(`fun-${name}-${key}`),
    setItem: (key, text) => storage.setItem(`fun-${name}-${key}`, text),
  }
  if (own.getItem("legacy") === null) saveLegacy(own, triedFamily(name, seed))
  return own
}
