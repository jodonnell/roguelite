import { DOWN, GOLD } from "../effects/colors"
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
    peck: ["Pecked", "goose-step"],
    honk: ["Blown over", "enormous honk"],
    leak: ["Bowled over", "runaway-balloon trick"],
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
  // One gulp too many. Her down is gone at once, and the quilt comes after.
  lasts: {
    steps: 96,
    shows(at, _, { after, ring, burst, shakeBy }) {
      after(39, () => {
        const from = { x: at.x, y: at.y - 110 }
        ring(from, 330, ["#fff0d6", "#ffdca0"], 24)
        burst(from, {
          count: 34,
          colors: ["#fff8e8", "#ffe6c8", "#e8dcff"],
          vy: -4,
          speed: 15,
          size: 26,
          gravity: 0.1,
          drag: 0.93,
          life: 90,
          inFront: 9,
        })
        shakeBy(16)
      })
    },
  },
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
  },
  shots: {
    honk: GOLD,
    pillow: DOWN,
  },
}
