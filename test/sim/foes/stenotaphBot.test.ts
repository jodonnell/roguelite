import { expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { LevelName } from "@/test/bot/bot"
import { outfitFor, playBoss } from "@/test/bot/measure"

const NAMES = Object.keys(heroes) as HeroName[]
/** Nearly every fight is won, so that it hardly ever takes a second. */
const SEEDS = [1, 2, 3, 4]
/** He is the last of all: a family has bought nearly everything before it gets to him. */
const SPENT = 80_000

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
  const isBeaten = SEEDS.some(
    (seed) => fight(hero, seed, "expert", SPENT).isWon,
  )
  expect(isBeaten).toBe(true)
})

it.each(NAMES)("a %s that only mashes hardly ever does", (hero) => {
  const wins = SEEDS.filter((seed) => fight(hero, seed, "mashing", 0).isWon)
  expect(wins.length).toBeLessThan(2)
})
