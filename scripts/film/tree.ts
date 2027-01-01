import type { HeroName } from "@/src/sim/heroes"
import { type Legacy } from "@/src/sim/legacy"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { heroOf } from "@/src/sim/upgrades/tree"
import { createOldFamily } from "../../test/sim/family"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./stage"

const names = Object.keys(upgrades) as UpgradeName[]

/** The page of the hen with this one chosen, in a family that has all others. */
const atFeather = (chosen: UpgradeName, level: number) => (): Scene => {
  const hero: HeroName = heroOf(chosen) ?? "bellguard"
  const levels: Levels = Object.fromEntries(
    names.map((name) => [name, Math.min(upgrades[name].levels, 3)]),
  )
  levels[chosen] = level
  const old = createOldFamily()
  // Its own upgrades open once one of its kind has gone.
  const family = old.family.map((one) => ({ ...one, hero }))
  const legacy: Legacy = { ...old, family, gold: 9000, levels }
  legacy.deepest = 5
  const ringer = { ...newRun().ringer, hero }
  const screen = { name: "upgrades", ringer, chosen, refusals: 0 } as const
  return { game: gameWith(screen, legacy), steps: 190, paints: 5000, step() {} }
}

/** Each upgrade on its page, as its first level would be bought, and its last. */
export const treeFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    names.flatMap((name) => [
      [`tree-${name}`, atFeather(name, 0)],
      [
        `tree-last-${name}`,
        atFeather(name, Math.min(upgrades[name].levels, 9) - 1),
      ],
    ]),
  )
