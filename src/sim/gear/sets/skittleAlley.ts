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
      does: "When an enemy dies, others near it are stunned.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(6 * might)
        stats.topples += 16 * might
      },
    },
    threeHoledMitten: {
      name: "Three-Holed Mitten",
      does: "Hit harder, and knock enemies further back.",
      slot: "hand",
      change(stats, might) {
        stats.damage *= 1 + 0.07 * might
        stats.push *= 1 + 0.04 * might
      },
    },
    borrowedSlippers: {
      name: "Borrowed Slippers",
      does: "Dash again sooner. Dashing through enemies hurts them.",
      slot: "feet",
      change(stats, might) {
        stats.dashRest = Math.round(stats.dashRest * (1 - 0.07 * might))
        stats.dashDamage += 0.25 * might
      },
    },
    scoreSlate: {
      name: "Score Slate",
      does: "Your first hit after a dash does far more damage.",
      slot: "keepsake",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.afterDash += 0.4 * might
      },
    },
  },
} satisfies GearSet
