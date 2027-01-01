import type { Glass } from "../glass/paintPart"
import { between, line, ring, spot, wash } from "../glass/brush"
import { fan, strips } from "../glass/cuts"
import { box, ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf } from "./gate"

/*
 * Huffkin has one leaf, and Treble the other. Neither looks at the other, and the door
 * only ever opens because both want to be first. Around it stands their organ.
 */

const PLUM = "#a34ab4"
const OAK = ["#c87a34", "#d98a3a"]
const BRASS = "#ffc640"
const TIN = "#a8cbe6"
const TEAL = "#2fa8a8"
const VIOLET = "#8460ee"
const CREAM = "#fff0c4"

const PIPES = 9
const PIPE = 30

const pipes = Array.from({ length: PIPES }, (_, i) => {
  const far = Math.abs(i - (PIPES - 1) / 2)
  const x = (i - (PIPES - 1) / 2) * (PIPE + 2)
  const top = -540 + far * 31
  return [
    {
      points: [
        x - PIPE / 2,
        -330,
        x - PIPE / 2,
        top,
        x + PIPE / 2,
        top,
        x + PIPE / 2,
        -330,
      ],
      colors: [TIN, "#b4d4ea"],
      isSharp: true,
      light: 1,
      outer: 5,
      painted: {
        deep: "#3a3a8a",
        high: "#fbffff",
        round: 11,
        strokes: [
          line([x + 6, top + 14, x + 6, -340], 3, {
            paint: "light",
            strength: 0.8,
          }),
        ],
      },
    },
    {
      points: box(x - PIPE / 2 - 1, top + 12, PIPE + 2, 9),
      colors: [BRASS],
      isSharp: true,
      outer: 3.5,
    },
  ]
}).flat()

const STEEL = { deep: "#2c2a5c", high: "#e8f0ff", round: 10, hatch: 0.1 }

/** Muffs for the ears, which somebody didn't think warm enough after all. */
const muffs: Glass = [
  {
    points: limb(
      [-34, -16, -26, -48, 0, -60, 26, -48, 34, -16],
      [8, 8, 8, 8, 8],
    ),
    colors: ["#8a78b8"],
    light: 0.75,
    outer: 4,
    painted: STEEL,
  },
  ...[-34, 34].map((x) => ({
    points: ellipse(x, -18, 19, 20),
    colors: ["#d8a0b8", "#c88aa8"],
    light: 0.75,
    outer: 5,
    cut: strips(0.4, 19),
    painted: { deep: "#6a3868", high: "#fff0f4", round: 9, hatch: 0.16 },
  })),
]

