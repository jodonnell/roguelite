import { between, line, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NIGHT, NO_LEAD } from "./pieces"
import { PEWTER_SCALE, stirPewter, wincePewter } from "./pewterStirs"

const PEWTER = "#7a96cc"
const PEWTER_LIGHT = "#e8f6ff"
const PEWTER_DEEP = "#30307c"
const SHADED = "#5a70b0"
const VELVET = "#b03cc8"
const VELVET_LIGHT = "#ff9af0"
const VELVET_DEEP = "#4a0e78"
const GOLD = "#f0b83a"
const LAMPLIGHT = "#ffd870"
const TONGUE = "#c8589c"

const cast = { deep: PEWTER_DEEP, high: PEWTER_LIGHT }
const velvet = { deep: VELVET_DEEP, high: VELVET_LIGHT }

/** A clawed foot, as old benches stand on. It hangs from its 0, 0. */
const paw = (color: string): Glass => [
  {
    points: [
      -12, -8, 12, -8, 11, 8, 20, 16, 22, 25, 14, 28, -13, 28, -17, 20, -11, 9,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      ...cast,
      round: 9,
      strokes: [
        line([1, 18, 3, 27], 2.4, { strength: 0.85 }),
        line([11, 17, 13, 26], 2.4, { strength: 0.85 }),
        wash([-10, -4, 10, -4], 8, 0.7, PEWTER_DEEP),
      ],
    },
  },
]

/** A window of a chapel with its foot here. */
const arch = (x: number, y: number, wide: number, high: number) => [
  x - wide,
  y,
  x - wide,
  y - high * 0.55,
  x - wide * 0.55,
  y - high * 0.85,
  x,
  y - high,
  x + wide * 0.55,
  y - high * 0.85,
  x + wide,
  y - high * 0.55,
  x + wide,
  y,
]

/** The rolled arm at its tail end. */
const scroll = (x: number, y: number): Shape => ({
  points: round(x, y, 19),
  colors: [PEWTER],
  light: 1.1,
  outer: 4.5,
  painted: {
    ...cast,
    strokes: [
      line(
        Array.from({ length: 15 }, (_, i) => i * 0.8).flatMap((turn) => [
          x + Math.cos(turn) * (1.6 + turn * 1.15),
          y + Math.sin(turn) * (1.6 + turn * 1.15),
        ]),
        3.4,
        { width: [3], strength: 0.85 },
      ),
    ],
  },
})

/** Where its windows are, on each third of it. */
const WINDOWS = [-21, 21] as const
const SILL = 15

/** A third of its seat. Its middle is at 0, 0, and it is round at its ends, to bend. */
const seat = (
  left: number,
  right: number,
  windows: readonly number[],
): Shape => ({
  points: [
    left,
    -14,
    left + 8,
    -19,
    0,
    -20,
    right - 8,
    -19,
    right,
    -14,
    right + 3,
    0,
    right,
    17,
    right - 9,
    21,
    0,
    19,
    left + 9,
    21,
    left,
    17,
    left - 3,
    0,
  ],
  colors: [PEWTER],
  light: 0.95,
  painted: {
    ...cast,
    round: 13,
    grain: 0,
    strokes: [
      wash([left + 6, -15, right - 6, -15], 7, 0.5),
      // The chapel that it is from, with somebody still up in it
      ...windows.flatMap((x) => [
        spot(arch(x, SILL, 13, 30), PEWTER_DEEP, { strength: 1 }),
        spot(arch(x, SILL - 3, 8.5, 22), "#c8863a", { strength: 1 }),
        line([x, SILL - 24, x, SILL - 3], 2.2, { width: [2.2] }),
        line([x - 8, SILL - 11, x + 8, SILL - 11], 2, { width: [2] }),
      ]),
    ],
  },
})

