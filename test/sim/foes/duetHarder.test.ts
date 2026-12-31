import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { playFight } from "./duetBot"

/**
 * Whole fights take minutes at GitHub. The pair is at its hardest once it has lost some
 * of its health, so each hero shows that part. With SOAK they play all of it.
 */
const LEFT = process.env.SOAK ? 1 : 0.35

const SEEDS = [1, 2, 3, 4]

const others = Object.keys(heroes).filter((hero) => hero !== "bellguard")

describe.each(others as HeroName[])("%s, without any upgrade", (hero) => {
  it("beats the pair at its hardest without being hit", () => {
    // The bot slips now and then. One fight without a scratch shows that it can be done.
    const isUnhurt = SEEDS.some((seed) => {
      const { isWon, hits } = playFight(hero, seed, 0, LEFT)
      expect(isWon).toBe(true)
      return hits === 0
    })
    expect(isUnhurt).toBe(true)
  })
})
