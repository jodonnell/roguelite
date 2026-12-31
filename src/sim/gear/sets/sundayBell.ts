import type { GearSet } from "@/src/sim/gear/piece"

/** For who strikes once. */
export const sundayBell = {
  name: "Sunday Bell",
  aim: "one mighty blow",
  two: "Your first blow on a foe is half as hard again.",
  four: "Hold your blows for three seconds, and the next is three times as hard. It rings, and hits all who are near.",
  pieces: {
    bellBonnet: {
      name: "Bell Bonnet",
      blurb: "Tied under the chin, or it would leave with the noise.",
      slot: "head",
      made: ["brass", "thread"],
      change(stats, might) {
        stats.health += Math.round(6 * might)
        stats.damage *= 1 + 0.04 * might
      },
    },
    ropeGirdle: {
      name: "Rope-Puller's Girdle",
      blurb: "Holds up the trousers, and in a pinch the tower.",
      slot: "body",
      made: ["thread", "lead"],
      change(stats, might) {
        stats.health += Math.round(10 * might)
        stats.push *= 1 + 0.12 * might
      },
    },
    clapperMitt: {
      name: "Clapper Mitt",
      blurb: "One finger, and it is a heavy one.",
      slot: "hand",
      made: ["brass", "lead"],
      change(stats, might) {
        stats.damage *= 1 + 0.09 * might
      },
    },
    stoneClogs: {
      name: "Stone Clogs",
      blurb: "The floor makes way. It has met them before.",
      slot: "feet",
      made: ["lead", "glass"],
      change(stats, might) {
        stats.plunge += 0.16 * might
        stats.slamReach += Math.round(90 + 25 * might)
      },
    },
  },
} satisfies GearSet
