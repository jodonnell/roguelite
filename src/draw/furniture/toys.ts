import { BUTTON, CAKE, COIN, DOOR } from "@/src/sim/furniture/greatThings"
import type { Toy } from "@/src/sim/hidden/lore"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL } from "../secrets/opal"

/*
 * What goes into the small house, and stands about in the next castle. It is the same
 * glass both times, so that one knows it again. All stand on 0, 0.
 */

const holes = [
  [-26, -4],
  [26, -4],
  [-20, 6],
  [20, 6],
] as const

const button: Glass = [
  {
    points: [
      -BUTTON.width / 2,
      -14,
      -BUTTON.width / 2 + 4,
      0,
      BUTTON.width / 2 - 4,
      0,
      BUTTON.width / 2,
      -14,
      BUTTON.width / 2,
      -26,
      -BUTTON.width / 2,
      -26,
    ],
    colors: ["#3c78b8", "#4a88c8", "#326aa8"],
    light: 0.84,
    outer: 6,
    inner: 2.6,
    cut: (x) => Math.floor((x + 120) / 40),
    painted: { ...PLINTH, round: 8 },
  },
  {
    points: ellipse(0, -28, BUTTON.width / 2, 17, 40),
    colors: ["#62a4e0", "#74b4ee", "#5494d0"],
    light: 1.04,
    outer: 6,
    inner: 2.6,
    cut: fan(0, -28, 12, [70]),
    painted: {
      ...MILK,
      strokes: [
        ...holes.map(([x, y]) => spot(ring(x, -28 + y, 6), "ink")),
        line([-26, -32, 20, -22], 5, { strength: 0.8 }),
        line([26, -32, -20, -22], 5, { strength: 0.8 }),
      ],
    },
  },
]

const RIM = COIN.width / 2
const coin: Glass = [
  {
    points: ellipse(0, -COIN.height / 2, RIM, COIN.height / 2, 44),
    colors: ["#e8b040", "#f4c458", "#dca034"],
    light: 1,
    outer: 6.5,
    inner: 2.6,
    cut: fan(0, -COIN.height / 2, 22, [RIM * 0.76]),
    painted: GILT,
  },
  {
    // A hen, as on every coin of this country
    points: [
      -44, -96, -52, -122, -34, -112, -18, -104, 2, -112, 12, -136, 28, -146,
      42, -136, 54, -128, 42, -122, 38, -96, 22, -74, -8, -66, -30, -76,
    ],
    colors: ["#fff0b8", "#ffe490"],
    light: 1.18,
    outer: 5,
    inner: 2.2,
    cut: fan(0, -100, 7),
    painted: { ...GILT, strokes: [spot(ring(30, -134, 3), "ink")] },
  },
]

const cake: Glass = [
  {
    points: [
      -CAKE.width / 2,
      0,
      -CAKE.width / 2 + 8,
      -96,
      CAKE.width / 2 - 8,
      -96,
      CAKE.width / 2,
      0,
    ],
    colors: ["#d8945c", "#e8a86c", "#fff0d0"],
    light: 0.98,
    outer: 6,
    inner: 2.6,
    cut: (x, y) =>
      y > -54 && y < -38
        ? 2
        : (y < -46 ? 3 : 6) + Math.floor((x + 120) / 60) * 9,
    painted: { deep: "#7a3a5c", high: "#fff4d0", round: 14 },
  },
  {
    points: [
      -CAKE.width / 2 - 2,
      -92,
      -CAKE.width / 2 + 10,
      -124,
      -40,
      -134,
      40,
      -134,
      CAKE.width / 2 - 10,
      -124,
      CAKE.width / 2 + 2,
      -92,
      88,
      -72,
      66,
      -90,
      40,
      -66,
      14,
      -90,
      -14,
      -74,
      -40,
      -92,
      -68,
      -68,
      -88,
      -90,
    ],
    colors: ["#ffd86c", "#ffe494", "#f8c850"],
    light: 1.12,
    outer: 5.5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 130) / 44),
    painted: { ...GILT, round: 12 },
  },
  {
    points: ellipse(0, -148, 21, 21, 22),
    colors: ["#b478d8", "#c890e8"],
    light: 1.1,
    outer: 4.6,
    painted: { ...MILK, strokes: [line([4, -166, 16, -178], 4)] },
  },
]

const W = DOOR.width / 2
/** The leaf of it turns by itself: see `greatDoor`. Its hinge is at the left. */
export const doorLeaf: Glass = [
  {
    points: arch(0, 0, DOOR.width - 26, DOOR.height - 16),
    colors: ["#4c9c8c", "#5cac9c", "#408c7e"],
    light: 0.96,
    outer: 5.5,
    inner: 2.6,
    cut: (x, y) => Math.floor((x + W) / 34) * 5 + Math.floor((y + 240) / 88),
    painted: {
      ...PLINTH,
      high: "#d8fff0",
      strokes: [spot(ring(32, -88, 7), "light"), line([-34, -44, 34, -44], 3)],
    },
  },
]
export const doorFrame: Glass = [
  {
    points: arch(0, 0, DOOR.width + 12, DOOR.height + 4),
    colors: ["#e8dcc4", "#f4ead4", "#dccfb4"],
    light: 0.9,
    outer: 6,
    inner: 2.4,
    cut: fan(0, -DOOR.height * 0.62, 17),
    painted: MILK,
  },
]
/** What is behind it, which is not what is behind it. */
export const doorway: Glass = [
  {
    points: arch(0, 0, DOOR.width - 26, DOOR.height - 16),
    colors: OPAL,
    light: 1.3,
    outer: 5,
    inner: 2.2,
    cut: fan(0, -90, 9, [44]),
    painted: MILK,
  },
]
export const doorStep: Glass = [
  {
    points: box(-W - 16, -10, DOOR.width + 32, 10),
    colors: ["#b8a888"],
    isSharp: true,
    light: 0.84,
    outer: 4.4,
    painted: { strokes: [wash([-60, -3, 60, -3], 5, 0.4)] },
  },
]

/** Crumbs, once a cake has been where it isn't any more. */
export const crumbs: Glass = [
  [-60, 8],
  [-22, 12],
  [10, 7],
  [48, 11],
  [74, 6],
].map(([x, size]) => ({
  points: ellipse(x, -size * 0.6, size, size * 0.7, 9),
  colors: ["#e8a86c"],
  light: 0.94,
  outer: 3,
}))
/** The hollow that a coin leaves on the floor. */
export const mark: Glass = [
  {
    points: limb([-70, -3, 0, -5, 70, -3], [3, 5, 3]),
    colors: ["#ffd564"],
    light: 0.9,
    outer: 3,
  },
]

export const toyGlass: Readonly<Record<Toy, readonly Glass[]>> = {
  button: [button],
  coin: [coin],
  cake: [cake],
  door: [doorFrame, doorLeaf, doorStep],
}
