import type { GearSet } from "@/src/sim/gear/piece"

/** For who sees a crowd, and looks for the one in front. */
export const skittleAlley = {
  name: "Skittle Alley",
  aim: "knocking over crowds",
  two: "Enemies you hit fly into others.",
  four: "Dash into enemies: you are the ball.",
  pieces: {
    kingpinHat: {
      name: "Kingpin Hat",
      blurb: "It wobbles, but has never once gone over.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(6 * might)
        stats.push *= 1 + 0.05 * might
      },
    },
    threeHoledMitten: {
      name: "Three-Holed Mitten",
      blurb: "For a thumb and two of its friends.",
      slot: "hand",
      change(stats, might) {
        stats.damage *= 1 + 0.07 * might
        stats.push *= 1 + 0.04 * might
      },
    },
    borrowedSlippers: {
      name: "Borrowed Slippers",
      blurb: "They have to be back by ten.",
      slot: "feet",
      change(stats, might) {
        stats.speed *= 1 + 0.018 * might
        stats.dashDamage += 0.25 * might
      },
    },
    scoreSlate: {
      name: "Score Slate",
      blurb:
        "Somebody has chalked you up as the winner. It looks like your hand.",
      slot: "keepsake",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.damage *= 1 + 0.03 * might
      },
    },
  },
} satisfies GearSet
