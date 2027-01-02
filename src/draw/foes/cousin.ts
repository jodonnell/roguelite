import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const PINK = "#ff9ccc"
const CREAM = "#fff3dc"
const PLUM = "#a23f86"
const SKIN = "#ffd0a8"
const GOLD = "#ffcf4a"
const MINT = "#7fd8b8"
const STRAW = "#f0c45a"

const EYES = {
  at: [
    [0, -20],
    [25, -20],
  ],
  size: 10,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(17, 6, a, b, NIGHT, { light: 0.4, outer: 2 }),
]
const grin: Glass = [
  {
    points: [3, 1, 17, 6, 32, 0, 28, 11, 17, 15, 7, 11],
    colors: ["#ffffff"],
    outer: 2.6,
  },
]

/** The nightshirt that he flies with: full of hot air, as he is. */
const shirt: Glass = [
  // The sleeves, tied off at the end.
  ...[-1, 1].map((side) => ({
    points: [
      side * 44,
      -180,
      side * 66,
      -186,
      side * 82,
      -174,
      side * 78,
      -158,
      side * 62,
      -152,
      side * 46,
      -154,
    ],
    colors: [CREAM],
    light: 1.1,
    outer: 4.5,
  })),
  {
    points: [
      -20, -128, -46, -146, -60, -176, -50, -206, -22, -224, 0, -228, 22, -224,
      50, -206, 60, -176, 46, -146, 20, -128,
    ],
    colors: [CREAM, PINK],
    light: 1.1,
    // Stripes, as on all good nightshirts.
    cut: (x, y) => Math.round((x + (y + 176) * x * 0.004) / 19) + 40,
  },
  ...[-204, -182, -160].map((y) =>
    disc(8, y, 5, 5, GOLD, { light: 1.4, outer: 2.6 }),
  ),
]

const cord = (from: number, to: number): Glass[number] => ({
  points: [from - 2, -134, from + 2, -134, to + 2, -86, to - 2, -86],
  colors: [GOLD],
  isSharp: true,
  outer: 2.4,
})

