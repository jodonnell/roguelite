import { GOLD } from "../effects/colors"
import { disc } from "../foes/pieces"
import { CRACK } from "../glass/windows/crackedBell"
import type { LordLook } from "./look"

export const tollcrab: LordLook<"tollcrab"> = {
  deeds: {
    scuttle: ["Run over", "claws-first gallop"],
    toll: ["Rung out", "bell slam"],
    clap: ["Applauded", "clap of two claws"],
    clapper: ["Knocked flat", "boomerang clapper"],
    peal: ["Chipped away", "bell-chip shower"],
    swing: ["Swept away", "great bell swing"],
    hang: ["Squashed", "ceiling drop"],
    nip: ["Pinched", "bare-bottomed pinch"],
    pounce: ["Sat on", "bare-bottomed leap"],
    pull: ["Moved out", "flying house"],
    guest: ["Put up for good", "guest bell"],
  },
  says: {
    comes: [
      "# didn't care for my",
      "# paid in full. It was my",
      "Same toll as #. One",
    ],
    pleased: ["Paid, just like #. Next!", "First #, now you!"],
  },
  felled: "The Tollcrab asked for its toll. It was #.",
  falls: [
    "The Tollcrab waived the toll.",
    "The great bell cracked, and % took the credit.",
    "It had asked for change, and got it.",
  ],
  glimmers: CRACK,
  parting: { most: "clatters", but: { topples: ["bell", "dome"] }, apart: 1 },
  // One more bell comes down, and it has to live in that. Not for long.
  lasts: {
    steps: 80,
    shows(at, _, { after, dust, ring, burst, shakeBy }) {
      after(30, () => {
        const floor = { x: at.x, y: at.y + 70 }
        dust(floor, { count: 14, vy: -2, speed: 11, spread: 150 })
        ring(at, 300, GOLD, 22)
        burst(at, { count: 9, colors: GOLD, vy: -7, speed: 13, size: 24 })
        shakeBy(20)
      })
    },
  },
  /** What is left of a crown. */
  hat: ([a, gold]) => [
    {
      points: [-24, 3, -28, -26, -13, -14, 0, -34, 13, -14, 28, -26, 24, 3],
      colors: [gold, a],
      isSharp: true,
      outer: 4,
      light: 1.3,
      cut: (x) => Math.floor((x + 28) / 14),
    },
    disc(0, -7, 5, 5, "#6fd3ff", { outer: 3, light: 1.4 }),
  ],
  called: {
    bell: "a thrown bell",
    chip: "a splinter of bronze",
    clapper: "the clapper of a bell",
  },
  shots: {
    bell: GOLD,
    chip: ["#ffcf4a", "#e39a35"],
    clapper: ["#ff6a5a", "#ffcf4a"],
  },
}
