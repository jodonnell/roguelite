import type { GearSet } from "@/src/sim/gear/piece"

/** For who has little left, and likes it that way. */
export const smallHours = {
  name: "Small Hours",
  aim: "living on little",
  two: "Below half health: 50% more damage.",
  four: "Below half health, your hits heal you.",
  pieces: {
    snufferHat: {
      name: "Snuffer Hat",
      does: "After you are hit, you are safe for longer.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.mercy += 0.25 * might
      },
    },
    drippingCloak: {
      name: "Dripping Cloak",
      does: "Plunges leave flames where you land.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(8 * might)
        stats.flames += Math.ceil(might / 2)
      },
    },
    burntMitten: {
      name: "Burnt Mitten",
      does: "Enemies you hit go on burning.",
      slot: "hand",
      change(stats, might) {
        stats.burns += 0.35 * might
      },
    },
    coldSlippers: {
      name: "Cold Slippers",
      does: "Run faster. Kills heal you.",
      slot: "feet",
      change(stats, might) {
        stats.speed *= 1 + 0.018 * might
        stats.healthPerFoe += Math.ceil(might / 2)
      },
    },
  },
} satisfies GearSet
