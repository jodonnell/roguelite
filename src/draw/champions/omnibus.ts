import { dress, GOLD } from "./dress"

const PINE = "#2a8a68"
const WINE = "#b8468a"
const NAVY = "#3f5fd0"

const LEAVES = 6

/** The leaves of one side of a wreath, from its middle to its end. */
const sprig = (way: 1 | -1) =>
  Array.from({ length: LEAVES }, (_, i) => {
    const turn = 0.25 + i * 0.27
    const [x, y] = [way * Math.sin(turn) * 62, Math.cos(turn) * -46 + 18]
    const lean = way * (turn + (i % 2 ? 0.75 : 0.1)) - Math.PI / 2
    const at = (far: number, aside: number) => [
      x + Math.cos(lean) * far - Math.sin(lean) * aside,
      y + Math.sin(lean) * far + Math.cos(lean) * aside,
    ]
    return {
      points: [...at(-8, 0), ...at(4, 7.5), ...at(21, 0), ...at(4, -7.5)],
      colors: [i % 2 ? GOLD : "#ffe890"],
      light: 1.35,
      outer: 3.6,
    }
  }).toReversed()

/** All that its writer ever wrote, bound in the best cloth, with laurels. */
export const omnibus = dress("omnibus", {
  colors: {
    "#8a4fc0": PINE,
    "#23a59a": WINE,
    "#e8783a": NAVY,
    "#e0385a": GOLD,
    "#8a4a30": "#4a2a5a",
  },
  parts: {
    laurels: {
      on: "top",
      at: [22, -46],
      isBehind: true,
      late: 0.12,
      hops: 0.4,
      glass: [...sprig(-1), ...sprig(1)],
    },
  },
  poses: {
    // For its leap it presses itself even flatter.
    "windup trick": {
      pose: {
        low: { y: 14, wide: 0.08, tall: -0.18 },
        middle: { tall: -0.24, x: 7 },
        top: { tall: -0.24, x: -9, turn: 0 },
        strap: { tall: -0.2, wide: 0.45 },
      },
      steps: 24,
    },
    rest: { pose: { laurels: { turn: 0.22, y: 8 } } },
  },
  fits: 0.91,
  splinters: [PINE, WINE, NAVY, "#fff0c4", GOLD],
})