/** The rival heir. All the gold is his, he says. */
export const cousin: FoeGlass = {
  scale: 0.54,
  gives: 0.7,
  parts: {
    shirt: { late: 0.06, glass: shirt },
    cords: { glass: [cord(-17, -20), cord(17, 20)] },
    sack: {
      at: [-20, -40],
      late: 0.4,
      hangs: true,
      glass: [
        {
          points: [
            4, -8, -10, 2, -34, 14, -42, 36, -28, 52, -4, 52, 10, 34, 8, 10,
          ],
          colors: ["#c9743a", "#b8602c"],
          cut: (x, y) => (y < 26 ? 0 : 2) + (x < -16 ? 0 : 1),
          outer: 4.5,
        },
        disc(-16, 32, 11, 11, GOLD, { light: 1.5, outer: 3 }),
      ],
    },
    leftLeg: {
      at: [-10, -26],
      late: 0.35,
      hangs: true,
      glass: [
        {
          points: [-7, -4, 7, -4, 8, 12, 17, 15, 16, 24, -8, 24],
          colors: [PLUM],
          outer: 4.5,
        },
      ],
    },
    rightLeg: {
      at: [13, -26],
      late: 0.45,
      hangs: true,
      glass: [
        {
          points: [-7, -4, 7, -4, 8, 12, 17, 15, 16, 24, -8, 24],
          colors: ["#c25aa4"],
          outer: 4.5,
        },
      ],
    },
    coat: {
      at: [0, -22],
      glass: [
        {
          points: [-22, -46, 22, -46, 31, -20, 28, 4, 2, 8, -26, 4, -31, -20],
          colors: [PINK, "#f77fb8", "#ffb4d8"],
          cut: (x) => (x < -9 ? 0 : x < 12 ? 1 : 2),
        },
        {
          points: [-2, -44, 24, -42, 27, -18, 20, 2, 4, 0],
          colors: [MINT],
          outer: 3,
        },
        disc(13, -30, 4, 4, GOLD, { light: 1.4, outer: 2 }),
        disc(14, -15, 4, 4, GOLD, { light: 1.4, outer: 2 }),
      ],
    },
    head: { at: [2, -64], late: 0.15 },
    ruff: {
      on: "head",
      at: [0, 4],
      glass: [
        {
          points: [
            -34, -6, -22, -12, -8, -8, 6, -13, 20, -8, 36, -8, 32, 6, 18, 10, 4,
            7, -10, 11, -24, 7,
          ],
          colors: ["#ffffff", CREAM],
          light: 1.15,
          cut: (x) => Math.floor((x + 34) / 13),
          outer: 4,
          inner: 2.4,
        },
      ],
    },
    skull: {
      on: "head",
      at: [0, -8],
      glass: [
        {
          points: ellipse(6, -18, 36, 32, 16),
          colors: [SKIN, "#ffc08e"],
          light: 1.05,
          cut: (x) => (x < 2 ? 0 : 1),
        },
        // One lock of hair, and a lot of work went into that.
        {
          points: [
            -32, -16, -36, -36, -20, -52, 4, -55, 24, -52, 38, -58, 45, -47, 34,
            -38, 12, -38, -10, -34, -18, -18,
          ],
          colors: [STRAW, "#e0a83a"],
          cut: (x) => Math.floor((x + 40) / 18),
        },
        disc(45, -8, 9, 7, "#ff9a7a", { outer: 3.6 }),
      ],
    },
    eyes: {
      on: "skull",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "dazed"),
      },
    },
    monocle: {
      on: "skull",
      at: [25, -20],
      hops: 0.4,
      late: 0.15,
      glass: [
        disc(0, 0, 15, 15, "#bff4ff", { light: 1.1, outer: 3.4 }),
        disc(-2, 1, 6, 7, NIGHT, { light: 0.35, outer: 1 }),
        disc(-5, -5, 3, 3, "#ffffff", { light: 1.7, outer: 0 }),
      ],
    },
    mouth: {
      on: "skull",
      looks: {
        idle: grin,
        windup: mouth(6, 4),
        strike: mouth(11, 9),
        rest: mouth(5, 3),
      },
    },
    moustache: {
      on: "skull",
      at: [20, -1],
      late: 0.3,
      points: 0,
      glass: [
        {
          points: [
            0, 2, -10, 5, -24, 2, -29, -9, -23, -12, -16, -5, 0, -6, 16, -5, 23,
            -12, 29, -9, 24, 2, 10, 5,
          ],
          colors: [STRAW],
          light: 1.1,
          outer: 3.4,
        },
      ],
    },
    net: {
      at: [16, -52],
      glass: [
        {
          points: [-8, -4, 98, -4, 98, 4, -8, 4],
          colors: ["#a8683a", "#c9844a"],
          isSharp: true,
          cut: (x) => Math.floor(x / 26),
          outer: 4,
        },
        disc(4, 0, 9, 8, SKIN, { outer: 3.6 }),
      ],
    },
    bag: {
      on: "net",
      at: [124, 0],
      late: 0.3,
      points: Math.PI / 2,
      glass: [
        {
          points: [
            -27, 0, -24, 22, -10, 42, 6, 44, 20, 28, 27, 0, 18, -11, 0, -14,
            -18, -11,
          ],
          colors: ["#e8fff8", "#bfeee0"],
          light: 1.15,
          cut: (x, y) =>
            Math.floor((x + y + 60) / 15) * 9 + Math.floor((x - y + 80) / 15),
          outer: 4,
          inner: 1.8,
        },
        {
          points: [
            ...ellipse(0, 0, 30, 11, 20),
            30,
            0,
            ...ellipse(0, 0, 23, -5, 20),
            23,
            0,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.2,
          outer: 3,
        },
      ],
    },
  },
  tells: true,
  poses: {
    idle: { pose: { net: { turn: -1.66 } } },
    // The net goes back over his shoulder, and he leans after it.
    windup: {
      pose: {
        all: { turn: -0.27, x: -20, tall: 0.07 },
        net: { turn: -2.5, wide: 0.12 },
        head: { turn: 0.1, x: 4 },
        sack: { turn: 0.3 },
      },
      steps: 34,
      ease: creep,
    },
    strike: {
      pose: {
        all: { turn: 0.16, x: 0 },
        net: { turn: -0.12, wide: 0.05 },
        head: { turn: -0.08, x: 6 },
        shirt: { wide: -0.04, turn: -0.12 },
      },
      steps: 5,
    },
    rest: {
      pose: {
        net: { turn: -1.75, wide: -0.42 },
        head: { turn: 0.2, y: 4 },
        shirt: { tall: -0.06, wide: 0.05 },
        monocle: { y: 16, x: 4 },
      },
      // It has come down over his own head.
      steps: 16,
      ease: easeOut,
    },
    "idle leaves": {
      pose: { net: { turn: -1.2 }, head: { turn: -0.15 } },
      steps: 10,
    },
  },
  stirs({ foe: { mood, purse, attack }, time, ahead }) {
    const float = Math.sin(time * 0.06)
    const isWaving = attack === "leaves"
    /** What he has already, he has on him. */
    const full = Math.min(0.75, purse / 120)
    return {
      all: {
        y: mood === "strike" ? 0 : float * 5,
        turn: mood === "idle" ? Math.min(0.12, ahead * 0.014) : 0,
      },
      shirt: { wide: float * 0.02, tall: -float * 0.02 },
      sack: { wide: full - 0.25, tall: full * 0.7 - 0.25 },
      net: { turn: isWaving ? Math.sin(time * 0.3) * 0.35 : float * 0.06 },
      leftLeg: { turn: Math.sin(time * 0.16) * 0.25 },
      rightLeg: { turn: Math.sin(time * 0.16 + 2) * 0.25 },
    }
  },
  splinters: [PINK, CREAM, GOLD, MINT, PLUM],
}
