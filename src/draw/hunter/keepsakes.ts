import type { HeroName } from "@/src/sim/heroes"
import {
  alongLines,
  between,
  line,
  ring,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"

/*
 * What the hunter took from the heirs that it felled: something of each that one knows
 * them by, as small as a badge. Each sits with its brim at 0, 0 and is about 100 wide and
 * 80 tall, of few panes in thick lead, as it is often seen at half of that.
 */

const OUTER = 7
const INNER = 3.4
const GOLD = { deep: "#8a3a2c", high: "#fff0a0", round: 9 }

const ball = (x: number, y: number, r: number, color: string): Shape => ({
  points: ring(x, y, r, r).slice(0, 24),
  colors: [color],
  light: 1.4,
  outer: 4.5,
  painted: { round: r },
})

/** The bell that it was under. It didn't help. */
const bell: Glass = [
  {
    points: [
      -12, -66, -13, -82, 0, -90, 13, -82, 12, -66, 5, -66, 5, -77, 0, -80, -5,
      -77, -5, -66,
    ],
    colors: ["#f2c03a"],
    outer: 4,
    painted: GOLD,
  },
  {
    points: [-38, -2, -34, -34, -24, -60, 0, -70, 24, -60, 34, -34, 38, -2],
    colors: ["#f0a82c", "#ffc43c"],
    light: 1.3,
    outer: OUTER,
    inner: INNER,
    cut: (x) => (x < 10 ? 0 : 1),
    painted: { deep: "#7a2f2a", high: "#fff0a0", round: 24 },
  },
  // The slit that two eyes looked out of.
  {
    points: [-20, -38, 32, -38, 33, -20, -21, -18],
    colors: ["#1c0c3e"],
    light: 0.5,
    outer: 4,
    painted: {},
  },
  {
    points: [-50, 5, -42, -11, 0, -5, 42, -11, 50, 5, 0, 12],
    colors: ["#d9822c"],
    light: 1.25,
    outer: OUTER,
    painted: { deep: "#6a2448", high: "#ffd080", round: 9 },
  },
]

/** A straw hat, with two feathers of a violet bird. */
const straw: Glass = [
  ...[
    [-30, -30, -42, -56, -46, -80],
    [-18, -38, -24, -64, -24, -88],
  ].map((way) => ({
    points: limb(way, [6, 11, 1]),
    colors: ["#9a5cf0"],
    light: 1.4,
    outer: 4.5,
    painted: { deep: "#3a1a8a", high: "#e0c0ff", round: 6 },
  })),
  {
    points: [-32, -6, -28, -38, -10, -52, 14, -52, 30, -38, 34, -6],
    colors: ["#ffcf58"],
    light: 1.35,
    outer: OUTER,
    painted: {
      deep: "#a85a24",
      high: "#fff6b8",
      round: 20,
      strokes: between(
        [-28, -12, 0, -6, 30, -12],
        [-16, -46, 2, -42, 18, -46],
        4,
        (way) => line(way, 2.6, { paint: "#a85a24", strength: 0.75 }),
      ),
    },
  },
  {
    points: [-31, -20, 0, -14, 33, -20, 34, -8, 0, -2, -32, -8],
    colors: ["#2fa8c0"],
    light: 1.3,
    outer: 3.4,
    painted: {},
  },
  {
    points: [-60, 2, -36, -11, 0, -6, 36, -11, 60, 2, 30, 12, 0, 13, -30, 12],
    colors: ["#f4b840"],
    light: 1.35,
    outer: OUTER,
    painted: {
      deep: "#a85a24",
      high: "#fff6b8",
      round: 9,
      strokes: [
        line([-48, 4, 0, 8, 48, 4], 2.4, { paint: "#a85a24", strength: 0.7 }),
      ],
    },
  },
]

/** A boat to sit under when it rains, keel up. */
const boat: Glass = [
  {
    points: [
      -48, -2, -42, -34, -22, -56, 6, -60, 32, -48, 46, -24, 50, -2, 0, 4,
    ],
    colors: ["#1f6ee0", "#3a90ff", "#2a7cf0"],
    light: 1.35,
    outer: OUTER,
    inner: INNER,
    cut: (_, y) => (y < -40 ? 0 : y < -20 ? 1 : 2),
    painted: {
      deep: "#122a7a",
      high: "#b0e6ff",
      round: 22,
      strokes: [
        line([-30, -44, 0, -52, 28, -42], 2.6, { paint: "light" }),
        wash([-40, -8, 0, -2, 44, -8], 10, 0.5),
      ],
    },
  },
  {
    points: [-60, -4, 0, 1, 60, -4, 56, 11, 0, 15, -56, 11],
    colors: ["#b8642c"],
    light: 1.3,
    outer: OUTER,
    painted: { deep: "#5a2030", high: "#ffc080", round: 7 },
  },
]

/** A blossom to be taken for a flower in, which it wasn't. */
const blossom: Glass = [
  {
    points: limb([4, -58, 6, -74, 18, -86], [8, 8, 5]),
    colors: ["#5cc23c"],
    light: 1.4,
    outer: 5,
    painted: { deep: "#1a5a3c", high: "#e0ff9a" },
  },
  {
    points: [
      -52, 8, -40, -14, -32, -42, -14, -62, 14, -62, 32, -42, 40, -14, 52, 8,
      34, 2, 18, 13, 0, 3, -18, 13, -34, 2,
    ],
    colors: ["#e63aa8", "#ff6ac8", "#d42c9c"],
    light: 1.35,
    outer: OUTER,
    inner: INNER,
    cut: alongLines([-8, -70, -18, 20], [8, -70, 18, 20]),
    painted: {
      deep: "#6a1468",
      high: "#ffd0f0",
      round: 20,
      strokes: [
        [-4, -16, 4],
        [6, -30, 3.4],
        [0, -2, 3],
      ].map(([x, y, r]) =>
        spot(ring(x, y, r, r * 1.3).slice(0, 24), "#6a1468", {
          strength: 0.85,
        }),
      ),
    },
  },
]

/** Her own hair, knitted by herself. The needles were still in it. */
const hair: Glass = [
  {
    points: limb([-44, -62, -10, -40, 50, -76], [5, 5, 2]),
    colors: ["#f0c040"],
    light: 1.4,
    outer: 4,
    painted: GOLD,
  },
  {
    points: [
      -46, 4, -48, -24, -32, -52, 0, -64, 32, -52, 48, -24, 46, 4, 24, -4, 0,
      -1, -24, -4,
    ],
    colors: ["#d8dcf8", "#f2f2ff", "#c4c8f0"],
    light: 1.35,
    outer: OUTER,
    inner: INNER,
    cut: alongLines([-14, -70, -22, 10], [14, -70, 22, 10]),
    painted: {
      deep: "#5a5ab0",
      high: "#ffffff",
      round: 18,
      strokes: [-34, 0, 34].flatMap((x): Stroke[] =>
        [-44, -32, -20, -8].map((y) =>
          line([x - 9, y - 3, x, y + 4, x + 9, y - 3], 2.4, {
            paint: "#5a5ab0",
            strength: 0.7,
          }),
        ),
      ),
    },
  },
  ball(-46, -62, 9, "#ff7ac0"),
  ball(-50, 4, 8, "#ff7ac0"),
]

/** A cap against draughts, and the whiskers that hung out of it. */
const cap: Glass = [
  ball(0, -66, 10, "#ffb030"),
  {
    points: [-38, -14, -34, -42, -16, -58, 16, -58, 34, -42, 38, -14],
    colors: ["#1fa89a", "#38c8b0"],
    light: 1.3,
    outer: OUTER,
    inner: INNER,
    cut: (x) => (Math.abs(x) < 13 ? 1 : 0),
    painted: { deep: "#124a6a", high: "#c0ffe8", round: 20 },
  },
  {
    points: [-44, -22, 0, -16, 44, -22, 44, -6, 0, 0, -44, -6],
    colors: ["#f2b63a"],
    light: 1.3,
    outer: 5,
    painted: GOLD,
  },
  {
    points: [
      0, 0, 22, -6, 42, 2, 60, -10, 54, 12, 30, 20, 8, 12, 0, 8, -8, 12, -30,
      20, -54, 12, -60, -10, -42, 2, -22, -6,
    ],
    colors: ["#eceaff", "#ffffff"],
    light: 1.4,
    outer: 6,
    inner: INNER,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { deep: "#6a62b0", high: "#ffffff", round: 9 },
  },
]

/** The hood of a thief, with its beak, which has been robbed. */
const hood: Glass = [
  {
    points: [
      -42, 6, -48, -24, -34, -52, -8, -64, -22, -84, 12, -82, 32, -60, 46, -32,
      42, 6, 0, 12,
    ],
    colors: ["#1c5ae0", "#2f86f8"],
    light: 1.35,
    outer: OUTER,
    inner: INNER,
    cut: alongLines([0, -92, -14, -40, -20, 16]),
    painted: {
      deep: "#121e78",
      high: "#8af0ff",
      round: 20,
      strokes: [wash([-36, -40, -30, -14], 13, 0.5, "#1ec8a0")],
    },
  },
  {
    points: [-16, -22, -4, -38, 20, -40, 40, -26, 30, -10, 4, -8],
    colors: ["#1a0c40"],
    light: 0.5,
    outer: 4.5,
    painted: {},
  },
  {
    points: [8, -28, 26, -30, 42, -16, 50, 8, 34, -4, 12, -12],
    colors: ["#ffb030"],
    light: 1.4,
    outer: 4.5,
    painted: GOLD,
  },
]

/** A flat cap for a flat country, with the last ear of the harvest. */
const flatCap: Glass = [
  {
    points: limb([-16, -38, -24, -62, -40, -84], [6, 15, 2]),
    colors: ["#ffcf4a"],
    light: 1.45,
    outer: 4.5,
    painted: {
      ...GOLD,
      strokes: [
        line([-14, -54, -26, -56, -36, -52], 2.6),
        line([-20, -68, -30, -69, -40, -64], 2.4),
      ],
    },
  },
  {
    points: [
      -52, -6, -50, -28, -28, -46, 10, -50, 42, -36, 52, -14, 40, -4, 0, 0,
    ],
    colors: ["#4cae34", "#7ad048", "#58b83a"],
    light: 1.35,
    outer: OUTER,
    inner: INNER,
    cut: alongLines([-10, -56, -24, 6], [14, -56, 26, 6]),
    painted: { deep: "#1c5048", high: "#e4ff9a", round: 18 },
  },
  {
    points: [-44, -8, 0, -4, 44, -12, 64, 4, 40, 11, 0, 9, -42, 7],
    colors: ["#3a8a3c"],
    light: 1.25,
    outer: OUTER,
    painted: { deep: "#123c40", high: "#b0e070", round: 8 },
  },
]

/** The plume of a horse that went to war, and was at peace at last. */
const plume: Glass = [
  {
    points: limb(
      [0, -10, -6, -44, 10, -74, 42, -76, 62, -50],
      [16, 24, 26, 20, 3],
    ),
    colors: ["#1f62e8", "#3a92ff", "#58b4ff"],
    light: 1.4,
    outer: OUTER,
    inner: INNER,
    cut: alongLines([-40, -42, 30, -42], [24, -100, 24, -40]),
    painted: {
      deep: "#14207a",
      high: "#c0f0ff",
      round: 12,
      strokes: [line([0, -14, -5, -44, 11, -72, 42, -74, 58, -54], 3)],
    },
  },
  {
    points: [-42, 8, -32, -16, 0, -24, 32, -16, 42, 8, 0, 14],
    colors: ["#b8c4e8", "#dce4ff"],
    light: 1.35,
    outer: OUTER,
    inner: INNER,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { deep: "#4a4a9a", high: "#ffffff", round: 12 },
  },
  ball(0, -10, 11, "#ffc43c"),
]

export const KEEPSAKES: Readonly<Record<HeroName, Glass>> = {
  angler: boat,
  beekeeper: straw,
  bellguard: bell,
  doorward: cap,
  foxglove: blossom,
  grandmother: hair,
  magpie: hood,
  miller: flatCap,
  warhorse: plume,
}

/** Where the middle of each is, from its brim. */
export const KEEPSAKE_MIDDLE = -34
