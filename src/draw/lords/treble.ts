import { brim, half } from "../quirks/brim"
import type { LordLook } from "./look"

export const treble: LordLook<"treble"> = {
  isOwnName: true,
  deeds: {
    timber: ["Flattened", "swooning face-plant"],
    scale: ["Nailed", "falling notes"],
    skylark: ["Landed on", "rocket solo"],
    yodel: ["Blown away", "cracked yodel"],
    umbrella: ["Rained off", "musical rain"],
  },
  says: {
    comes: [
      "# fainted at my",
      "For #, who can't be here: my",
      "# was so moved by my",
    ],
    pleased: ["Brava, me! Just like #!", "# fell for it, too."],
  },
  felled: "Dame Treble hit a high note. She also hit #.",
  falls: [
    "Dame Treble ended on a high note.",
    "The fat pipes were spared. The tall one was not.",
    "Nobody asked for an encore.",
  ],
  // She sings her last note, and then her tubes shut: clack, clack, clack.
  lasts: {
    steps: 84,
    shows(at, _, { after, dust, shakeBy }) {
      for (const [i, step] of [36, 44, 52].entries()) {
        after(step + 2, () => {
          const floor = { x: at.x, y: at.y + 130 }
          dust(floor, { count: 5 + i * 4, vy: -1, speed: 7, spread: 60 })
          shakeBy(5 + i * 4)
        })
      }
    },
  },
  parting: { most: "springs", but: { sails: ["skirt"] }, apart: 1 },
  /** Three pipes of an organ, on a band. */
  hat: ([a, b, c]) => [
    {
      points: [-22, -2, -22, -24, -8, -24, -8, -2],
      colors: [b ?? a],
      isSharp: true,
      outer: 3.5,
      light: 1.1,
    },
    {
      points: [8, -2, 8, -30, 22, -30, 22, -2],
      colors: [b ?? a],
      isSharp: true,
      outer: 3.5,
      light: 1.1,
    },
    {
      points: [-8, -2, -8, -44, 8, -44, 8, -2],
      colors: [a],
      isSharp: true,
      outer: 3.5,
      light: 1.25,
      cut: half,
    },
    brim(c ?? a, 25),
  ],
  called: {
    quaver: "a falling note",
    squeal: "a high note",
    groan: "a low note along the floor",
  },
  shots: {
    quaver: ["#d8ecf6", "#7a9cf0", "#ffe08a"],
    squeal: ["#f4c8ff", "#c88af0", "#ffffff"],
    groan: ["#5ad8d0", "#2fa8a8", "#aef8ea"],
  },
}
