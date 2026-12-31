import type { GearSet } from "@/src/sim/gear/piece"

const LEAST_REST = 12

/** What somebody without fireflies gets by two pieces. */
const BORROWED = { fireflyDamage: 9, fireflyRest: 60 }

/** For who has a spell, and wants it back sooner. */
export const lamplighter = {
  name: "Lamplighter",
  aim: "spells",
  two: "Each hit brings your spell back sooner. A firefly joins those who have none.",
  four: "Your spell leaves a lamp. While you stand in its light, your swings send out fireflies.",
  pieces: {
    lanternHat: {
      name: "Lantern Hat",
      blurb: "Somebody lives in it. They keep odd hours.",
      slot: "head",
      made: ["glass", "brass"],
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.strays += Math.ceil(might / 2)
      },
    },
    mothCoat: {
      name: "Moth-Eaten Coat",
      blurb: "The light gets out through the holes.",
      slot: "body",
      made: ["thread", "wax"],
      change(stats, might) {
        stats.health += Math.round(9 * might)
        stats.fireflyDamage *= 1 + 0.12 * might
      },
    },
    ladderBoots: {
      name: "Ladder Boots",
      blurb: "Two rungs each. One bounces higher from up there.",
      slot: "feet",
      made: ["brass", "wax"],
      change(stats, might) {
        stats.speed *= 1 + 0.02 * might
        stats.bounce += 0.8 * might
      },
    },
    jarOfDusk: {
      name: "Jar of Dusk",
      blurb: "The last of a good evening. Fireflies like it in there.",
      slot: "keepsake",
      made: ["glass", "thread"],
      change(stats, might) {
        stats.health += Math.round(3 * might)
        stats.helpings += Math.ceil(might / 2)
        const { fireflyRest } = stats
        if (fireflyRest <= LEAST_REST) return
        const rest = Math.round(fireflyRest * (1 - 0.09 * might))
        stats.fireflyRest = Math.max(LEAST_REST, rest)
      },
    },
  },
  change(stats) {
    if (stats.fireflies > 0) return
    stats.fireflies = 1
    Object.assign(stats, BORROWED)
  },
} satisfies GearSet
