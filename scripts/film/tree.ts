import type { HeroName } from "@/src/sim/heroes"
import { buy, costOf, type Legacy } from "@/src/sim/legacy"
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
  const heir = { ...newRun().heir, hero }
  const screen = { name: "upgrades", heir, chosen, refusals: 0 } as const
  return { game: gameWith(screen, legacy), steps: 190, paints: 5000, step() {} }
}

/** It is bought after a moment, and whoever goes next shows it off. */
const buying = (chosen: UpgradeName, level: number) => (): Scene => {
  const scene = atFeather(chosen, level)()
  return {
    ...scene,
    steps: 260,
    step(_, at) {
      const { legacy } = scene.game
      legacy.gold = Math.max(legacy.gold, costOf(legacy, chosen) ?? 0)
      if (at === 60) buy(legacy, chosen)
    },
  }
}

/** Each upgrade on its page, as its first level would be bought, and its last. */
export const treeFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    names.flatMap((name) => [
      [`tree-${name}`, atFeather(name, 0)],
      [`buy-${name}`, buying(name, 0)],
      [
        `buy-second-${name}`,
        buying(name, Math.min(1, upgrades[name].levels - 1)),
      ],
      [
        `tree-last-${name}`,
        atFeather(name, Math.min(upgrades[name].levels, 9) - 1),
      ],
    ]),
  )
