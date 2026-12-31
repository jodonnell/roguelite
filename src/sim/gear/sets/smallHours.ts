import type { GearSet } from "@/src/sim/gear/piece"

/** For who has little left, and likes it that way. */
export const smallHours = {
  name: "Small Hours",
  aim: "living on little",
  two: "Below half of your health, your blows are a quarter harder.",
  four: "Below half, your hits give a little health back. And once in each room, a blow that would fell you leaves you one breath.",
  pieces: {
    snufferHat: {
      name: "Snuffer Hat",
      blurb: "It fits over any bright idea.",
      slot: "head",
      made: ["wax", "brass"],
      change(stats, might) {
        stats.health += Math.round(3 * might)
        stats.damage *= 1 + 0.055 * might
      },
    },
    drippingCloak: {
      name: "Dripping Cloak",
      blurb: "Where you come down hard, it goes on burning.",
      slot: "body",
      made: ["wax", "thread"],
      change(stats, might) {
        stats.health += Math.round(8 * might)
        stats.flames += Math.ceil(might / 2)
      },
    },
    burntMitten: {
      name: "Burnt Mitten",
      blurb: "It has been in the fire, and out again.",
      slot: "hand",
      made: ["wax", "glass"],
      change(stats, might) {
        stats.damage *= 1 + 0.08 * might
      },
    },
    coldSlippers: {
      name: "Cold Slippers",
      blurb: "Each foe that falls warms them up a little.",
      slot: "feet",
      made: ["thread", "wax"],
      change(stats, might) {
        stats.speed *= 1 + 0.025 * might
        stats.healthPerFoe += Math.round(might)
      },
    },
  },
} satisfies GearSet
