import type { GearSet } from "@/src/sim/gear/piece"

/** For who is in it for the money, and throws it about. */
export const lastFair = {
  name: "Last Fair",
  aim: "coins that hit",
  two: "Coins you pick up fly at enemies.",
  four: "Every hit also throws a coin.",
  pieces: {
    paperCrown: {
      name: "Paper Crown",
      blurb: "Won at the third throw. The king has asked for it back.",
      slot: "head",
      made: ["thread", "glass"],
      change(stats, might) {
        stats.health += Math.round(6 * might)
        stats.damage *= 1 + 0.03 * might
      },
    },
    barkersWaistcoat: {
      name: "Barker's Waistcoat",
      blurb: "It has seven pockets, and tells everybody about them.",
      slot: "body",
      made: ["thread", "brass"],
      change(stats, might) {
        stats.health += Math.round(9 * might)
        stats.goldShare += 0.05 * might
      },
    },
    quoitCuff: {
      name: "Quoit Cuff",
      blurb: "It always lands on somebody.",
      slot: "hand",
      made: ["brass", "wax"],
      change(stats, might) {
        stats.damage *= 1 + 0.08 * might
      },
    },
    goldfishBowl: {
      name: "Goldfish Bowl",
      blurb:
        "The fish is glad about each foe that falls. So are you, a little.",
      slot: "keepsake",
      made: ["glass", "lead"],
      change(stats, might) {
        stats.dashDamage += 0.2 * might
        stats.healthPerFoe += Math.round(might)
      },
    },
  },
} satisfies GearSet
