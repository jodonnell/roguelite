import type { GearSet } from "@/src/sim/gear/piece"

/** For who likes the spell keys, and a fight around a light of its own. */
export const lamplighter = {
  name: "Lamplighter",
  aim: "spells",
  two: "A firefly flies out with your swings now and then. A found spell is ready twice as soon.",
  four: "Your knack, or a found spell, leaves a lamp. While you stand in its light, your swings send out fireflies.",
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
        stats.casts += 1
        // Only the witch has any of her own.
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
        stats.fireflyRest *= 1 - 0.09 * might
        stats.fireflyRest = Math.round(stats.fireflyRest)
      },
    },
  },
  change(stats) {
    stats.strays += 1
  },
} satisfies GearSet
