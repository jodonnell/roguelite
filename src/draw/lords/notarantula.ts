import { WAKE_STEPS } from "@/src/sim/foes/notarantula"
import type { LordLook } from "./look"

/** The one that is free in the web behind her: see `sealedWeb.ts`. */
export const HER_PLACE = { x: 1178, y: 604 }

export const notarantula: LordLook<"notarantula"> = {
  deeds: {
    bath: ["Bathed", "copper bath"],
    carpet: ["Rolled over", "good carpet"],
    cat: ["Sat on", "granny's cat"],
    all: ["Left everything", "last page"],
    stab: ["Crossed out", "two pens"],
    sign: ["Signed for", "signature"],
    stamp: ["Sealed", "great seal"],
  },
  says: {
    comes: [
      "# was left a great deal. Above all my",
      "To all who miss #: one",
      "As read to #: one",
    ],
    pleased: ["I still have #'s copy.", "# didn't read it either."],
  },
  felled: "The Notarantula read out what # gets. # got it.",
  falls: [
    "The Notarantula left everything to herself. It was about time.",
    "She took off her spectacles, all four pairs.",
    "The Notarantula hangs in her own web now. % held the ladder.",
  ],
  wakeSteps: WAKE_STEPS,
  // Her pens go all over the place, and the wax stays where it is.
  parting: {
    most: "clatters",
    but: {
      topples: ["belly", "chest"],
      springs: ["head", "knot"],
      sails: ["bands", "quill"],
    },
    apart: 1,
  },
  ends: "stays whole",
  lasts: {
    steps: 76,
    goesTo: HER_PLACE,
    shows(at, _, { after, dust, shakeBy }) {
      after(31, () => {
        dust({ x: at.x, y: at.y + 90 }, { count: 8, vy: -1, speed: 7 })
        shakeBy(9)
      })
    },
  },
  /** A seal the wrong way up, and a feather that is still wet. */
  hat: ([wax, vellum, brass, ink]) => [
    {
      points: [2, -14, 6, -32, 18, -48, 30, -52, 26, -36, 14, -18, 8, -10],
      colors: [ink],
      outer: 4,
      light: 1.25,
    },
    {
      points: [-16, -4, -19, -18, -8, -27, 8, -26, 19, -16, 15, -4],
      colors: [wax],
      outer: 4,
      light: 1.15,
    },
    {
      points: [-17, -10, 17, -10, 17, -4, -17, -4],
      colors: [vellum, brass],
      outer: 3,
      light: 1.2,
    },
  ],
  called: {},
  shots: {},
}