/** Its back, which stands up behind the cushions: three round arches under one rail. */
const crest = (left: number, right: number): Shape => {
  const wide = (right - left) / 3
  const leaves = [0, 1, 2].map((i) => left + wide * (i + 0.5))
  return {
    points: [
      left,
      -8,
      left,
      -38,
      ...leaves.flatMap((x) => [
        x - wide * 0.36,
        -49,
        x,
        -55,
        x + wide * 0.36,
        -49,
      ]),
      right,
      -38,
      right,
      -8,
    ],
    colors: [SHADED],
    light: 0.85,
    outer: 4.5,
    painted: {
      ...cast,
      round: 8,
      strokes: [
        ...leaves.map((x) => spot(round(x, -44, 3.6), PEWTER_DEEP)),
        line([left, -36, right, -36], 2.4, { width: [2.4], strength: 0.7 }),
        wash([left, -30, right, -30], 10, 0.7),
      ],
    },
  }
}

/** A plump cushion with a button in its middle. */
const pillow = (half: number): Glass => [
  {
    points: [
      -half,
      1,
      -half - 5,
      -8,
      -half + 3,
      -18,
      -half * 0.5,
      -21,
      0,
      -18,
      half * 0.5,
      -21,
      half - 3,
      -18,
      half + 5,
      -8,
      half,
      1,
      half * 0.5,
      5,
      0,
      3,
      -half * 0.5,
      5,
    ],
    colors: [VELVET],
    light: 1.14,
    painted: {
      ...velvet,
      round: 14,
      hatch: 0.1,
      strokes: [
        line([-half * 0.55, -17, -4, -9, 0, -8], 3, { strength: 0.5 }),
        line([half * 0.55, -17, 4, -9, 0, -8], 3, { strength: 0.5 }),
        line([-half * 0.5, 2, 0, -8, half * 0.5, 2], 2.6, { strength: 0.45 }),
        wash([-1, -8, 1, -8], 15, 0.5, VELVET_DEEP),
        spot(round(0, -8, 5.5, 4.6), GOLD),
      ],
    },
  },
]

/** An ear of velvet, like its cushions. `way` is to which side of the head it hangs. */
const ear = (way: 1 | -1): Glass => [
  {
    points: [
      -10, -5, 2, -11, 12, -3, 17, 18, 25, 41, 20, 60, 5, 63, -6, 46, -8, 18,
    ].map((value, i) => (i % 2 ? value : value * way)),
    colors: [VELVET],
    light: 1.12,
    painted: {
      ...velvet,
      round: 12,
      strokes: [
        line([3 * way, 3, 5 * way, 26, 12 * way, 50], 3, { strength: 0.45 }),
      ],
    },
  },
]

/** One half of its upper lip, full of sermons. */
const jowl = (way: 1 | -1): Glass => [
  {
    points: [-4, -7, 9, -6, 21, 3, 25, 18, 20, 31, 9, 34, 0, 26, -4, 10].map(
      (value, i) => (i % 2 ? value : value * way),
    ),
    colors: ["#9cb4e0"],
    light: 1.12,
    outer: 4,
    painted: {
      ...cast,
      round: 12,
      strokes: [
        spot(round(9 * way, 10, 1.9), PEWTER_DEEP),
        spot(round(15 * way, 15, 1.9), PEWTER_DEEP),
        spot(round(8 * way, 19, 1.9), PEWTER_DEEP),
      ],
    },
  },
]

const brow = (way: 1 | -1): Glass => [
  {
    points: [-15, 5, -13, -5, 0, -9, 14, -4, 16, 5, 2, 1].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [SHADED],
    outer: 4,
    painted: { ...cast, round: 6 },
  },
]

const EYES = {
  at: [
    [-10, -12],
    [22, -12],
  ],
  size: 12,
  color: "#7ae8ff",
  high: "#f0ffff",
} as const

/** A streak that its end leaves behind as it comes down, so far from where it turns. */
const streak = (far: number, wide: number, long: number): Shape => {
  const at = (away: number, turn: number) => [
    Math.cos(turn) * away,
    Math.sin(turn) * away,
  ]
  const parts = Array.from({ length: 9 }, (_, i) => i / 8)
  const way = (part: number) => Math.PI - 0.2 - part * long
  return {
    points: [
      ...parts.flatMap((part) => at(far, way(part))),
      ...parts
        .toReversed()
        .slice(1)
        .flatMap((part) => at(far - wide * (1 - part), way(part))),
    ],
    colors: [VELVET],
    light: 1.25,
    outer: NO_LEAD,
    painted: { ...velvet, round: 12 },
  }
}

