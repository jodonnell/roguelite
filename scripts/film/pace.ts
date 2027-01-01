import type { HeroName } from "@/src/sim/heroes"
import { createLegacy, endRun, type Legacy } from "@/src/sim/legacy"
import type { Levels, UpgradeName } from "@/src/sim/upgrades"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./stage"

const HEROES: readonly HeroName[] = ["bellguard", "foxglove", "miller"]

/** A family whose last ringers have brought home so much each. */
const familyWith = (
  gold: number,
  levels: Levels,
  brought: readonly number[],
): Legacy => {
  const legacy = createLegacy(1)
  legacy.family = brought.map((one, i) => ({
    ...newRun().ringer,
    hero: HEROES[i % HEROES.length],
    gold: one,
    rooms: 5,
    hasWon: false,
  }))
  return Object.assign(legacy, { gold, levels, deepest: 1 })
}

const EARLY = {
  levels: { cloudBoots: 1, porridge: 1, quiltedVest: 1, whetstone: 2 },
  brought: [200, 91, 48],
} as const
const LATER = {
  levels: {
    cloudBoots: 2,
    porridge: 3,
    quiltedVest: 2,
    whetstone: 3,
    deepPurse: 2,
    dogEar: 1,
    swallowRibbon: 2,
    brambleGarters: 2,
    luckyPenny: 2,
    nimbleWrists: 2,
    heavyHandle: 1,
    honeyThimble: 2,
    warmPie: 1,
    beekeeperComes: 1,
  },
  brought: [200, 91, 48, 320, 610, 233, 905, 740, 1290, 1012],
} as const

type Family = Readonly<{ levels: Levels; brought: readonly number[] }>

const atHen =
  ({ levels, brought }: Family, gold: number, chosen: UpgradeName) =>
  (): Scene => {
    const legacy = familyWith(gold, { ...levels }, brought)
    const { ringer } = newRun()
    const screen = { name: "upgrades", ringer, chosen, refusals: 0 } as const
    return { game: gameWith(screen, legacy), steps: 190, step() {} }
  }

/** The page after a fall to the hunter. */
const felled = (): Scene => {
  const run = newRun()
  const gold = 480
  const taken = gold - Math.floor(gold * run.stats.homeShare)
  const { hero, name } = run.ringer
  Object.assign(run, {
    ending: "fallen",
    felledBy: { type: "foe", kind: "vespergilt", isChampion: false },
    gold: gold - taken,
    hoard: {
      ...run.hoard,
      gold: taken,
      taken,
      felled: 1,
      kept: [{ hero, name, gold: taken }],
    },
  })
  const legacy = familyWith(0, { ...EARLY.levels }, EARLY.brought)
  endRun(legacy, run)
  const screen = {
    name: "summary",
    run,
    hasLight: true,
    opened: [],
  } as const
  return { game: gameWith(screen, legacy), steps: 420, step() {} }
}

/** How near things are, on the pages that say so. */
export const paceFilms: Readonly<Record<string, () => Scene>> = {
  "pace-poor": atHen(EARLY, 48, "porridge"),
  "pace-early": atHen(EARLY, 130, "porridge"),
  "pace-later": atHen(LATER, 410, "heavyHandle"),
  "pace-felled": felled,
}
