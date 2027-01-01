import { createLegacy, type Legacy } from "@/src/sim/legacy"

/**
 * A family that has sent enough ringers to have met everything there is. All of them
 * were of the kind that the first one is, too.
 */
export const createOldFamily = (seed = 1): Legacy => ({
  ...createLegacy(seed),
  family: Array.from({ length: 12 }, () => ({
    name: "Somebody Else",
    hero: "bellguard",
    quirk: "storyteller",
    gold: 0,
    rooms: 1,
    hasWon: false,
    // Some of them got as far as to a lord, so it needs no more help.
    lords: 1,
  })),
})
