import { FOLDED } from "../foes/candleback"
import { disc, NO_LEAD } from "../foes/pieces"
import { dress, GOLD, PEARL } from "./dress"

const COCOA = "#b8683a"
const MINT = "#8ff0c8"
const ROSE = "#ff9ac0"

/** On its back, seen from the hinge of its wing cases. */
const TOP = [-62, -32] as const

/** All its birthdays at once: a cake of two tiers, and a crown of paper. */
export const candleback = dress("candleback", {
  crown: "crown",
  colors: {
    // The cake is mint, and the beetle in it of cocoa.
    "#94204e": "#249a80",
    "#f0603c": "#a8f2b4",
    "#5c0c44": "#0f4460",
    "#4a0a4c": "#0e2a58",
    "#ff8a3a": "#d8ffc8",
    "#f4dcae": "#fff0f0",
    "#9a5a7a": "#7a6ab8",
    "#a0647c": "#7a6ab8",
    "#4c2a86": "#96503a",
    "#5c2a86": "#96503a",
    "#140a38": "#3c1038",
    "#c08aff": "#ffc890",
    "#d08aff": "#ffc890",
  },
  glow: { color: "#2a9a8a", floor: "#8ff0c8" },
  parts: {
    tier: {
      on: "shell",
      at: TOP,
      glass: [
        {
          points: [-34, 4, -36, -26, 36, -26, 34, 4],
          colors: [COCOA],
          isSharp: true,
          outer: 5.5,
          painted: { deep: "#4a1440", high: "#ffc890", round: 10, hatch: 0.12 },
        },
        {
          points: [
            -40, -24, -30, -36, 30, -36, 40, -24, 36, -12, 28, -20, 18, -8, 8,
            -20, -4, -6, -14, -20, -26, -10, -34, -20,
          ],
          colors: ["#fff4f0"],
          light: 1.1,
          outer: 5,
          painted: { deep: "#7a6ab8", high: "#fffbe4", round: 8 },
        },
        ...[-22, 0, 22].map((x) =>
          disc(x, -37, 6.5, 6.5, x ? ROSE : MINT, { light: 1.3, outer: 3 }),
        ),
      ],
    },
    // The one candle that is never blown out is only lit when it winds up.
    crown: {
      on: "head",
      at: [18, -34],
      late: 0.15,
      hops: 0.4,
      glass: [
        {
          points: [-25, 4, -32, -26, -16, -12, -4, -36, 8, -13, 24, -30, 22, 2],
          colors: [ROSE],
          isSharp: true,
          light: 1.2,
          outer: 5,
          painted: { deep: "#8a3aa0", high: "#fff0d0", round: 8 },
        },
        disc(-32, -27, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
        disc(-4, -37, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
        disc(24, -31, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
      ],
    },
    puff: {
      on: "head",
      at: [78, 10],
      light: "#fff0c4",
      looks: {
        "strike trick": [
          {
            points: [0, -5, 40, -24, 58, -8, 50, 4, 60, 20, 36, 22, 0, 6],
            colors: ["#fff8e4"],
            light: 1.6,
            outer: NO_LEAD,
          },
        ],
      },
    },
  },
  poses: {
    "idle hail": {
      pose: {
        all: { turn: 0.06, tall: -0.05, wide: 0.02 },
        head: { x: -16 },
        crown: { y: -25, turn: 0.3 },
      },
      steps: 14,
    },
    // It draws a very deep breath: its cases stay shut, and its flames lean to its mouth.
    "windup trick": {
      pose: {
        all: { x: -2, turn: 0 },
        belly: { turn: -0.16, x: 4, y: -4 },
        shell: { turn: 0.1, wide: 0.05, tall: 0.1 },
        farShell: { turn: 0.12 },
        ...FOLDED,
        head: { x: -8, y: -2, turn: -0.16, wide: 0.08, tall: 0.1 },
        horn: { turn: 0 },
        jaw: { turn: 0.7 },
        ...Object.fromEntries(
          [
            "leg0",
            "leg1",
            "leg2",
            "leg3",
            "leg5",
            "foot0",
            "foot1",
            "foot2",
          ].map((name) => [name, { turn: 0 }]),
        ),
        ...Object.fromEntries(
          [0, 1, 2, 3, 4].map((i) => [
            `flame${i}`,
            { tall: 1.3, wide: 0.5, turn: 0.5 },
          ]),
        ),
      },
      steps: 40,
    },
    "strike trick": {
      pose: {
        all: { x: -4, wide: 0, tall: 0 },
        belly: { turn: 0.03, x: 0, y: 3 },
        shell: { turn: 0.02, wide: 0, tall: -0.06 },
        head: { x: -14, y: 4, turn: 0.05, wide: 0.06 },
        horn: { turn: 0 },
        jaw: { turn: 0.45 },
        ...Object.fromEntries(
          [0, 1, 2, 3, 4].map((i) => [`flame${i}`, { tall: -0.8, wide: -0.5 }]),
        ),
      },
      steps: 8,
    },
    // In the dark it lies on its belly, and is out of breath.
    "rest trick": {
      pose: {
        belly: { y: 15, turn: 0.02 },
        shell: { turn: 0 },
        farShell: { turn: 0 },
        ...FOLDED,
        head: { x: -18, y: 8, turn: 0.18 },
        horn: { turn: -0.3 },
        jaw: { turn: 0.34 },
        ...Object.fromEntries(
          [0, 1, 2, 3, 4].map((i) => [`flame${i}`, { tall: -1, wide: -1 }]),
        ),
      },
      steps: 14,
    },
    rest: { pose: { crown: { turn: 0.3, y: 4 } } },
  },
  fits: 0.91,
  splinters: [COCOA, "#fff4f0", ROSE, MINT, GOLD],
})
