import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { playFight } from "./duetBot"

/** Shows that the pair can be beaten without any upgrade and without a hit. */
describe.each(Object.keys(heroes) as HeroName[])("%s", (hero) => {
  it("beats the pair without being hit", () => {
    const fight = playFight(hero, 1)
    expect(fight).toMatchObject({ isWon: true, hits: 0 })
  })
})
