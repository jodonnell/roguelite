import { along, line, ring, spot, wash } from "../glass/brush"
import { shards, strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"

/*
 * The head of the Tallboyar, half as large as he is in his hall. All of it is measured
 * from the middle of his collar: see `tallboyarBody.ts`.
 */

const OAK = ["#c88a4a", "#d29554", "#bd7f44", "#d89c5c"]
export const FUR = ["#5a3a6e", "#64427a", "#523464", "#6c4a82"]
const BRASS = { deep: "#8a4a24", high: "#fff2b0" }
export const GOLD = "#ffc83e"
export const COAT = ["#1f8a72", "#24967c", "#1a7c68", "#2aa088"]

/** Tufts along a line, which all point the same way. */
export const tufts = (
  points: readonly number[],
  count: number,
  long: number,
  turn: number,
): Shape[] =>
  along(points, count, (x, y, way, i) => {
    const to = way + turn + (i % 2 ? 0.22 : -0.16)
    const far = long * (i % 3 ? 1 : 0.8)
    const [right, down] = [Math.cos(to) * far, Math.sin(to) * far]
    return {
      points: limb(
        [x, y, x + right * 0.55, y + down * 0.5, x + right, y + down],
        [long * 0.34, long * 0.3, 2],
      ),
      colors: [FUR[i % FUR.length]],
      light: 0.72,
      outer: 3,
      painted: {
        deep: "#241038",
        high: "#b48ad0",
        round: 7,
        strokes: [
          line(
            [
              x,
              y,
              x + right * 0.5,
              y + down * 0.5,
              x + right * 0.85,
              y + down * 0.85,
            ],
            2,
            { paint: "#a07cc0", strength: 0.5 },
          ),
        ],
      },
    }
  })

/** The front of a wardrobe, as broad as a barn door, in which his face is carved. */
export const face: Glass = [
  {
    points: [
      -186, 0, -194, -60, -190, -170, -176, -250, 176, -250, 190, -170, 194,
      -60, 186, 0,
    ],
    colors: OAK,
    light: 0.74,
    outer: 6,
    cut: strips(0, 63),
    painted: {
      deep: "#5c2c3c",
      high: "#ffd890",
      round: 26,
      strokes: [
        ...[-160, -96, -32, 40, 104, 166].map((x, i) =>
          line([x, -240, x + 7, -170, x - 5, -90, x + 4, -8], 2.2, {
            paint: "#6a3434",
            strength: 0.4 + (i % 2) * 0.15,
          }),
        ),
        // Three hundred years of frowning
        ...[-222, -208].map((y, i) =>
          line([-60, y + 6, -20, y - 3, 20, y - 3, 60, y + 6], 3.4 - i, {
            paint: "#5c2c3c",
            strength: 0.6,
          }),
        ),
      ],
    },
  },
  // Carved cheeks, like the scrolls of a good wardrobe
  ...([-1, 1] as const).map((side): Shape => ({
    points: ellipse(side * 142, -62, 33, 27),
    colors: ["#e0905a"],
    light: 0.86,
    outer: 4,
    painted: {
      deep: "#a04c48",
      high: "#ffdca0",
      round: 12,
      strokes: [
        line(
          Array.from({ length: 12 }, (_, i) => i * 0.72).flatMap((turn) => [
            side * 142 + side * Math.cos(turn) * (24 - turn * 2.7),
            -62 + Math.sin(turn) * (19 - turn * 2.1),
          ]),
          3,
          { paint: "#8a4038" },
        ),
      ],
    },
  })),
  // The dark that his eyes look out of
  ...([-1, 1] as const).map((side): Shape => ({
    points: ellipse(side * 150, -125, 45, 45),
    colors: ["#2a1438"],
    light: 0.5,
    outer: 5,
    painted: { round: 10 },
  })),
  // And the dark behind his lip
  {
    points: box(-94, -84, 188, 74),
    colors: ["#2a1438"],
    isSharp: true,
    light: 0.5,
    outer: 5,
    painted: { round: 10 },
  },
]

/** One of his eyes: a knob that could open a barn. */
export const eyeball: Glass = [
  {
    points: ellipse(0, 0, 37),
    colors: [GOLD],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#d87a20",
      high: "#fff8c8",
      round: 13,
      strokes: Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2).map(
        (turn) =>
          line(
            [
              Math.cos(turn) * 19,
              Math.sin(turn) * 19,
              Math.cos(turn) * 31,
              Math.sin(turn) * 31,
            ],
            2.4,
            { paint: "#e08a24", strength: 0.6 },
          ),
      ),
    },
  },
]
/** The hole in the middle of it is a keyhole, of course. */
export const pupil: Glass = [
  {
    points: [
      -9, 0, -10, -9, -6, -16, 0, -18, 6, -16, 10, -9, 9, 0, 5, 3, 9, 18, -9,
      18, -5, 3,
    ],
    colors: ["#1c0a24"],
    light: 0.5,
    outer: 0,
    painted: { strokes: [spot(ring(-3, -9, 3.4), "#ffffff")] },
  },
]
/** A lid of wood that comes down over it. It hangs from its upper edge. */
export const lid: Glass = [
  {
    points: [-42, -6, 0, -14, 42, -6, 43, 34, 22, 43, 0, 46, -22, 43, -43, 34],
    colors: ["#b87444", "#c4804c"],
    light: 0.72,
    outer: 5,
    cut: strips(0, 43),
    painted: {
      deep: "#5c2c3c",
      high: "#ffcf90",
      round: 9,
      strokes: [
        line([-34, 26, -12, 34, 12, 34, 34, 26], 3, { paint: "#5c2c3c" }),
      ],
    },
  },
]
/** An eyebrow of fur, as thick as a bolster. It turns about its middle. */
export const brow: Glass = [
  ...tufts([-46, 4, -20, -6, 16, -8, 46, 2], 9, 25, 0.75),
  {
    points: limb([-50, 3, -18, -7, 18, -8, 50, 4], [7, 14, 14, 7]),
    colors: FUR,
    light: 0.8,
    outer: 4,
    cut: strips(0.4, 30),
    painted: { deep: "#241038", high: "#c49ae0", round: 8, hatch: 0.3 },
  },
]

