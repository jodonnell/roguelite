import type { GearSet } from "@/src/sim/gear/piece"
import { onceOrTwice } from "@/src/sim/gear/tiers"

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
      does: "Each jump hits the enemies around your feet.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(5 * might)
        stats.gust += 0.25 * might
      },
    },
    kiteJacket: {
      name: "Kite Jacket",
      does: "More health. Plunges hit harder.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(9 * might)
        stats.plunge += 0.1 * might
      },
    },
    tiptoeShoes: {
      name: "Tiptoe Shoes",
      does: "Run faster, and bounce higher off enemies.",
      slot: "feet",
      change(stats, might) {
        stats.health += Math.round(4 * might)
        stats.speed *= 1 + 0.02 * might
        stats.bounce += 0.55 * might
      },
    },
    spoolOfString: {
      name: "Spool of String",
      does: "Jump one more time in the air.",
      slot: "keepsake",
      change(stats, might) {
        stats.health += Math.round(3 * might)
        stats.airJumps += onceOrTwice(might)
      },
    },
  },
  change(stats) {
    stats.floatSpeed = Math.min(GLIDES, stats.floatSpeed ?? GLIDES)
  },
} satisfies GearSet
