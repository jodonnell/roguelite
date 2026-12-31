import { expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { LevelName } from "@/test/bot/bot"
import { outfitFor, playBoss } from "@/test/bot/measure"

const NAMES = Object.keys(heroes) as HeroName[]
const TRIES = 12
/** He is the last of all: a family has bought nearly everything before it gets to him. */
const SPENT = 80_000

/** Who loses the first fights, which take long, begins with a later one. */
const BEGINS_AT: Partial<Record<HeroName, number>> = {
  grandmother: 4,
  magpie: 2,
}

const fight = (
  hero: HeroName,
  random: number,
  hands: LevelName | "mashing",
  spent: number,
) =>
  playBoss(
    {
      random,
      heir: { name: "Wren", hero, quirk: "storyteller" },
      levels: outfitFor(spent, random),
      level: "expert",
      boss: "recordHall",
    },
    hands,
  )

it.each(NAMES)("a %s of an old family can beat the Stenotaph", (hero) => {
  const seeds = Array.from(
    { length: TRIES },
    (_, i) => i + (BEGINS_AT[hero] ?? 1),
  )
  const isBeaten = seeds.some(
    (seed) => fight(hero, seed, "expert", SPENT).isWon,
  )
  expect(isBeaten).toBe(true)
})

it.each(NAMES)("a %s that only mashes hardly ever does", (hero) => {
  const wins = [1, 2, 3, 4].filter(
    (seed) => fight(hero, seed, "mashing", 0).isWon,
  )
  expect(wins.length).toBeLessThan(2)
})
