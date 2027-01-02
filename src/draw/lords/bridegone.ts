import { WAKE_STEPS } from "@/src/sim/foes/bridegone"
import { brim } from "../quirks/brim"
import type { LordLook } from "./look"

export const bridegone: LordLook<"bridegone"> = {
  deeds: {
    boots: ["Booted out", "lucky boots"],
    feet: ["Run over", "cold feet"],
    bow: ["Bowed out", "deepest bow"],
    spring: ["Hung out to dry", "leap off the line"],
    string: ["Kettled", "kettles on a string"],
  },
  says: {
    comes: [
      "# wouldn't take no. It took my",
      "# caught up with me. And with my",
      "I told #, and I tell you: mind my",
    ],
    pleased: ["I did say no to #, too.", "Tell #: it isn't you, it's me."],
  },
  falls: [
    "The Bridegone stopped. He hadn't planned for that.",
    "She had run too. He is off to ask her which way.",
    "A hundred years late, and still not dressed for it.",
  ],
  wakeSteps: WAKE_STEPS,
  // He runs on: see `runaways.ts`.
  parting: { most: "clatters" },
  ends: "runs on",
  /** A stovepipe that got shorter. */
  hat: ([, lining, flower, pipe]) => [
    {
      points: [-15, -3, -16, -22, -20, -38, 8, -42, 13, -20, 15, -3],
      colors: [pipe, flower],
      outer: 4,
      light: 1.15,
      cut: (_, y) => (y > -11 ? 1 : 0),
    },
    brim(lining, 25),
  ],
  called: {
    boot: "a thrown boot",
    slipper: "a thrown slipper",
  },
  shots: {
    boot: ["#ff6a34", "#ffc08a", "#8a3c70"],
    slipper: ["#fffaf0", "#ffc83c", "#d8d0f4"],
  },
}
