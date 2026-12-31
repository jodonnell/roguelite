import type { HeroName } from "@/src/sim/heroes"
import { createLegacy, type Legacy } from "@/src/sim/legacy"

/**
 * A family that has sent enough heirs to have met everything there is. None of them
 * was of a kind that an upgrade waits for.
 */
export const createOldFamily = (seed = 1): Legacy => ({
  ...createLegacy(seed),
  family: Array.from({ length: 12 }, () => ({
    name: "Somebody",
    hero: "nobody" as HeroName,
    quirk: "storyteller",
    gold: 0,
    rooms: 1,
    hasWon: false,
  })),
})
