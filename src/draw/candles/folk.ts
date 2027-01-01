import type { CandleName } from "@/src/sim/candles"
import { disc, eyes, NIGHT, NO_LEAD } from "../foes/pieces"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"

/*
 * The candles as they stand at the gate: each is somebody. Their feet are at 0, 0.
 */

type Folk = Readonly<{
  /** The candle, with its face while it sleeps and while it burns. */
  body: Glass
  asleep: Glass
  awake: Glass
  /** Where the wicks are, and how large each flame is. */
  wicks: readonly Readonly<{ x: number; y: number; size: number }>[]
}>

type Points = Shape["points"]

/** A stick of wax with drops at its shoulders, on a small dish. */
const wax = (
  wide: number,
  high: number,
  colors: readonly string[],
  x = 0,
): Shape[] => {
  const half = wide / 2
  return [
    {
      points: ellipse(x, -4, half + 20, 13, 24),
      colors: ["#c98a3a", "#e0a84a", "#b87a30"],
      light: 0.95,
      outer: 5,
      cut: (px) => Math.floor((px - x + 100) / 24),
    },
    {
      points: [
        x - half,
        -8,
        x - half - 2,
        -high * 0.5,
        x - half,
        -high + 8,
        x - half + 9,
        -high,
        x + half - 9,
        -high,
        x + half,
        -high + 8,
        x + half + 2,
        -high * 0.5,
        x + half,
        -8,
      ],
      colors,
      light: 1,
      outer: 6,
      cut: (px, py) =>
        (px < x - half * 0.3 ? 0 : 1) + 2 * Math.floor((py + high) / 46),
    },
    {
      points: [
        x - half - 5,
        -high + 4,
        x - half + 8,
        -high - 5,
        x + half - 8,
        -high - 5,
        x + half + 5,
        -high + 4,
        x + half + 4,
        -high + 34,
        x + half - 4,
        -high + 40,
        x + half - 11,
        -high + 18,
        x,
        -high + 16,
        x - half * 0.4,
        -high + 28,
        x - half + 5,
        -high + 17,
        x - half - 3,
        -high + 22,
      ],
      colors: [colors[colors.length - 1]],
      light: 1.18,
      outer: 5,
    },
  ]
}

const pair = (y: number, apart: number, size: number, x = 0) =>
  ({
    at: [
      [x - apart, y],
      [x + apart, y],
    ],
    size,
    // Whoever is no danger has no red eyes.
    rage: NIGHT,
  }) as const

const mouth = (y: number, a: number, b: number, x = 0) =>
  disc(x, y, a, b, NIGHT, { light: 0.4, outer: 2.4 })
const lip = (points: Points): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.4,
  outer: 2,
})
/** A line that is glad, or not: `bend` is how far its ends go up. */
const line = (y: number, wide: number, bend: number, x = 0) =>
  lip([
    x - wide,
    y - bend,
    x - wide / 2,
    y,
    x + wide / 2,
    y,
    x + wide,
    y - bend,
    x + wide / 2,
    y + 5,
    x - wide / 2,
    y + 5,
  ])

const TEETH = "#fff6dc"

const timid = pair(-104, 13, 12)
const treasurer = pair(-92, 14, 12)
const sore = pair(-78, 19, 14)
const wick = pair(-84, 14, 14)
const soup = pair(-74, 17, 13)
const stub = pair(-42, 20, 13)
const dim = pair(-112, 13, 12)
const warder = pair(-106, 14, 13)
const back = pair(-104, 15, 12)
const maw = pair(-104, 21, 13)
const lodging = pair(-88, 16, 13)
const last = pair(-126, 14, 12)

