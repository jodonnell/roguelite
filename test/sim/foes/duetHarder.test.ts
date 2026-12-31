import { describe, expect, it } from "vitest"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { playFight } from "./duetBot"

/** It thinks a lot, and may have to share the computer. */
const PATIENCE_MS = 90_000
/**
 * Whole fights take minutes at GitHub. The pair is at its hardest once it has lost some
 * of its health, so each hero shows that part. With SOAK they play all of it.
 */
const LEFT = process.env.SOAK ? 1 : 0.45

const others = Object.keys(heroes).filter((hero) => hero !== "bellguard")

describe.each(others as HeroName[])("%s, without any upgrade", (hero) => {
  it(
    "beats the pair at its hardest without being hit",
    () => {
      const fight = playFight(hero, 1, 0, LEFT)
      expect(fight).toMatchObject({ isWon: true, hits: 0 })
    },
    PATIENCE_MS,
  )
})
