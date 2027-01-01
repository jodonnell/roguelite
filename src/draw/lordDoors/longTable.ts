import type { Glass } from "../glass/paintPart"
import { along, line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import { box, ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The Butlerfly's door wears a tailcoat, and a bow tie that is straight. Over it is a
 * dome of silver, for what is under it is still warm.
 */

const PLUM = ["#5a3ca0", "#6444ac"]
const SILVER = "#a8b8ec"
const LINEN = "#e8d8e4"
const BOW = "#e07868"
const WING = "#d8c87a"
const silver = { deep: "#3c3c90", high: "#ffffff", round: 12 }

/** A spoon for the soup. Somebody left before it. */
const spoon: Glass = [
  {
    points: [
      -30, -8, -34, -24, -20, -36, -4, -30, 8, -34, 40, -58, 47, -52, 12, -24,
      4, -8, -14, 0,
    ], // prettier-ignore
    colors: ["#b8c8f4"],
    light: 0.9,
    outer: 5,
    painted: {
      deep: "#3c3c90",
      high: "#ffffff",
      round: 8,
      strokes: [line([-25, -12, -25, -22, -16, -28], 4, { paint: "light" })],
    },
  },
]

export const longTable: Gate = {
  sign: spoon,
  leaves: [
    leafOf({
      colors: PLUM,
      light: 0.86,
      cut: strips(Math.PI / 2, 132),
      inner: 5,
      painted: {
        deep: "#22104e",
        high: "#c8b0ff",
        round: 30,
        hatch: 0.16,
        strokes: [
          wash([-60, -340, 0, -368, 60, -340], 24, 0.4, "light"),
          wash([-90, -60, 0, -40, 90, -60], 20, 0.4),
        ],
      },
    }),
    {
      // The shirt of somebody who irons it each morning
      points: [-52, -214, 0, -40, 52, -214, 30, -232, -30, -232],
      colors: [LINEN],
      isSharp: true,
      light: 1.05,
      outer: 6,
      painted: {
        deep: "#7a5cb0",
        high: "#ffffff",
        round: 18,
        strokes: [
          ...along([0, -176, 0, -84], 3, (x, y) => spot(ring(x, y, 5), WING)),
          line([-4, -222, -2, -60], 3, { strength: 0.5 }),
        ],
      },
    },
    ...onBothSides({
      // His lapels, which are wings if one looks twice
      points: [4, -36, 56, -226, 88, -232, 92, -150, 70, -92, 40, -60],
      colors: [WING],
      light: 0.92,
      outer: 5.5,
      painted: {
        deep: "#4a5a9c",
        high: "#fff8c8",
        round: 14,
        strokes: [
          line([14, -52, 62, -130, 76, -214], 3),
          line(ring(66, -150, 13), 4, { paint: "#3a62c8" }),
          spot(ring(66, -150, 6), BOW),
        ],
      },
    }),
    ...onBothSides({
      points: [0, -226, 44, -250, 48, -200, 0, -216],
      colors: [BOW],
      light: 1.15,
      outer: 5,
      painted: { deep: "#7a2858", high: "#ffe0c8", round: 9 },
    }),
  ],
  eyes: [
    { x: -32, y: -288, size: 14 },
    { x: 32, y: -288, size: 14 },
  ],
  gaze: ["#ffd23c", "#fffbc8"],
  frame: [
    ...onBothSides({
      // Feelers, over the dome
      points: limb([14, -520, 34, -556, 70, -566], [5, 4, 3]),
      colors: PLUM,
      light: 1,
      outer: 4,
    }),
    frameOf(["#54408c", "#4a3880", "#5e489a"], {
      deep: "#1c1050",
      high: "#c8b8ff",
    }),
    {
      points: [
        -92, -432, -86, -474, -56, -508, 0, -522, 56, -508, 86, -474, 92, -432,
      ],
      colors: [SILVER],
      light: 1.1,
      outer: 6,
      painted: {
        ...silver,
        strokes: [
          line([-66, -452, -56, -484, -30, -502], 9, { paint: "light" }),
          line([-84, -444, 84, -444], 4),
        ],
      },
    },
    {
      points: ellipse(0, -532, 13, 13),
      colors: [WING],
      light: 1.2,
      outer: 5,
      painted: silver,
    },
    {
      points: box(-112, -434, 224, 17),
      colors: [SILVER],
      light: 1.05,
      outer: 5,
      painted: silver,
    },
  ],
  light: ["#ffe8a8", "#fff6d8", "#f0c870"],
  shade: [
    -18, 0, -22, -90, -46, -40, -50, -100, -34, -150, -22, -160, -62, -178, -62,
    -190, -10, -176, -18, -194, -12, -218, 12, -218, 18, -194, 10, -172, 30,
    -160, 46, -100, 42, -40, 22, -90, 18, 0,
  ],
  peers: [
    [-7, -198],
    [7, -198],
  ],
  slab: ["#4a3880", "#54408c"],
}