export const folk: Readonly<Record<CandleName, Folk>> = {
  timidTaper: {
    body: wax(48, 142, ["#ffeeb8", "#ffe08a", "#fff8dc"]),
    asleep: [...eyes(timid, "tired"), line(-80, 9, -5)],
    awake: [...eyes(timid, "wide"), mouth(-80, 6, 8)],
    wicks: [{ x: 0, y: -146, size: 0.85 }],
  },
  treasurersCandle: {
    body: [
      ...wax(56, 128, ["#ff9ccc", "#fff3dc", "#ffc4e0"]),
      {
        points: [-16, -20, 0, -32, 16, -20, 16, -44, 0, -34, -16, -44],
        colors: ["#7fd8b8"],
        outer: 3.4,
      },
    ],
    asleep: [
      ...eyes(treasurer, "shut"),
      lip([-26, -70, -10, -76, 0, -72, 10, -76, 26, -70, 10, -64, -10, -64]),
    ],
    awake: [
      ...eyes(treasurer, "calm"),
      disc(14, -92, 17, 17, "#bff4ff", { light: 1.1, outer: 3.4 }),
      disc(15, -91, 6, 7, NIGHT, { light: 0.35, outer: 1 }),
      {
        points: [
          0, -70, -14, -64, -28, -70, -32, -84, -22, -80, -12, -76, 0, -76, 12,
          -76, 22, -80, 32, -84, 28, -70, 14, -64,
        ],
        colors: ["#f0c45a"],
        outer: 3.2,
      },
    ],
    wicks: [{ x: 0, y: -132, size: 0.95 }],
  },
  soreLoser: {
    body: wax(76, 116, ["#ffb35a", "#ff9a3a", "#ffd08a"]),
    asleep: [...eyes(sore, "tired"), line(-46, 16, -6)],
    awake: [
      ...eyes(sore, "angry"),
      lip([-22, -52, 22, -52, 24, -36, -24, -36]),
      ...[-13, 0, 13].map((x) => ({
        points: [x - 5, -50, x + 5, -50, x + 5, -38, x - 5, -38],
        colors: [TEETH],
        isSharp: true,
        light: 1.3,
        outer: 1.6,
      })),
    ],
    wicks: [{ x: 0, y: -120, size: 1.2 }],
  },
  secondHelping: {
    body: [
      ...wax(74, 108, ["#ffd9b8", "#ffc49a", "#fff0dc"]),
      // A napkin, tied for a long evening at the table.
      {
        points: [
          -41, -52, 0, -44, 41, -52, 36, -36, 14, -30, 0, -8, -14, -30, -36,
          -36,
        ],
        colors: ["#8fb4f0", "#a9c8fa"],
        light: 1.1,
        outer: 4,
        cut: (x) => Math.floor((x + 60) / 24),
      },
    ],
    asleep: [...eyes(soup, "shut"), line(-56, 12, 3)],
    awake: [
      ...eyes(soup, "calm"),
      line(-57, 14, 6),
      disc(9, -50, 6, 7, "#ff9ccc", { outer: 2 }),
    ],
    wicks: [{ x: 0, y: -112, size: 0.95 }],
  },
  turnkey: {
    body: [
      ...wax(62, 146, ["#a8f0e6", "#4fe6dc", "#d6fff4"]),
      // A belt, and all that hangs from it: nobody else knows what each is for.
      {
        points: [-36, -50, 0, -44, 36, -50, 36, -38, 0, -32, -36, -38],
        colors: ["#8a5a3a"],
        outer: 4,
      },
      {
        points: ellipse(0, -28, 17, 16, 20),
        colors: ["#f0c45a"],
        outer: 4,
      },
      disc(0, -28, 9, 8, NIGHT, { light: 0.4, outer: 2 }),
      ...[-13, 3, 17].map((x, i) => ({
        points: [
          x - 4,
          -20,
          x + 4,
          -20,
          x + 4,
          -4,
          x + 11,
          -3,
          x + 11,
          5,
          x + 4,
          6,
          x - 4,
          8,
        ],
        colors: [["#f0c45a", "#cfe4f4", "#ff9ccc"][i]],
        light: 1.1,
        outer: 3,
      })),
    ],
    asleep: [...eyes(warder, "shut"), line(-82, 11, 0)],
    awake: [
      ...eyes(warder, "calm"),
      // It speaks through a keyhole.
      disc(0, -80, 7, 7, NIGHT, { light: 0.4, outer: 2 }),
      lip([-4, -78, 4, -78, 8, -64, -8, -64]),
    ],
    wicks: [{ x: 0, y: -150, size: 0.95 }],
  },
  stubbornStub: {
    body: [
      ...wax(86, 68, ["#a4ecd8", "#7adcc0", "#d0fff0"]),
      // It has been put out before.
      ...[0.7, -0.7].map((turn) => ({
        points: [-14, -4, 14, -4, 14, 4, -14, 4].map((_, i, all) =>
          i % 2
            ? -16 + all[i - 1] * Math.sin(turn) + all[i] * Math.cos(turn)
            : 25 + all[i] * Math.cos(turn) - all[i + 1] * Math.sin(turn),
        ),
        colors: ["#fff3dc"],
        isSharp: true,
        outer: 3,
      })),
    ],
    asleep: [...eyes(stub, "shut"), line(-20, 11, 0, -6)],
    awake: [...eyes(stub, "tired"), line(-20, 12, 5, -6)],
    wicks: [{ x: 0, y: -72, size: 1 }],
  },
  dimRelation: {
    body: wax(48, 150, ["#8a94d8", "#a9b4f0", "#c8d0ff"]),
    asleep: [...eyes(dim, "shut"), line(-86, 8, 0)],
    awake: [...eyes(dim, "tired"), mouth(-86, 7, 5)],
    wicks: [{ x: 0, y: -154, size: 0.5 }],
  },
  fullHouse: {
    body: [
      ...wax(38, 84, ["#ffd45a", "#ffc23e", "#ffe9a0"], -40),
      ...wax(38, 104, ["#ffc23e", "#ffb03a", "#ffe08a"], 38),
      ...wax(44, 134, ["#ffe08a", "#ffd45a", "#fff2c0"], 0),
    ],
    asleep: [
      ...eyes(pair(-100, 11, 10), "shut"),
      ...eyes(pair(-54, 9, 8, -42), "shut"),
      ...eyes(pair(-72, 9, 8, 41), "shut"),
    ],
    awake: [
      ...eyes(pair(-100, 11, 10), "calm"),
      line(-80, 9, 5),
      ...eyes(pair(-54, 9, 8, -42), "wide"),
      mouth(-37, 5, 5, -42),
      ...eyes(pair(-72, 9, 8, 41), "angry"),
      line(-54, 8, 3, 41),
    ],
    wicks: [
      { x: -40, y: -88, size: 0.65 },
      { x: 38, y: -108, size: 0.65 },
      { x: 0, y: -138, size: 0.85 },
    ],
  },
  shortWick: {
    body: [
      ...wax(62, 118, ["#4a62b8", "#3c50a0", "#8aa6f0"]),
      // The dark has had a bite of it already.
      {
        points: [36, -66, 22, -62, 27, -53, 15, -46, 26, -39, 21, -29, 36, -26],
        colors: ["#120a2c"],
        isSharp: true,
        light: 0.35,
        outer: 3.6,
      },
    ],
    asleep: [...eyes(wick, "shut"), line(-58, 9, 0, -8)],
    awake: [...eyes(wick, "wide"), mouth(-57, 9, 6, -8)],
    wicks: [{ x: 0, y: -122, size: 0.42 }],
  },
  backtalker: {
    body: wax(58, 146, ["#c9a2ff", "#b088f0", "#e4d0ff"]),
    asleep: [...eyes(back, "shut"), line(-70, 13, -4)],
    awake: [
      ...eyes(back, "angry"),
      mouth(-66, 19, 16),
      disc(4, -58, 11, 7, "#ff9ccc", { outer: 2 }),
    ],
    wicks: [{ x: 0, y: -150, size: 0.95 }],
  },
  hungryRoom: {
    body: wax(88, 138, ["#a4dc6a", "#8acc50", "#d0f4a0"]),
    asleep: [...eyes(maw, "shut"), line(-58, 26, 8)],
    awake: [
      ...eyes(maw, "wide"),
      lip([-38, -78, 0, -72, 38, -78, 34, -42, 0, -28, -34, -42]),
      ...[-24, -8, 8, 24].flatMap((x) => [
        {
          points: [x - 8, -76, x + 8, -76, x, -58],
          colors: [TEETH],
          isSharp: true,
          light: 1.3,
          outer: 2,
        },
        {
          points: [x - 7, -36, x + 7, -36, x, -52],
          colors: [TEETH],
          isSharp: true,
          light: 1.3,
          outer: 2,
        },
      ]),
    ],
    wicks: [{ x: 0, y: -142, size: 1.1 }],
  },
  lodger: {
    body: [
      ...wax(66, 122, ["#7ac4f0", "#5aaee0", "#b4e4ff"]),
      // The key to a room upstairs.
      {
        points: [-7, -34, 7, -34, 7, -14, 14, -14, 14, -6, -7, -6],
        colors: ["#ffcf4a"],
        isSharp: true,
        light: 1.2,
        outer: 3.4,
      },
      disc(0, -38, 11, 10, "#ffcf4a", { light: 1.2, outer: 3.4 }),
      disc(0, -38, 4, 4, NIGHT, { outer: 1 }),
    ],
    asleep: [...eyes(lodging, "shut"), line(-64, 9, 3)],
    awake: [...eyes(lodging, "calm"), line(-64, 14, 7)],
    wicks: [
      { x: -22, y: -126, size: 0.6 },
      { x: 22, y: -126, size: 0.6 },
    ],
  },
  lastWord: {
    body: [
      ...wax(56, 164, ["#ffffff", "#e8e4ff", "#fffbe8"]),
      {
        points: [
          -30, -46, 0, -40, 30, -46, 24, -14, 10, -24, 0, -8, -10, -24, -24,
          -14,
        ],
        colors: ["#cfc8f0", "#ffffff"],
        outer: 4,
        cut: (x) => Math.floor((x + 60) / 20),
      },
    ],
    asleep: [...eyes(last, "shut"), line(-96, 10, 0)],
    awake: [
      ...eyes(last, "wide"),
      mouth(-94, 12, 12),
      // One finger, which is raised.
      {
        points: [
          36, -72, 34, -90, 40, -118, 50, -120, 52, -92, 62, -86, 58, -70,
        ],
        colors: ["#fffbe8"],
        outer: 4,
      },
    ],
    wicks: [{ x: 0, y: -168, size: 1.05 }],
  },
}

/** A flame that stands on 0, 0, in the color of its candle. */
export const flameOf = (color: string): Glass => [
  {
    points: [
      0, 6, -16, -4, -21, -22, -12, -42, -2, -54, 4, -74, 10, -50, 19, -34, 21,
      -16, 14, -2,
    ],
    colors: [color],
    light: 1.55,
    outer: 4,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -30 ? 2 : 0),
  },
  {
    points: [0, 0, -9, -8, -9, -22, 1, -42, 9, -22, 9, -8],
    colors: ["#fffbe0"],
    light: 1.9,
    outer: NO_LEAD,
  },
]
/** What is left of one that is out. */
export const wickGlass: Glass = [
  {
    points: [-3, 4, -2, -14, 3, -18, 4, 4],
    colors: ["#3a2c50"],
    light: 0.7,
    outer: 3,
  },
]