/** His nose is the one knob that nobody has ever dared to pull. */
export const nose: Glass = [
  {
    points: [-15, -44, 15, -44, 12, -18, -12, -18],
    colors: ["#d08a3a"],
    light: 0.9,
    outer: 4,
    painted: { ...BRASS, round: 6 },
  },
  {
    points: ellipse(0, 0, 33, 31),
    colors: ["#f0a83e"],
    light: 1.12,
    outer: 5.5,
    painted: {
      ...BRASS,
      round: 20,
      strokes: [
        spot(ring(-11, -12, 7, 5), "#fffbe0", { strength: 0.85 }),
        line(ring(0, 0, 21, 20, 0.3, 2.6), 3, { paint: "#a8602a" }),
        spot(ring(-9, 21, 4, 3), "#6a3028"),
        spot(ring(9, 21, 4, 3), "#6a3028"),
      ],
    },
  },
]

/** One half of his moustache, to the right of his nose. Moths have been at it. */
export const moustache: Glass = [
  ...tufts([12, 2, 46, 8, 80, 6, 108, -6], 9, 32, 1.15),
  {
    points: limb(
      [2, -4, 34, 4, 72, 4, 102, -6, 120, -22, 110, -34],
      [10, 20, 18, 13, 8, 3],
    ),
    colors: FUR,
    light: 0.86,
    outer: 4.5,
    cut: strips(0.7, 34),
    painted: {
      deep: "#241038",
      high: "#c89ce4",
      round: 10,
      strokes: [
        line([10, -2, 46, 6, 82, 2, 108, -12], 2.6, {
          paint: "#c8a0e0",
          strength: 0.55,
        }),
        line([14, 8, 48, 14, 84, 11, 112, -6], 2.2, {
          paint: "#2c1440",
          strength: 0.6,
        }),
      ],
    },
  },
]

