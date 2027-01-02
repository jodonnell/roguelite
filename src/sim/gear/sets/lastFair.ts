import type { GearSet } from "@/src/sim/gear/piece"
import { TAKEN_WITHIN } from "@/src/sim/loot"

/** For who is in it for the money, and throws it about. */
export const lastFair = {
  name: "Last Fair",
  aim: "coins that hit",
  two: "Coins you pick up fly at enemies.",
  four: "Every hit also throws a coin.",
  pieces: {
    paperCrown: {
      name: "Paper Crown",
      does: "Some hits do double damage.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(6 * might)
        stats.luck += 0.05 * might
      },
    },
    barkersWaistcoat: {
      name: "Barker's Waistcoat",
      does: "More gold, and coins fly to you from afar.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(9 * might)
        stats.goldShare += 0.05 * might
        stats.coinReach += TAKEN_WITHIN * might
      },
    },
    quoitCuff: {
      name: "Quoit Cuff",
      does: "Every third swing also throws a ring.",
      slot: "hand",
      change(stats, might) {
        stats.quoits += 0.25 * might
      },
    },
    goldfishBowl: {
      name: "Goldfish Bowl",
      does: "Kills heal you. Dashing through enemies hurts them.",
      slot: "keepsake",
      change(stats, might) {
        stats.dashDamage += 0.2 * might
        stats.healthPerFoe += Math.ceil(might / 2)
      },
    },
  },
} satisfies GearSet
