import { SECRET_NAMES, type SecretName } from "@/src/sim/secrets/names"
import { fan, strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { arch, box, ellipse, lancet, limb } from "../glass/shapes"

/*
 * The pictures of the great window, one for each chapter, around 0. Each has two panes:
 * the ground is the first that is found, and the figure on it the second.
 */

/** How large each picture is to each side. */
export const PICTURE = 70

const pane = (
  points: readonly number[],
  colors: readonly string[],
  more: Partial<Shape> = {},
): Shape => ({
  points,
  colors,
  isSharp: true,
  light: 0.98,
  outer: 3.4,
  inner: 2.2,
  ...more,
})
const GOLD = ["#ffd564", "#ffc23e", "#ffe08a"]
const CREAM = ["#fff4d8", "#ffe9bc"]

const moth = (x: number, y: number, size: number): Shape[] => [
  pane(
    [-1, 1]
      .flatMap((way) => [0, -4, 26 * way, -24, 30 * way, 4, 12 * way, 18])
      .map((v, i) => v * size + (i % 2 ? y : x)),
    ["#fff0cc", "#ffdcec"],
    { cut: (px) => (px < x ? 0 : 1) },
  ),
  pane(ellipse(x, y - 2 * size, 5 * size, 14 * size, 12), ["#b88ad8"]),
]

/** A small house, whose foot is at y. */
const house = (x: number, y: number, size: number, color: string): Shape[] => [
  pane(box(x - 15 * size, y - 24 * size, 30 * size, 24 * size), [color]),
  pane(
    [
      x - 21 * size,
      y - 23 * size,
      x,
      y - 46 * size,
      x + 21 * size,
      y - 23 * size,
    ],
    ["#e8925a"],
  ),
  pane(arch(x, y - 2, 11 * size, 16 * size), CREAM, { light: 1.2, outer: 2.6 }),
]

const figures: Readonly<Record<SecretName, Glass>> = {
  // A window, with nothing around it
  thinWall: [
    pane(lancet(0, 46, 58, 94), GOLD, { cut: fan(0, 10, 9) }),
    pane(lancet(0, 39, 43, 76), ["#8fd8f4", "#b4e8f8", "#d8f4ff"], {
      cut: (x, y) => (x < 0 ? 0 : 1) + (y < 4 ? 2 : 0),
      inner: 4,
      light: 1.15,
    }),
  ],
  // A door that stands ajar, and a foot on its way through
  sealedDoor: [
    pane(arch(0, 46, 66, 92), ["#fff0b0"], { light: 1.3 }),
    pane(
      [-33, 46, -33, -14, -25, -32, 12, -20, 12, 52],
      ["#9c6ac8", "#8a5ab8"],
      {
        cut: strips(0, 15),
      },
    ),
    pane(ellipse(3, 14, 4, 5, 10), GOLD, { outer: 2 }),
  ],
  roomBehind: [
    ...house(-26, 40, 1, "#ffd9a0"),
    ...house(24, 44, 1.05, "#c8b4f0"),
    ...house(0, 0, 0.95, "#a8dcc0"),
  ],
  // Two rooms nose to nose
  inTurn: [
    pane(
      [-52, 34, -50, -20, -30, -40, -10, -20, -8, 4, -2, 8, -10, 14, -12, 34],
      ["#ffd9a0", "#ffc988"],
      { cut: strips(1.2, 26) },
    ),
    pane(
      [52, 34, 50, -20, 30, -40, 10, -20, 10, 2, 3, 8, 10, 14, 12, 34],
      ["#a8dcf0", "#90ccec"],
      { cut: strips(1.9, 26) },
    ),
    ...[-26, 26].map((x) =>
      pane(ellipse(x, -8, 8, 6, 12), CREAM, { light: 1.2, outer: 2.6 }),
    ),
  ],
  // A brush, and what it has just begun
  tellingWindow: [
    pane(
      limb([-46, -10, -20, -34, 12, -24, 30, 2], [6, 11, 12, 5]),
      ["#8fd8f4", "#a8dcc0", "#ffd564"],
      { cut: strips(0.2, 24), light: 1.1 },
    ),
    pane(limb([26, 48, -2, 14], [5, 7]), GOLD),
    pane([-9, 20, 5, 8, -4, -8, -24, -14, -20, 4], ["#fff4d8", "#e8b4d8"], {
      cut: (x, y) => (x + y < -8 ? 1 : 0),
    }),
  ],
  strayKey: [
    pane(ellipse(0, -24, 23, 23, 20), GOLD, {
      cut: fan(0, -24, 7),
      light: 1.1,
    }),
    pane(ellipse(0, -24, 9, 9, 14), ["#5a4a9a"], { light: 0.7 }),
    pane(
      [
        -6, -2, 6, -2, 6, 48, 25, 48, 25, 38, 17, 38, 17, 31, 25, 31, 25, 22, 6,
        22, 6, 48, -6, 48,
      ],
      GOLD,
    ),
  ],
  foesBell: [
    pane(
      [-34, 28, -24, 14, -20, -20, -8, -38, 8, -38, 20, -20, 24, 14, 34, 28],
      GOLD,
      {
        cut: strips(0, 19),
      },
    ),
    pane(ellipse(0, 36, 9, 9, 12), ["#fff0b0"], { light: 1.2 }),
    pane(limb([-14, -42, 0, -52, 14, -42], [3, 5, 3]), CREAM),
  ],
  // Eyes in the dark, all of them curious
  shyShutters: [
    [-28, -20, 13],
    [6, -30, 9],
    [30, -4, 14],
    [-8, 14, 16],
    [-38, 26, 8],
    [24, 34, 10],
  ].flatMap(([x, y, r]) => [
    pane(ellipse(x, y, r * 1.3, r, 14), ["#ffe58a", "#fff0b0"], {
      light: 1.25,
      cut: (px) => (px < x ? 0 : 1),
    }),
    pane(ellipse(x + 2, y, r * 0.4, r * 0.62, 10), ["#3a2458"], {
      light: 0.4,
      outer: 1.6,
    }),
  ]),
  // Two who dance, around a drum
  sleepyDrum: [
    pane(
      [-46, 40, -34, -2, -24, -10, -14, 0, -12, 40],
      ["#e8a0d0", "#d888c0"],
      {
        cut: strips(0.4, 17),
      },
    ),
    pane(ellipse(-24, -24, 11, 12, 14), CREAM),
    pane([12, 40, 14, 0, 24, -10, 34, -2, 46, 40], ["#8fd8f4", "#74c4e8"], {
      cut: strips(-0.4, 17),
    }),
    pane(ellipse(24, -24, 11, 12, 14), CREAM),
    pane(limb([-16, 2, 0, -14, 16, 2], [4, 4, 4]), GOLD),
    pane(ellipse(0, 34, 17, 12, 16), GOLD, { cut: (_, y) => (y < 32 ? 0 : 1) }),
  ],
  pinwheels: [
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const at = (far: number, turn: number) => [
        Math.cos(turn) * far,
        Math.sin(turn) * far,
      ]
      const turn = (i * Math.PI) / 3
      return pane(
        [0, 0, ...at(38, turn), ...at(52, turn + 0.42), ...at(24, turn + 0.9)],
        [["#8fd8f4", "#a8dcc0", "#ffe08a", "#e8b4d8", "#b8a0f0", "#ffd9a0"][i]],
        { light: 1.05 },
      )
    }),
    pane(ellipse(0, 0, 8, 8, 12), GOLD),
  ],
  // A hand that is held up for a promise
  politeKnight: [
    pane(
      [
        -22, 50, -26, 12, -44, -10, -36, -20, -18, -4, -20, -44, -10, -46, -6,
        -14, -4, -52, 6, -52, 7, -14, 12, -46, 21, -43, 18, -10, 27, -30, 35,
        -26, 26, 14, 20, 50,
      ],
      ["#e8ecff", "#d4daf8", "#c0c8f0"],
      { cut: (x, y) => (y > 8 ? 3 : Math.floor((x + 60) / 15)) },
    ),
    pane(
      [0, 34, -11, 22, -10, 13, -4, 12, 0, 17, 4, 12, 10, 13, 11, 22],
      ["#ffc23e"],
      {
        light: 1.15,
        outer: 2.6,
      },
    ),
  ],
  // The soup, and somebody who smelled it
  mothShelf: [
    pane(
      [-40, 6, 40, 6, 34, 36, 18, 46, -18, 46, -34, 36],
      ["#6cb4d8", "#5aa4cc", "#80c4e4"],
      {
        cut: strips(0, 21),
      },
    ),
    pane(ellipse(0, 6, 41, 9, 22), ["#ffd564", "#ffc23e"], {
      light: 1.2,
      cut: strips(0, 30),
    }),
    ...moth(0, -26, 1),
  ],
}

