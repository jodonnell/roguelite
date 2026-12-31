import { expect, it } from "vitest"
import { playFight } from "./duetBot"

/** `duetHarder.test.ts` has the others. */
it("a hero without any upgrade can beat the pair without being hit", () => {
  expect(playFight("bellguard", 3)).toMatchObject({ isWon: true, hits: 0 })
})