/** Gone, until a pose brings it. */
const HIDDEN = { tall: -1, wide: -1 }
const paws = (front: number, middle: number, back: number, tall = 0) => ({
  pawFront: { turn: front, tall },
  pawFrontFar: { turn: front + 0.2, tall },
  pawMiddle: { turn: middle },
  pawMiddleFar: { turn: middle + 0.25 },
  pawBack: { turn: back },
  pawBackFar: { turn: back + 0.25 },
})
const shut = { maw: { tall: -0.92, wide: -0.3 }, tongue: HIDDEN }
const open = (far: number) => ({
  maw: { tall: far * 0.9 - 0.1, wide: far * 0.25 - 0.1 },
  chin: { y: far * 17 },
  jowlNear: { turn: far * 0.35 },
  jowlFar: { turn: -far * 0.35 },
})
/** Its ears lie on the floor, to both sides, as it lies on its back. */
const splayed = {
  nearEar: { turn: -1.55, tall: -0.1 },
  farEar: { turn: 1.55, tall: -0.35 },
}
/** Its brows go up by so much, and frown by so much. */
const brows = (up: number, frown: number) => ({
  browNear: { y: -up, turn: frown },
  browFar: { y: -up, turn: -frown },
})

const on = (part: string, x: number, y: number) =>
  ({ on: part, at: [x, y] }) as const

