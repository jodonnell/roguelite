import { expect, it } from "vitest"
import { playFight } from "./duetBot"

/** It thinks a lot, and may have to share the computer. */
const PATIENCE_MS = 90_000

/** `duetHarder.test.ts` has the others. */
it(
  "a hero without any upgrade can beat the pair without being hit",
  () => {
    expect(playFight("bellguard", 1)).toMatchObject({ isWon: true, hits: 0 })
  },
  PATIENCE_MS,
)
