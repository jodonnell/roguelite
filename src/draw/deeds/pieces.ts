import { disc, eyes, NIGHT } from "../foes/pieces"
import { bricks, fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { arch, box, ellipse } from "../glass/shapes"

/*
 * What the panes of the chronicle need and nothing else in the castle has. Each lies
 * around 0, 0, and is as large as it likes.
 */

const GOLD = ["#ffd45a", "#ffc23e", "#ffe28a"]

const starPoints = (long: number, short: number, count = 5) =>
  Array.from({ length: count * 2 }, (_, i) => {
    const far = i % 2 ? short : long
    const turn = (i / (count * 2)) * Math.PI * 2 - Math.PI / 2
    return [Math.cos(turn) * far, Math.sin(turn) * far]
  }).flat()

export const star: Glass = [
  {
    points: starPoints(50, 23),
    colors: GOLD,
    isSharp: true,
    light: 1.3,
    outer: 8,
    cut: fan(0, 0, 5),
  },
]

export const shield: Glass = [
  {
    points: [-44, -48, 0, -56, 44, -48, 46, 0, 28, 38, 0, 58, -28, 38, -46, 0],
    colors: ["#5ab0e8", "#7ac8f4", "#4a98d8", "#a0dcff"],
    outer: 8,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -4 ? 2 : 0),
  },
  {
    points: starPoints(26, 12),
    colors: ["#fff6dc"],
    isSharp: true,
    light: 1.4,
    outer: 4,
  },
]

/** All that is left of somebody's health. */
export const threadHeart: Glass = [
  {
    points: [-3, -110, 3, -110, 4, -20, -4, -20],
    colors: ["#fff3dc"],
    isSharp: true,
    outer: 3,
  },
  {
    points: [
      0, 48, -30, 20, -44, -6, -34, -28, -14, -28, 0, -12, 14, -28, 34, -28, 44,
      -6, 30, 20,
    ],
    colors: ["#ff9ccc", "#ffb8dc", "#f47ab4"],
    light: 1.15,
    outer: 7,
    cut: (x) => (x < -14 ? 0 : x < 14 ? 1 : 2),
  },
]

export const door: Glass = [
  {
    points: arch(0, 60, 84, 124),
    colors: ["#8a6a4e", "#a07c58"],
    outer: 8,
    cut: bricks(26, 22),
  },
  {
    points: arch(0, 60, 58, 104),
    colors: ["#ffe28a", "#ffcf5a"],
    light: 1.4,
    outer: 5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 0 ? 2 : 0),
  },
]

export const bundle: Glass = [
  {
    points: [-62, 60, -56, 66, 64, -52, 56, -58],
    colors: ["#b87a3e"],
    isSharp: true,
    outer: 6,
  },
  {
    points: [
      22, -30, 2, -16, -8, 12, 6, 38, 38, 44, 64, 28, 66, 0, 50, -20, 44, -40,
    ],
    colors: ["#7fd8b8", "#5abf9c", "#a4ecd4"],
    outer: 7,
    cut: (x, y) => Math.floor((x + y * 0.6 + 60) / 26),
  },
  disc(20, 10, 6, 6, "#fff3dc", { outer: 2 }),
  disc(44, 22, 6, 6, "#fff3dc", { outer: 2 }),
]

export const rose: Glass = [
  {
    points: ellipse(0, 0, 56),
    colors: ["#5ab0e8", "#ff9ccc", "#8ad86a", "#c9a2ff", "#7fe0d0", "#ffb35a"],
    light: 1.2,
    outer: 8,
    cut: fan(0, 0, 12, [30]),
  },
  disc(0, 0, 14, 14, "#fff2c0", { light: 1.7, outer: 5 }),
]

/** Its own floor. */
export const bowl: Glass = [
  {
    points: ellipse(0, -2, 62, 18),
    colors: ["#ffb35a", "#ff9e44", "#ffc67a"],
    light: 1.2,
    outer: 7,
    cut: (x) => Math.floor((x + 80) / 34),
  },
  {
    points: [
      -62, 2, -30, 16, 0, 19, 30, 16, 62, 2, 44, 42, 18, 54, -18, 54, -44, 42,
    ],
    colors: ["#5a9ae0", "#7ab4f0", "#4a86cc"],
    outer: 7,
    cut: (x) => Math.floor((x + 80) / 30),
  },
]

export const shirt: Glass = [
  {
    points: [
      -18, -50, -44, -42, -72, 2, -48, 18, -34, -4, -36, 54, 36, 54, 34, -4, 48,
      18, 72, 2, 44, -42, 18, -50, 0, -38,
    ],
    colors: ["#ffffff", "#e8f0ff", "#fffbe8", "#dce6ff"],
    isSharp: true,
    light: 1.15,
    outer: 7,
    cut: (x, y) =>
      (x < 0 ? 0 : 1) + (y < 4 ? 2 : 0) + (Math.abs(x) > 36 ? 4 : 0),
  },
  disc(0, -14, 5, 5, NIGHT, { outer: 1 }),
  disc(0, 10, 5, 5, NIGHT, { outer: 1 }),
]

