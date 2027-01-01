import { createGuild, type Guild } from "@/src/sim/guild"

/**
 * A guild that has sent enough ringers to have met everything there is. All of them
 * were of the kind that the first one is, too.
 */
export const createOldGuild = (seed = 1): Guild => ({
  ...createGuild(seed),
  ringers: Array.from({ length: 12 }, () => ({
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
