import type { GearSet } from "@/src/sim/gear/piece"

/** For who strikes once. */
export const sundayBell = {
  name: "Sunday Bell",
  aim: "one mighty hit",
  two: "First hit on an enemy: +50% damage.",
  four: "Don't attack for 3 seconds: then triple damage.",
  pieces: {
    bellBonnet: {
      name: "Bell Bonnet",
      does: "Your first hit stuns any enemy but a boss.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(6 * might)
        stats.awe += 25 * might
      },
    },
    ropeGirdle: {
      name: "Rope-Puller's Girdle",
      does: "Much more health. Your hits push enemies further back.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(10 * might)
        stats.push *= 1 + 0.07 * might
      },
    },
    clapperMitt: {
      name: "Clapper Mitt",
      does: "Hit harder than with any other glove.",
      slot: "hand",
      change(stats, might) {
        stats.damage *= 1 + 0.09 * might
      },
    },
    stoneClogs: {
      name: "Stone Clogs",
      does: "Plunges hit far harder, and all around you.",
      slot: "feet",
      change(stats, might) {
        stats.plunge += 0.16 * might
        stats.slamReach += Math.round(90 + 25 * might)
      },
    },
  },
} satisfies GearSet
