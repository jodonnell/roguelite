import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { playFight } from "./duetBot"

/** It thinks a lot, and may have to share the computer. */
const PATIENCE_MS = 40_000

/** Shows that the pair can be beaten without any upgrade and without a hit. */
describe.each(Object.keys(heroes) as HeroName[])("%s", (hero) => {
  it(
    "beats the pair without being hit",
    () => {
      const fight = playFight(hero, 2)
      expect(fight).toMatchObject({ isWon: true, hits: 0 })
    },
    PATIENCE_MS,
  )
})
