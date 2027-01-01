import type { GearSet } from "@/src/sim/gear/piece"

/** How fast it still falls while jump is held. */
const GLIDES = 6

/** For who would rather not come down. */
export const kiteWeather = {
  name: "Kite Weather",
  aim: "fighting in the air",
  two: "Hold jump: glide. In air: +40% damage.",
  four: "Hit in the air, then jump again.",
  pieces: {
    windsockCap: {
      name: "Windsock Cap",
      blurb: "It points to where you are going, and is often wrong.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.speed *= 1 + 0.012 * might
      },
    },
    kiteJacket: {
      name: "Kite Jacket",
      blurb: "Folds out at the back. Go through doors sideways.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(9 * might)
        stats.plunge += 0.1 * might
      },
    },
    tiptoeShoes: {
      name: "Tiptoe Shoes",
      blurb: "They know the floor only by sight.",
      slot: "feet",
      change(stats, might) {
        stats.health += Math.round(4 * might)
        stats.speed *= 1 + 0.02 * might
        stats.bounce += 0.55 * might
      },
    },
    spoolOfString: {
      name: "Spool of String",
      blurb: "Somebody up there has hold of the other end.",
      slot: "keepsake",
      change(stats, might) {
        stats.health += Math.round(3 * might)
        stats.damage *= 1 + 0.045 * might
      },
    },
  },
  change(stats) {
    stats.floatSpeed = Math.min(GLIDES, stats.floatSpeed ?? GLIDES)
  },
} satisfies GearSet
