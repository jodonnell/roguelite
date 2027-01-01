import type { Glass, Shape } from "../glass/paintPart"
import { along, line, ring, spot, wash } from "../glass/brush"
import { bricks, strips } from "../glass/cuts"
import { box, ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The tollcrab sits on its door as on its hoard, with both claws up. There is a slot
 * for the toll in it, and nobody has ever got through for a coin.
 */

const BRONZE = ["#d8902e", "#e09c34"]
const CORAL = ["#ee6234", "#f4703a"]
const PLUM = "#6a1448"
const VERDIGRIS = "#26a596"
const GOLD = "#ffc83e"
const CREAM = "#fff0c4"

const claw = onBothSides(
  {
    points: limb([64, -84, 90, -150, 82, -226], [13, 11, 10]),
    colors: ["#8c2c6a"],
    light: 0.95,
    cut: strips(Math.PI / 2, 26),
    painted: { deep: "#38103c", high: "#e0709c", round: 9 },
  },
  {
    points: [
      82, -222, 98, -238, 101, -268, 90, -296, 74, -312, 78, -290, 70, -272, 60,
      -288, 46, -296, 44, -270, 52, -242, 66, -226,
    ],
    colors: CORAL,
    light: 1.05,
    outer: 6,
    painted: {
      deep: PLUM,
      high: "#ffb05a",
      round: 20,
      hatch: 0.14,
      strokes: [
        line([92, -286, 95, -262, 88, -240], 4, { paint: "#ffe0a0" }),
        spot(ring(66, -262, 5), PLUM, { strength: 0.6 }),
      ],
    },
  },
)

const bell = {
  points: [
    -92, -128, -78, -150, -66, -204, -52, -244, -22, -264, 22, -264, 52, -244,
    66, -204, 78, -150, 92, -128, 0, -120,
  ],
  colors: BRONZE,
  light: 1.08,
  outer: 7,
  painted: {
    deep: "#7a3020",
    high: "#ffd040",
    round: 50,
    hatch: 0.16,
    strokes: [
      ...[-226, -218].map((y) =>
        line([-58, y, -20, y + 5, 20, y + 5, 58, y], 2.6, { strength: 0.7 }),
      ),
      wash([30, -238, 50, -200, 58, -160], 18, 0.45, "light"),
      // The crack, as he has it too
      line([14, -264, 4, -240, 18, -222, 6, -200, 14, -184], 6),
    ],
  },
}

const LEATHER = { deep: "#4a2430", high: "#f0c890", round: 10, hatch: 0.12 }

const coin = (x: number, y: number, wide = 13): Shape => ({
  points: ellipse(x, y, wide, wide * 0.42),
  colors: ["#e8a838"],
  light: 0.8,
  outer: 3.4,
  painted: { deep: "#8a4a28", high: "#fff0b0", round: 4 },
})

/** What a purse is when all of it was paid. */
const purse: Glass = [
  {
    points: [
      -46, 0, -50, -14, -34, -30, -16, -34, -6, -30, 8, -20, 22, -2, 14, 0,
    ],
    colors: ["#a8683c", "#925432"],
    light: 0.7,
    outer: 5,
    cut: strips(1.2, 22),
    painted: {
      ...LEATHER,
      strokes: [line([-20, -34, -12, -20, 4, -20], 3, { paint: "#3a1c2c" })],
    },
  },
  {
    points: limb([-12, -36, -2, -28, 10, -20], [7, 8, 7]),
    colors: ["#c8924a"],
    light: 0.75,
    outer: 3.6,
  },
  coin(40, -5),
]

export const bellChamber: Gate = {
  sign: purse,
  leaves: [
    leafOf({
      colors: ["#1b5a6e", "#1f6678", "#184e66"],
      light: 0.72,
      cut: strips(0, 35.4),
      inner: 3,
      painted: { deep: "#141c4a", high: "#4ab0a8", round: 10, hatch: 0.12 },
    }),
    ...claw,
    bell,
    {
      points: [-73, -186, 0, -178, 73, -186, 80, -164, 0, -155, -80, -164],
      colors: [VERDIGRIS],
      outer: 5,
      painted: { deep: "#12305c", high: "#9af4cc", round: 9 },
    },
    {
      // It is dark under the bell, and somebody looks out.
      points: [-78, -134, 0, -146, 78, -134, 70, -92, 0, -84, -70, -92],
      colors: ["#1c0a24"],
      light: 0.5,
      outer: 5,
    },
    {
      points: [
        -96, -92, -60, -104, 0, -98, 60, -104, 96, -92, 98, -62, 74, -32, 0,
        -22, -74, -32, -98, -62,
      ],
      colors: CORAL,
      light: 1.05,
      outer: 7,
      painted: {
        deep: PLUM,
        high: "#ffb05a",
        round: 34,
        hatch: 0.16,
        strokes: [
          line([-52, -78, -26, -60, 26, -60, 52, -78], 6, {
            width: [2, 7, 7, 2],
          }),
          ...along([-44, -71, -22, -62, 22, -62, 44, -71], 7, (x, y) =>
            spot([x - 4, y, x + 4, y, x, y + 11], CREAM),
          ),
        ],
      },
    },
    {
      points: box(-25, -48, 50, 40),
      colors: [GOLD],
      isSharp: true,
      light: 1.1,
      outer: 5,
      painted: {
        deep: "#8a5030",
        high: "#fff8dc",
        round: 7,
        strokes: [line([0, -40, 0, -16], 8, { width: [7], strength: 1 })],
      },
    },
  ],
  eyes: [
    { x: -31, y: -116, size: 15 },
    { x: 31, y: -116, size: 15 },
  ],
  gaze: ["#4ad8c0", "#e8fff0"],
  frame: [
    {
      // The beam that the bell hangs from
      points: [-92, -424, -70, -524, 70, -524, 92, -424],
      colors: ["#6a3a5a", "#7a4460"],
      isSharp: true,
      light: 0.7,
      cut: bricks(60, 34, 2),
      painted: { deep: "#2a1440", high: "#c88a80", round: 10 },
    },
    {
      points: [
        -50, -432, -40, -446, -34, -478, -20, -498, 0, -504, 20, -498, 34, -478,
        40, -446, 50, -432, 0, -426,
      ],
      colors: BRONZE,
      light: 1.15,
      outer: 6.5,
      painted: {
        deep: "#7a3020",
        high: "#fff0a0",
        round: 26,
        strokes: [
          line([-38, -450, 0, -444, 38, -450], 4, {
            paint: VERDIGRIS,
            width: [5],
          }),
        ],
      },
    },
    frameOf(["#c08040", "#b06c3c", "#d09848"], {
      deep: "#4a1c3c",
      high: "#ffe0a0",
    }),
    {
      points: box(-104, -540, 208, 24),
      colors: [GOLD],
      isSharp: true,
      light: 1,
      cut: strips(0, 41.6),
      painted: { deep: "#8a5030", high: "#fff8dc", round: 7 },
    },
    // Coins are set into it, all those that were enough.
    ...onBothSides(
      ...[-60, -150, -240].map((y) => ({
        points: ellipse(-128, y, 13),
        colors: [GOLD],
        light: 1.2,
        outer: 4.5,
        painted: {
          deep: "#a05a28",
          high: "#fff8dc",
          round: 5,
          strokes: [line([-128, y - 5, -128, y + 5], 4)],
        },
      })),
    ),
  ],
  light: ["#ffd070", "#ffe49a", "#f8b85a"],
  shade: [
    -100, 0, -96, -60, -70, -76, -88, -130, -98, -176, -74, -196, -70, -166,
    -56, -172, -62, -134, -46, -84, -42, -130, -22, -152, 22, -152, 42, -130,
    46, -84, 62, -134, 56, -172, 70, -166, 74, -196, 98, -176, 88, -130, 70,
    -76, 96, -60, 100, 0,
  ],
  peers: [
    [-13, -122],
    [13, -122],
  ],
  slab: ["#8a5030", "#9c5c34"],
}