/** A pew that has been sat on for four hundred years, and has had enough. */
export const pewter: FoeGlass = {
  scale: PEWTER_SCALE,
  gives: 0.25,
  tells: true,
  parts: {
    // It falls round its front end, which is where this is fixed.
    smear: {
      at: [153, -106],
      light: VELVET_LIGHT,
      shine: 0.35,
      glass: [streak(306, 46, 0.62), streak(238, 27, 0.5)],
    },
    middle: { at: [0, -42], glass: [crest(-50, 50), seat(-50, 50, WINDOWS)] },
    back: {
      ...on("middle", -46, 0),
      isBehind: true,
      glass: [crest(-66, 8), seat(-84, 8, [-60, -21]), scroll(-75, -25)],
    },
    front: {
      ...on("middle", 46, 0),
      isBehind: true,
      glass: [crest(-8, 54), seat(-8, 68, [20, 51])],
    },
    // A bell rope, with its tassel.
    tail: {
      ...on("back", -76, -2),
      isBehind: true,
      late: 0.62,
      bends: [4.05, 4.5, 4.7, 3.9],
      glass: [
        {
          points: [0, -4, 24, -4, 24, 4, 0, 4],
          colors: [VELVET],
          outer: 3.6,
          painted: {
            ...velvet,
            strokes: between([2, -4, 7, 4], [18, -4, 23, 4], 4, (points) =>
              line(points, 2, { strength: 0.6 }),
            ),
          },
        },
        {
          points: [21, -6, 28, -6, 44, -10, 47, 0, 44, 10, 28, 6, 21, 6],
          colors: [GOLD],
          light: 1.2,
          outer: 4,
          painted: {
            high: "#fff0a0",
            deep: "#8a3a2a",
            strokes: [
              line([28, -7, 30, 0, 28, 7], 2.6),
              ...between([31, -4, 44, -6], [31, 4, 44, 6], 3, (points) =>
                line(points, 2, { strength: 0.6 }),
              ),
            ],
          },
        },
      ],
    },
    pawBackFar: {
      ...on("back", -26, 14),
      isBehind: true,
      glass: paw("#46569c"),
    },
    pawBack: { ...on("back", -60, 14), isBehind: true, glass: paw("#6c86c6") },
    pawMiddleFar: {
      ...on("middle", 22, 14),
      isBehind: true,
      glass: paw("#46569c"),
    },
    pawMiddle: {
      ...on("middle", -14, 14),
      isBehind: true,
      glass: paw("#6c86c6"),
    },
    pawFrontFar: {
      ...on("front", 54, 14),
      isBehind: true,
      glass: paw("#46569c"),
    },
    pawFront: { ...on("front", 20, 14), isBehind: true, glass: paw("#6c86c6") },
    cushionBack: { ...on("back", -24, -18), hops: 0.3, glass: pillow(37) },
    cushionFront: { ...on("front", 22, -18), hops: 0.3, glass: pillow(33) },
    cushion: { ...on("middle", 0, -18), hops: 0.2, glass: pillow(44) },
    ...Object.fromEntries(
      (
        [
          ["front", 51],
          ["front", 20],
          ["middle", 21],
          ["middle", -21],
          ["back", -21],
          ["back", -60],
        ] as const
      ).map(([part, x], i) => [
        `lamp${i}`,
        {
          ...on(part, x, SILL - 13),
          light: LAMPLIGHT,
          shine: 0.24,
          glass: [
            {
              points: arch(0, 10, 9, 22),
              colors: ["#ffe9a0"],
              light: 1.7,
              outer: NO_LEAD,
              painted: { high: "#fffbe0", deep: "#ffb83a", round: 5 },
            },
          ],
        } as const,
      ]),
    ),
    // The end of it, with the face that everyone in church knew was there.
    face: {
      ...on("front", 52, -10),
      nods: 0.1,
      glass: [
        {
          points: [
            -35, 12, -36, -14, -28, -38, -4, -49, 22, -43, 38, -24, 46, -2, 45,
            18, 34, 30, 12, 34, -16, 33, -30, 26,
          ],
          colors: [PEWTER],
          light: 1.1,
          painted: {
            ...cast,
            round: 24,
            strokes: [
              line([-20, 4, -11, 9, 0, 5], 2.6, { strength: 0.7 }),
              line([-18, 10, -10, 14, -2, 11], 2.2, { strength: 0.5 }),
              line([18, 4, 28, 9, 37, 3], 2.6, { strength: 0.7 }),
              line([-4, -44, 2, -36, 14, -42], 2.6, { strength: 0.5 }),
              line([-6, -35, 3, -28, 16, -34], 2.4, { strength: 0.45 }),
            ],
          },
        },
      ],
    },
    farEar: {
      ...on("face", 28, -37),
      late: 0.3,
      hangs: true,
      isBehind: true,
      glass: ear(1),
    },
    nearEar: {
      ...on("face", -27, -36),
      late: 0.3,
      hangs: true,
      glass: ear(-1),
    },
    chin: {
      ...on("face", 11, 30),
      glass: [
        {
          points: [-17, -8, 17, -8, 15, 6, 0, 11, -15, 6],
          colors: [SHADED],
          outer: 4,
          painted: { ...cast, round: 8 },
        },
      ],
    },
    maw: {
      ...on("face", 11, 20),
      glass: [
        {
          points: [
            -17, -3, 0, -6, 17, -3, 19, 12, 11, 25, 0, 28, -11, 25, -19, 12,
          ],
          colors: [NIGHT],
          light: 0.4,
          outer: 3,
          painted: {
            strokes: [
              spot([-9, 23, 0, 15, 9, 23, 0, 27], TONGUE, { strength: 0.9 }),
            ],
          },
        },
      ],
    },
    jowlNear: { ...on("face", 8, 9), late: 0.3, hangs: true, glass: jowl(-1) },
    jowlFar: { ...on("face", 15, 9), late: 0.3, hangs: true, glass: jowl(1) },
    tongue: {
      ...on("face", 11, 30),
      late: 0.55,
      hangs: true,
      glass: [
        {
          points: [-8, -5, 8, -5, 10, 16, 7, 30, 0, 34, -7, 30, -10, 16],
          colors: [TONGUE],
          light: 1.1,
          outer: 3.6,
          painted: {
            deep: "#5a1a68",
            high: "#ffc0e8",
            strokes: [line([0, -2, 1, 12, 0, 26], 2.2, { strength: 0.6 })],
          },
        },
      ],
    },
    nose: {
      ...on("face", 12, 6),
      glass: [
        {
          points: [-14, -5, 0, -9, 14, -5, 11, 4, 0, 11, -11, 4],
          colors: ["#4a3a9c"],
          outer: 3.6,
          painted: {
            deep: "#1c1050",
            high: "#c0b4ff",
            round: 7,
            strokes: [spot(round(5, -4, 4, 2.2), PEWTER_LIGHT)],
          },
        },
      ],
    },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: lamps(EYES, "tired"),
        windup: lamps(EYES, "wide"),
        strike: lamps(EYES, "angry"),
        rest: lamps(EYES, "dazed"),
        hurt: lamps(EYES, "shut"),
        asleep: lamps(EYES, "shut"),
      },
    },
    browNear: { ...on("face", -10, -27), glass: brow(-1) },
    browFar: { ...on("face", 22, -27), glass: brow(1) },
  },
  poses: {
    idle: { pose: { ...shut, smear: HIDDEN }, steps: 16 },
    windup: {
      // It starts: its back jumps up as that of a cat does, and its ears fly.
      pose: {
        ...open(0.6),
        ...brows(15, -0.25),
        ...paws(-0.45, 0, 0.45),
        smear: HIDDEN,
        tongue: HIDDEN,
        face: { y: -12, x: -8, turn: -0.42 },
        middle: { y: -16 },
        front: { turn: 0.28, x: -5 },
        back: { turn: -0.3, x: 5 },
        tail: { turn: 0.7 },
        nearEar: { turn: 0.78 },
        farEar: { turn: -0.78 },
        cushion: { tall: 0.35 },
        cushionBack: { tall: 0.35 },
        cushionFront: { tall: 0.35 },
      },
      steps: 5,
      next: [
        {
          // It sits back on its haunches, as high as it can, and draws in its head.
          after: 9,
          steps: 17,
          ease: easeOut,
          pose: {
            ...shut,
            ...brows(-5, 0.35),
            ...paws(0.55, 0.35, -0.95),
            smear: HIDDEN,
            tongue: HIDDEN,
            pawBack: { turn: -0.95, y: -12 },
            pawBackFar: { turn: -0.8, y: -12 },
            pawMiddle: { turn: -0.8, y: -10 },
            pawMiddleFar: { turn: -0.6, y: -10 },
            all: { wide: -0.06 },
            tail: { turn: 0.3 },
            back: { turn: 0.16 },
            front: { turn: -0.24 },
            face: { x: -22, y: -2, turn: 0.28 },
            cushion: { tall: -0.2 },
            cushionBack: { tall: -0.3 },
          },
        },
        {
          // Its head goes down, and its tail end hangs as it is hauled up.
          after: 28,
          steps: 11,
          ease: easeOut,
          pose: {
            ...shut,
            ...brows(-7, 0.45),
            ...paws(-0.9, 0.5, 0.6, 0.25),
            smear: HIDDEN,
            back: { turn: -0.42 },
            front: { turn: 0.26 },
            face: { x: -16, y: -2, turn: -0.45 },
            tail: { turn: 0.3 },
            cushionFront: { tall: 0.25 },
          },
        },
        {
          // That whips over, and the face looks out from under all of it.
          after: 43,
          steps: 15,
          ease: overshoot,
          pose: {
            ...shut,
            tail: { turn: -1.5 },
            ...brows(-4, 0.4),
            ...paws(-1.35, 0.25, -0.45, 0.45),
            smear: HIDDEN,
            back: { turn: 0.2 },
            front: { turn: -0.16 },
            face: { x: -22, y: -6, turn: -1.2, wide: 0.08, tall: -0.06 },
            cushionFront: { tall: 0.3 },
          },
        },
        {
          // It bends back like a bow, and takes a breath.
          after: 68,
          steps: 11,
          ease: easeOut,
          pose: {
            ...open(0.8),
            tail: { turn: -1.3 },
            ...brows(13, -0.2),
            ...paws(-1.1, 0.65, 0.75, 0.3),
            smear: HIDDEN,
            tongue: HIDDEN,
            all: { wide: 0.03 },
            back: { turn: -0.34 },
            front: { turn: -0.1 },
            face: { x: -14, y: -14, turn: -1.3 },
            cushion: { tall: 0.25 },
            cushionBack: { tall: 0.3 },
            cushionFront: { tall: 0.3 },
          },
        },
      ],
    },
    strike: {
      pose: {
        ...open(0.6),
        ...brows(-3, 0.3),
        ...paws(0.5, 0.6, 0.7),
        tongue: HIDDEN,
        ...splayed,
        smear: {},
        all: { wide: 0.03 },
        back: { turn: -0.26 },
        face: { x: -24, y: 6, turn: -0.95 },
      },
      steps: 6,
      next: [
        {
          after: 13,
          steps: 6,
          ease: easeIn,
          pose: {
            ...open(0.6),
            ...brows(4, 0),
            ...paws(0.3, 0.4, 0.5),
            tongue: HIDDEN,
            ...splayed,
            smear: { tall: -0.7 },
            back: { turn: -0.06 },
            face: { x: -12, y: 8 },
          },
        },
      ],
    },
    rest: {
      // All of it is flat, and its feet fly apart.
      pose: {
        ...open(0.6),
        ...brows(12, -0.3),
        ...paws(-0.9, 0.1, 0.9),
        smear: HIDDEN,
        ...splayed,
        tail: { x: 16, turn: -1.7, wide: -0.25, tall: -0.25 },
        face: { y: 19, x: -6 },
        tongue: { tall: -0.3 },
        all: { tall: -0.24, wide: 0.05 },
        cushion: { tall: -0.5 },
        cushionBack: { tall: -0.5 },
        cushionFront: { tall: -0.5 },
      },
      steps: 3,
      next: [
        {
          // Its ends bounce up once more.
          after: 5,
          steps: 8,
          ease: easeOut,
          pose: {
            ...open(0.15),
            ...brows(9, -0.3),
            ...paws(0.5, 0, -0.5),
            smear: HIDDEN,
            ...splayed,
            tail: { x: 16, turn: -1.7, wide: -0.25, tall: -0.25 },
            face: { y: 19, x: -6 },
            tongue: { turn: 0.5 },
            all: { tall: 0.01 },
            back: { turn: -0.08 },
            front: { turn: 0.07 },
          },
        },
        {
          after: 14,
          steps: 13,
          ease: overshoot,
          pose: {
            ...open(0.3),
            ...brows(6, -0.35),
            ...paws(0.3, 0.1, -0.3),
            smear: HIDDEN,
            ...splayed,
            tail: { x: 16, turn: -1.7, wide: -0.25, tall: -0.25 },
            face: { y: 19, x: -6 },
            tongue: { turn: 0.5 },
            cushion: { tall: -0.25 },
            cushionBack: { tall: -0.25 },
            cushionFront: { tall: -0.25 },
          },
        },
        {
          // It swings its feet to one side, to get up.
          after: 76,
          steps: 14,
          ease: swingOver,
          pose: {
            ...shut,
            ...brows(-3, 0.3),
            ...paws(0.95, 0.95, 0.95),
            smear: HIDDEN,
            ...splayed,
            farEar: { turn: 1.5, tall: -0.75 },
            tail: { x: 16, turn: -1.7, wide: -0.25, tall: -0.25 },
            face: { y: 19, x: -6 },
            back: { turn: -0.05 },
            front: { turn: 0.1 },
          },
        },
      ],
    },
    // Its chin is on the floor, and its feet are under it.
    asleep: {
      pose: {
        ...shut,
        ...brows(-6, -0.2),
        ...paws(1.2, 1.2, 1.2),
        smear: HIDDEN,
        face: { y: 8, turn: 0.12 },
      },
      steps: 20,
    },
  },
  stirs: stirPewter,
  winces: wincePewter,
  glow: { color: "#3a3a8a", floor: "#3c5090" },
  splinters: [PEWTER, PEWTER_LIGHT, VELVET, GOLD, PEWTER_DEEP],
}
