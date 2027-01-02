import { SHUT } from "../foes/omnibus"
import { line } from "../glass/brush"
import { easeOut, overshoot } from "../pose"
import { dress, GOLD } from "./dress"

const NAVY = "#4a72ec"
const IVORY = "#e8d4b8"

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
      colors: [i % 2 ? GOLD : "#ffd84a"],
      light: 1.6,
      outer: 3.2,
      painted: {
        relief: 0.5,
        deep: "#d0802c",
        high: "#fffcc0",
        strokes: [line([...at(-6, 0), ...at(18, 0)], 2, { strength: 0.7 })],
      },
    }
  }).toReversed()

/** All that its writer ever wrote, bound in the best cloth, with laurels. */
export const omnibus = dress("omnibus", {
  crown: "laurels",
  colors: {
    "#44b04c": NAVY,
    "#1c6a74": "#3a2494",
    "#d8f884": "#a8e4ff",
    "#a8449c": IVORY,
    "#6a2490": "#8a5a90",
    "#ffb0d0": "#fffbe8",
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
        ...SHUT,
        farBoot: { x: -14, y: 14, tall: -0.38 },
        nearBoot: { x: 14, y: 14, tall: -0.38 },
        tongue: { wide: -0.2 },
        low: { y: 14, wide: 0.08, tall: -0.18 },
        middle: { tall: -0.24, x: 7 },
        top: { tall: -0.24, x: -9, turn: 0 },
        strap: { tall: -0.2, wide: 0.45 },
      },
      steps: 24,
    },
    // In the air it comes apart as far as the strap lets it.
    "strike trick": {
      pose: {
        ...SHUT,
        all: { turn: 0.04 },
        farBoot: { turn: 0.55, y: -20, tall: -0.2 },
        nearBoot: { turn: -0.3, y: -20, tall: -0.2 },
        low: { y: 22, turn: 0.04 },
        middle: { y: -14, turn: -0.09 },
        top: { y: 0, turn: -0.05 },
        strap: { tall: 0.12, wide: -0.2 },
        teeth: { y: 0 },
        lowTeeth: { y: 0 },
      },
      steps: 6,
    },
    "rest trick": {
      pose: {
        ...SHUT,
        farBoot: { x: -16, turn: 0.7, y: 4 },
        nearBoot: { x: 16, turn: -0.7, y: 4 },
        low: { y: 20, tall: -0.05 },
        middle: { x: 10, turn: 0.05 },
        top: { x: -16, turn: -0.09, tall: -0.05 },
        strap: { tall: -0.02, turn: -0.03 },
        tongue: { turn: 0.5 },
      },
      steps: 10,
      ease: easeOut,
    },
    // Blown wide open, at the wrong page.
    "rest dazed": {
      pose: {
        top: { turn: -0.55, y: -16, x: -14 },
        middle: { turn: 0.16, y: -4 },
        strap: { wide: 0.2, tall: 0.25 },
        laurels: { turn: 0.5, y: 10, x: 14 },
      },
      steps: 10,
      ease: overshoot,
    },
    rest: { pose: { laurels: { turn: 0.22, y: 8 } } },
  },
  fits: 0.93,
  glow: { color: "#4a6ad0", floor: "#ffd06a" },
  splinters: [NAVY, IVORY, "#a8e4ff", "#fff0c4", GOLD],
})
