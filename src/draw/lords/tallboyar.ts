import { WAKE_STEPS } from "@/src/sim/foes/tallboyar"
import { disc } from "../foes/pieces"
import { half } from "../quirks/brim"
import type { LordLook } from "./look"

/** He has to sneeze, and it takes him so long. Then out it all comes. */
export const SNEEZES = 44

export const tallboyar: LordLook<"tallboyar"> = {
  deeds: {
    grabs: ["Brushed off", "sleeve with no hand in it"],
    shuts: ["Put away", "slammed drawer"],
    claps: ["Applauded", "round of applause"],
    slaps: ["Swatted", "slap that was meant for a fly"],
    leans: ["Shrugged off", "three-storey shrug"],
  },
  says: {
    comes: [
      "# is in the third drawer. My",
      "# is filed under lost socks. My",
      "I still have #'s hat. And my",
    ],
    pleased: ["Away with you. Next to #.", "You'll fold, just like #."],
  },
  felled: "The Tallboyar put # away, in the third drawer from the top.",
  falls: [
    "The Tallboyar had nothing left to hide.",
    "% went through his drawers, from the bottom to the top.",
    "Six hundred socks found each other that night.",
  ],
  wakeSteps: WAKE_STEPS,
  parting: {
    most: "clatters",
    but: {
      sails: ["leftMoustache", "rightMoustache", "leftBrow", "rightBrow"],
      topples: ["face", "hat"],
    },
    apart: 2,
  },
  ends: "stays whole",
  lasts: { steps: SNEEZES },
  /** Another fur hat, for on top of a hat, and a small drawer in it. */
  hat: ([wood, fur, gold]) => [
    {
      points: [-23, 1, -25, -18, -29, -38, 0, -42, 29, -38, 25, -18, 23, 1],
      colors: [fur, "#6c4a82"],
      outer: 4,
      light: 0.9,
      cut: half,
    },
    {
      points: [-15, -6, -15, -22, 15, -22, 15, -6],
      colors: [wood],
      isSharp: true,
      outer: 3,
      light: 1.1,
    },
    disc(-7, -14, 3, 3, gold, { outer: 2, light: 1.4 }),
    disc(7, -14, 3, 3, gold, { outer: 2, light: 1.4 }),
  ],
  called: {},
  shots: {},
}