export const letter: Glass = [
  {
    points: box(-58, -34, 116, 76),
    colors: ["#fff3dc", "#ffe6b8", "#fffbe8", "#ffe0ac"],
    isSharp: true,
    outer: 7,
    cut: (x, y) => {
      const flap = y < 4 - Math.abs(x) * 0.62
      return flap ? 0 : y > Math.abs(x) * 0.62 + 4 ? 1 : x < 0 ? 2 : 3
    },
  },
  disc(0, 6, 13, 13, "#7ab4f0", { light: 1.2, outer: 4 }),
]

export const crown: Glass = [
  {
    points: [-46, 30, -54, -26, -26, -2, 0, -42, 26, -2, 54, -26, 46, 30],
    colors: GOLD,
    isSharp: true,
    light: 1.25,
    outer: 7,
    cut: (x) => Math.floor((x + 60) / 31),
  },
  disc(0, 14, 8, 8, "#7fe0d0", { light: 1.4, outer: 3 }),
]

export const moon: Glass = [
  {
    points: [
      14, -56, -24, -44, -46, -10, -36, 30, 0, 54, 34, 46, 6, 30, -10, 0, -4,
      -32,
    ],
    colors: ["#fff2c0", "#ffe9a0", "#fffbe0"],
    light: 1.35,
    outer: 7,
    cut: (_, y) => Math.floor((y + 60) / 38),
  },
]

export const feather: Glass = [
  {
    points: [
      0, 64, -22, 30, -32, -6, -22, -44, 0, -66, 22, -44, 32, -6, 22, 30,
    ],
    colors: ["#5ab0e8", "#7fe0d0", "#ff9ccc", "#ffd45a"],
    light: 1.1,
    outer: 7,
    cut: (x, y) =>
      (x < 0 ? 0 : 1) + 2 * Math.floor((y + Math.abs(x) * 0.8 + 80) / 24),
  },
  disc(0, -20, 14, 17, "#fff2c0", { light: 1.5, outer: 4 }),
]

export const sun: Glass = [
  {
    points: starPoints(58, 40, 10),
    colors: ["#ffb35a", "#ffc67a"],
    isSharp: true,
    light: 1.2,
    outer: 6,
    cut: fan(0, 0, 10),
  },
  disc(0, 0, 30, 30, "#fff0b8", { light: 1.6, outer: 4 }),
]

const wing = (side: number): Glass[number] => ({
  points: [
    side * 20,
    4,
    side * 40,
    -30,
    side * 78,
    -44,
    side * 74,
    -20,
    side * 82,
    -4,
    side * 62,
    6,
    side * 60,
    20,
    side * 40,
    20,
  ],
  colors: ["#e8f4ff", "#ffffff"],
  light: 1.1,
  outer: 5,
  cut: (x) => Math.floor(Math.abs(x) / 22),
})
/** Behind something that leaves. */
export const wings: Glass = [wing(-1), wing(1)]

export const pear: Glass = [
  {
    points: [
      0, -46, -14, -34, -18, -10, -34, 12, -30, 40, 0, 50, 30, 40, 34, 12, 18,
      -10, 14, -34,
    ],
    colors: ["#b8e06a", "#a0d050", "#d4f08a"],
    outer: 6,
    cut: (x) => Math.floor((x + 40) / 24),
  },
  {
    points: [-3, -44, 4, -64, 10, -62, 5, -42],
    colors: ["#8a5a3e"],
    outer: 3,
  },
]

/** Air, after a blow that hit nothing else. */
export const swirl: Glass = [0, 1, 2].map((i) => {
  const y = -34 + i * 32
  const long = [58, 46, 34][i]
  return {
    points: [
      -58,
      y + 7,
      long - 20,
      y + 5,
      long,
      y - 6,
      long - 6,
      y - 20,
      long - 18,
      y - 14,
      long - 12,
      y - 8,
      long - 24,
      y - 3,
      -58,
      y - 2,
    ],
    colors: [["#bff4ff", "#a0e4f8", "#d8faff"][i]],
    light: 1.1,
    outer: 5,
  }
})

export const spikes: Glass = [-44, -15, 15, 44].map((x) => ({
  points: [x - 17, 40, x, -44 - (x % 2) * 10, x + 17, 40],
  colors: ["#c8d4f0", "#8a9ad0"],
  isSharp: true,
  outer: 5,
  cut: (px: number) => (px < x ? 0 : 1),
}))

export const bubbles: Glass = [
  disc(-18, 22, 32, 32, "#9ae4f4", { light: 1.05, outer: 6 }),
  disc(26, -12, 22, 22, "#bff4ff", { light: 1.1, outer: 5 }),
  disc(8, -48, 13, 13, "#e0fbff", { light: 1.2, outer: 4 }),
  ...eyes(
    {
      at: [
        [-28, 18],
        [-8, 18],
      ],
      size: 9,
    },
    "wide",
  ),
  disc(-18, 36, 6, 7, NIGHT, { outer: 1 }),
]

/** Whoever only looks. */
export const lookers: Glass = eyes(
  {
    at: [
      [-28, 0],
      [28, 0],
    ],
    size: 26,
  },
  "calm",
)

/** The sweep of a blow. */
export const sweep: Glass = [
  {
    points: [-70, 30, -40, -14, 0, -30, 40, -20, 72, 16, 36, -2, 0, -8, -38, 6],
    colors: ["#fff6d0", "#ffe9a0"],
    light: 1.5,
    outer: 4,
    cut: (x) => Math.floor((x + 80) / 40),
  },
]
