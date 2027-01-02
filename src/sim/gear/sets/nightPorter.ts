import type { GearSet } from "@/src/sim/gear/piece"

/** The whole harm of a blow never goes away, however much is worn. */
const MOST_STEADY = 0.8

/** For who waits, and lets them come. */
export const nightPorter = {
  name: "Night Porter",
  aim: "blocking and patience",
  two: "Stand still: a door blocks the next hit.",
  four: "A blocked hit blasts all enemies nearby.",
  pieces: {
    knockerCap: {
      name: "Knocker Cap",
      does: "When you are hit, all enemies nearby are hit back.",
      slot: "head",
      change(stats, might) {
        stats.health += Math.round(8 * might)
        stats.answer += 0.2 * might
      },
    },
    hingedWaistcoat: {
      name: "Hinged Waistcoat",
      does: "Much more health. Hits throw you less far.",
      slot: "body",
      change(stats, might) {
        stats.health += Math.round(12 * might)
        stats.weight *= 1 + 0.12 * might
      },
    },
    doorstopFist: {
      name: "Doorstop Fist",
      does: "Hit harder. Hits hurt less while you swing.",
      slot: "hand",
      change(stats, might) {
        const left = MOST_STEADY - stats.steadiness
        stats.damage *= 1 + 0.06 * might
        stats.steadiness += Math.max(0, left) * 0.13 * might
      },
    },
    wrongKeys: {
      name: "Ring of Wrong Keys",
      does: "Stand still a moment: your next hit is far harder.",
      slot: "keepsake",
      change(stats, might) {
        stats.health += Math.round(4 * might)
        stats.patience += 0.3 * might
      },
    },
  },
} satisfies GearSet