/** The tallest fur hat of the castle. Whatever lives in it pays no rent. */
export const hat: Glass = [
  ...([-1, 1] as const).flatMap((side) =>
    tufts(
      side < 0
        ? [-196, -228, -218, -330, -236, -440, -232, -492]
        : [232, -492, 236, -440, 218, -330, 196, -228],
      9,
      34,
      -1.1,
    ),
  ),
  ...tufts(
    [-226, -490, -110, -508, 0, -512, 110, -508, 226, -490],
    17,
    32,
    -1.2,
  ),
  {
    points: [
      -198, -226, -214, -330, -234, -440, -232, -490, -120, -506, 0, -510, 120,
      -506, 232, -490, 234, -440, 214, -330, 198, -226, 100, -212, 0, -208,
      -100, -212,
    ],
    colors: FUR,
    light: 0.62,
    outer: 7,
    cut: shards(74, 5),
    inner: 2.4,
    painted: {
      deep: "#200e34",
      high: "#b08ace",
      round: 44,
      hatch: 0.34,
      grain: 1.5,
      strokes: [
        ...Array.from({ length: 46 }, (_, i) => {
          const x = -200 + ((i * 89) % 400)
          const y = -478 + ((i * 53) % 236)
          const aside = x * 0.05
          return line(
            [x, y, x + aside * 0.4 + 3, y + 15, x + aside, y + 32],
            3,
            {
              paint: i % 3 ? "#9a74b8" : "#2a1340",
              strength: 0.6,
            },
          )
        }),
        wash([-210, -236, 0, -222, 210, -236], 40, 0.55),
      ],
    },
  },
  // A brooch with a key in it, which fits none of his locks
  {
    points: ellipse(0, -338, 46, 52),
    colors: ["#ffc83e", "#ffd868", "#f0ac34"],
    light: 1.02,
    outer: 5.5,
    cut: (x, y) =>
      Math.floor(((Math.atan2(y + 338, x) + Math.PI) * 5) / Math.PI),
    painted: { ...BRASS, round: 9 },
  },
  {
    points: ellipse(0, -338, 30, 36),
    colors: ["#2f7ad0"],
    light: 1.05,
    outer: 4.5,
    painted: {
      deep: "#1c2c80",
      high: "#c0f0ff",
      round: 14,
      strokes: [
        spot(ring(0, -352, 9), "#ffe08a"),
        spot(ring(0, -352, 4), "#1c3c90"),
        spot(box(-2.6, -344, 5.2, 27), "#ffe08a"),
        spot(box(0, -326, 9, 4), "#ffe08a"),
        spot(box(0, -319, 7, 4), "#ffe08a"),
      ],
    },
  },
]

/** The front of his lower lip: the topmost drawer. It hangs from its upper edge. */
export const jaw: Glass = [
  {
    points: [-90, 2, 90, 2, 86, 50, 60, 62, 0, 66, -60, 62, -86, 50],
    colors: ["#d8925a", "#cc8650", "#e29c62"],
    light: 0.92,
    outer: 5.5,
    cut: strips(0, 45),
    painted: {
      deep: "#7a3840",
      high: "#ffe0a0",
      round: 14,
      strokes: [
        line([-70, 30, 0, 38, 70, 30], 3, { paint: "#8a4038", strength: 0.6 }),
      ],
    },
  },
  // His teeth are keys of all sizes
  ...[-66, -40, -13, 13, 40, 66].map((x, i): Shape => ({
    points: box(x - 10, 2, 20, 15 + (i % 2) * 4),
    colors: [i === 4 ? GOLD : "#f4e8d0"],
    isSharp: true,
    light: 1.02,
    outer: 3,
    painted: { deep: "#b09070", high: "#fffdf0", round: 4 },
  })),
]
