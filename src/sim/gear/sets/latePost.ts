import type { GearSet } from "@/src/sim/gear/piece"

/** For who is never hit, as there is no time for it. */
export const latePost = {
  name: "Late Post",
  aim: "speed, and never being hit",
  two: "Each kill: faster and stronger, until hurt.",
  four: "Every swing throws a letter ahead.",
  pieces: {
    envelopeHat: {
      name: "Envelope Hat",
      blurb: "Addressed to somebody ahead of you.",
      slot: "head",
      made: ["thread", "wax"],
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.speed *= 1 + 0.02 * might
      },
    },
    stampGlove: {
      name: "Stamp Glove",
      blurb: "Whatever it stamps is sent off at once.",
      slot: "hand",
      made: ["wax", "lead"],
      change(stats, might) {
        stats.damage *= 1 + 0.05 * might
        stats.speed *= 1 + 0.02 * might
      },
    },
    puddleSkippers: {
      name: "Puddle Skippers",
      blurb: "They have never been wet. They are very proud of it.",
      slot: "feet",
      made: ["thread", "glass"],
      change(stats, might) {
        stats.speed *= 1 + 0.045 * might
        stats.dashDamage += 0.3 * might
      },
    },
    unpostedLetter: {
      name: "Unposted Letter",
      blurb: "Best handed over from behind, and not in person.",
      slot: "keepsake",
      made: ["thread", "wax"],
      change(stats, might) {
        stats.speed *= 1 + 0.015 * might
        stats.backstab += 0.2 * might
      },
    },
  },
} satisfies GearSet