export const organLoft: Gate = {
  sign: muffs,
  leaves: [
    leafOf({
      colors: ["#4a2a7c", "#523086", "#432672"],
      light: 0.72,
      cut: strips(0, 106),
      painted: { deep: "#1c1048", high: "#9a70d8", round: 12, hatch: 0.12 },
    }),
    // He: all folds between two boards
    {
      points: [-98, -40, -8, -40, -8, -236, -98, -236],
      colors: [PLUM, "#b058c0", "#963ea8"],
      isSharp: true,
      light: 1,
      cut: strips(Math.PI / 2, 28),
      inner: 4.5,
      painted: {
        deep: "#3a1268",
        high: "#ee9ae0",
        round: 14,
        hatch: 0.12,
        strokes: between(
          [-94, -54, -12, -54],
          [-94, -222, -12, -222],
          7,
          (points) => wash(points, 9, 0.5),
        ),
      },
    },
    ...[-262, -44].map((y) => ({
      points: [-102, y, -6, y, -6, y + 30, -102, y + 30],
      colors: OAK,
      isSharp: true,
      light: 1.05,
      cut: strips(0, 48),
      painted: { deep: "#6a2a30", high: "#ffd890", round: 9, hatch: 0.12 },
    })),
    {
      points: [-88, -262, -78, -296, -32, -296, -22, -262],
      colors: [TIN],
      isSharp: true,
      painted: { deep: "#3a3a8a", high: "#fbffff", round: 12 },
    },
    {
      points: ellipse(-55, -204, 47, 25),
      colors: ["#1c0a24"],
      light: 0.5,
      outer: 5,
    },
    {
      // His moustache, which he is proud of
      points: [
        -55, -172, -34, -180, -12, -164, -14, -140, -30, -150, -44, -146, -55,
        -156, -66, -146, -80, -150, -96, -140, -98, -164, -76, -180,
      ],
      colors: [CREAM],
      light: 1.15,
      outer: 5.5,
      painted: { deep: "#b088b0", high: "#fffdf0", round: 14 },
    },
    // She: a pipe with a crown on, and her mouth open
    {
      points: [18, -330, 94, -330, 94, -110, 80, -40, 32, -40, 18, -110],
      colors: [TIN, "#b4d4ea"],
      isSharp: true,
      light: 1.02,
      cut: strips(Math.PI / 2, 96),
      painted: {
        deep: "#3a3a8a",
        high: "#fbffff",
        round: 30,
        hatch: 0.14,
        strokes: [wash([80, -320, 82, -200, 80, -110], 12, 0.6, "light")],
      },
    },
    {
      points: [
        16, -326, 14, -362, 30, -346, 42, -372, 56, -348, 70, -372, 80, -348,
        96, -362, 96, -326,
      ],
      colors: [BRASS],
      isSharp: true,
      light: 1.15,
      painted: {
        deep: "#a0582a",
        high: "#fff8dc",
        round: 9,
        strokes: [spot(ring(56, -338, 5), TEAL)],
      },
    },
    {
      points: ellipse(56, -270, 38, 24),
      colors: ["#1c0a24"],
      light: 0.5,
      outer: 5,
    },
    {
      points: [56, -240, 78, -196, 34, -196],
      colors: [BRASS],
      light: 1.1,
      outer: 5,
      painted: { deep: "#a0582a", high: "#fff8dc", round: 10 },
    },
    {
      points: ellipse(56, -186, 20, 15),
      colors: [VIOLET],
      light: 0.7,
      outer: 5,
      painted: { deep: "#1c0a3c", high: "#b090ff", round: 9 },
    },
    ...[-150, -92].map((y) => ({
      points: box(16, y, 80, 14),
      colors: [BRASS],
      isSharp: true,
      light: 1.05,
      outer: 4.5,
    })),
    ...[34, 56, 78].map((x) => ({
      points: [x, -132, x + 9, -115, x, -98, x - 9, -115],
      colors: [VIOLET],
      isSharp: true,
      light: 1.1,
      outer: 4,
    })),
  ],
  eyes: [
    { x: -76, y: -204, size: 14 },
    { x: -34, y: -204, size: 14 },
    { x: 39, y: -270, size: 12 },
    { x: 73, y: -270, size: 12 },
  ],
  gaze: ["#ffb83a", "#fff6c0"],
  behind: pipes,
  frame: [
    frameOf(["#a86030", "#b87038", "#9a5430"], {
      deep: "#3c1440",
      high: "#ffd890",
    }),
    {
      points: ellipse(0, -424, 30),
      colors: [BRASS, "#ffd870"],
      light: 1.15,
      cut: fan(0, -424, 8, [11]),
      painted: { deep: "#a0582a", high: "#fff8dc", round: 9 },
    },
  ],
  light: ["#d8a8ff", "#f0d0ff", "#b088f8"],
  shade: [
    -73, 0, -73, -96, -62, -96, -58, -120, -32, -120, -27, -96, -11, -96, -11,
    0, 18, 0, 18, -190, 15, -214, 29, -202, 38, -218, 47, -202, 61, -214, 58,
    -190, 58, 0,
  ],
  peers: [
    [-53, -78],
    [-36, -78],
    [30, -160],
    [46, -160],
  ],
  slab: ["#8a4a30", "#9a5634"],
}
