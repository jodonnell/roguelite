import { DOWN, GOLD, WHITE } from "../effects/colors"
import { WAKE_STEPS } from "@/src/sim/foes/eiderdowager"
import { disc } from "../foes/pieces"
import { EMBERS } from "../glass/windows/gooseFields"
import { half } from "../quirks/brim"
import type { LordLook } from "./look"

export const eiderdowager: LordLook<"eiderdowager"> = {
  deeds: {
    swoop: ["Swept up", "belly slide"],
    tuck: ["Flattened", "belly flop"],
    pillows: ["Pillowed", "pillow bombing"],
    quills: ["Pinned", "fan of quills"],
    hem: ["Stitched up", "needlework"],
    honk: ["Blown over", "enormous honk"],
    leak: ["Bowled over", "runaway-balloon trick"],
    moult: ["Snowed under", "feather storm"],
  },
  says: {
    comes: [
      "Poor # slept right through my",
      "# was no match for my",
      "You stand like #. Mind my",
    ],
    pleased: ["Say good night to #, dear.", "Just like #, dear."],
  },
  felled: "The Eiderdowager put # to bed, far too early.",
  falls: [
    "The Eiderdowager was put to bed.",
    "There were feathers until Thursday.",
    "She came apart at the seams. It had been a long evening.",
  ],
  wakeSteps: WAKE_STEPS,
  glimmers: EMBERS,
  parting: {
    most: "sails",
    but: { springs: ["pearls", "cap"], clatters: ["lorgnette", "crown"] },
    apart: 1,
  },
  /** A small cushion of patches with a button, and a fluff of down that got out. */
  hat: ([a, b, c, gold]) => [
    disc(-23, -20, 9, 8, "#fff6dc", { outer: 3, light: 1.2 }),
    {
      points: [
        -27, -1, -23, -12, -28, -25, -12, -22, 0, -25, 12, -22, 28, -25, 23,
        -12, 27, -1, 12, -3, 0, 1, -12, -3,
      ],
      colors: [a, b ?? a, c ?? a],
      outer: 4,
      light: 1.1,
      cut: (x, y) => half(x) + (y < -13 ? 1 : 0),
    },
    disc(0, -13, 5.5, 5.5, gold ?? a, { outer: 3, light: 1.4 }),
  ],
  called: {
    honk: "a honk",
    pillow: "a falling pillow",
    quill: "a flying feather",
    button: "a flying button",
    down: "a falling feather",
  },
  shots: {
    honk: GOLD,
    pillow: DOWN,
    quill: ["#ffeec4", "#7ac8ff"],
    button: ["#ffd45a", "#b79aff", WHITE],
    down: DOWN,
  },
}