const GROUNDS: Readonly<Record<SecretName, readonly string[]>> = {
  thinWall: ["#4a6ac0", "#5a7ad0", "#4060b0"],
  sealedDoor: ["#3f8a7a", "#4c9c8a", "#357a6c"],
  roomBehind: ["#5a4aa8", "#6a58bc", "#4c3e98"],
  inTurn: ["#8a4a8c", "#9c589c", "#7a407c"],
  tellingWindow: ["#6a4aa0", "#7a58b0", "#5c3e90"],
  strayKey: ["#2f7a94", "#3c8ca6", "#286a84"],
  foesBell: ["#4a56a8", "#5866ba", "#3e4a98"],
  shyShutters: ["#3a2a6a", "#46347c", "#30225c"],
  sleepyDrum: ["#5c3c8c", "#6c489c", "#4e327c"],
  pinwheels: ["#3a6ab0", "#487cc4", "#305c9c"],
  politeKnight: ["#3f7a5c", "#4c8c6a", "#346a4e"],
  mothShelf: ["#8a5a3c", "#9c6a46", "#7a4e34"],
}

type Picture = Readonly<{ ground: Glass; figure: Glass; missing: Glass }>

/** The same without any light behind it. */
const unlit = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    colors: ["#3c4468", "#363e60"],
    light: 0.34,
  }))

export const pictures = Object.fromEntries(
  SECRET_NAMES.map((name): [SecretName, Picture] => {
    const ground: Glass = [
      {
        points: ellipse(0, 0, PICTURE, PICTURE, 40),
        colors: GROUNDS[name],
        light: 0.9,
        outer: 7,
        inner: 2.4,
        cut: fan(0, 0, 11, [PICTURE * 0.66]),
      },
    ]
    return [
      name,
      {
        ground,
        figure: figures[name],
        missing: unlit([...ground, ...figures[name]]),
      },
    ]
  }),
) as Readonly<Record<SecretName, Picture>>
