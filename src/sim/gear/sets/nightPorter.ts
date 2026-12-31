import type { GearSet } from "@/src/sim/gear/piece"

/** The whole harm of a blow never goes away, however much is worn. */
const MOST_STEADY = 0.8

/** For who waits, and lets them come. */
export const nightPorter = {
  name: "Night Porter",
  aim: "blocking and patience",
  two: "Stand still for a moment, and a door shuts before you. It takes one blow.",
  four: "The door is thrown open when it is struck. It hits all who are near, and your next blow is twice as hard.",
  pieces: {
    knockerCap: {
      name: "Knocker Cap",
      blurb: "Whoever hits it is answered. That is what knockers are for.",
      slot: "head",
      made: ["brass", "lead"],
      change(stats, might) {
        stats.health += Math.round(8 * might)
        stats.answer += 0.2 * might
      },
    },
    hingedWaistcoat: {
      name: "Hinged Waistcoat",
      blurb: "Opens inwards. It is hard to push over a wall.",
      slot: "body",
      made: ["lead", "brass"],
      change(stats, might) {
        stats.health += Math.round(12 * might)
        stats.weight *= 1 + 0.12 * might
      },
    },
    doorstopFist: {
      name: "Doorstop Fist",
      blurb: "What it is in the middle of, it finishes.",
      slot: "hand",
      made: ["lead", "wax"],
      change(stats, might) {
        const left = MOST_STEADY - stats.steadiness
        stats.damage *= 1 + 0.06 * might
        stats.steadiness += Math.max(0, left) * 0.16 * might
      },
    },
    wrongKeys: {
      name: "Ring of Wrong Keys",
      blurb: "None of them fits. One learns to take one's time.",
      slot: "keepsake",
      made: ["brass", "thread"],
      change(stats, might) {
        stats.health += Math.round(4 * might)
        stats.patience += 0.3 * might
      },
    },
  },
} satisfies GearSet
