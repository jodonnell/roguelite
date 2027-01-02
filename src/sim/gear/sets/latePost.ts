import type { GearSet } from "@/src/sim/gear/piece"
import { onceOrTwice } from "@/src/sim/gear/tiers"

/** For who is never hit, as there is no time for it. */
export const latePost = {
  name: "Late Post",
  aim: "speed, and never being hit",
  two: "Kill to get faster and stronger, until hurt.",
  four: "Every swing throws a letter ahead.",
  pieces: {
    envelopeHat: {
      name: "Envelope Hat",
      does: "Dash one more time in a row.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.dashes += onceOrTwice(might)
      },
    },
    stampGlove: {
      name: "Stamp Glove",
      does: "Hit harder and run faster.",
      slot: "hand",
      change(stats, might) {
        stats.damage *= 1 + 0.05 * might
        stats.speed *= 1 + 0.012 * might
      },
    },
    puddleSkippers: {
      name: "Puddle Skippers",
      does: "Run much faster. Dashing through enemies hurts them.",
      slot: "feet",
      change(stats, might) {
        stats.speed *= 1 + 0.03 * might
        stats.dashDamage += 0.3 * might
      },
    },
    unpostedLetter: {
      name: "Unposted Letter",
      does: "Hits from behind do far more damage.",
      slot: "keepsake",
      change(stats, might) {
        stats.speed *= 1 + 0.01 * might
        stats.backstab += 0.2 * might
      },
    },
  },
} satisfies GearSet
