import type { GearSet } from "@/src/sim/gear/piece"

/** For who likes the spell keys, and a fight around a light of its own. */
export const lamplighter = {
  name: "Lamplighter",
  aim: "spells",
  two: "Swings send fireflies. Spells charge twice as fast.",
  four: "Spells and specials leave a lamp that shoots.",
  pieces: {
    lanternHat: {
      name: "Lantern Hat",
      does: "Fireflies fly out as you swing.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.strays += Math.ceil(might / 2)
      },
    },
    mothCoat: {
      name: "Moth-Eaten Coat",
      does: "In each room, a moth takes a hit for you.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(9 * might)
        stats.casts += 1
        stats.moths += Math.ceil(might / 2.7)
      },
    },
    ladderBoots: {
      name: "Ladder Boots",
      does: "Plunges hit harder and bounce you higher.",
      slot: "feet",
      change(stats, might) {
        stats.plunge += 0.2 * might
        stats.bounce += 0.55 * might
      },
    },
    jarOfDusk: {
      name: "Jar of Dusk",
      does: "A firefly flies out as you swing, and hits several.",
      slot: "keepsake",
      change(stats, might) {
        stats.health += Math.round(3 * might)
        stats.strays += 1
        stats.helpings += Math.ceil(might / 2)
      },
    },
  },
  change(stats) {
    stats.strays += 1
  },
} satisfies GearSet
