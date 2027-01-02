import { between, line, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import type { FoeGlass } from "./figure"
import { eyesOf, mouthOf, stirGavelkind } from "./gavelkindStirs"
import { lamps } from "./lamps"
import { NIGHT, NO_LEAD } from "./pieces"

const WOOD = "#cc6c34"
const WOOD_LIGHT = "#ffc07a"
const WOOD_DEEP = "#7a2430"
const DARK_WOOD = "#7a2c3c"
const GOLD = "#f0b83a"
const GOLD_LIGHT = "#f4e4c0"
const WINE = "#a03468"
const TONGUE = "#c8589c"
const BOARD = "#6a4a70"

const wood = { deep: WOOD_DEEP, high: WOOD_LIGHT }
const gold = { high: "#fff4b0", deep: "#8a3a2a" }

const EYES = {
  at: [
    [-25, -8],
    [25, -8],
  ],
  size: 18,
  color: "#ffc23a",
  high: "#fff8c0",
} as const

/** Lids of wood come down over its eyes. */
const lids: Glass = EYES.at.flatMap(([x, y]) => [
  {
    points: round(x, y, 25, 24),
    colors: [NIGHT],
    light: 0.5,
    outer: 0,
    painted: {},
  },
  {
    points: round(x, y + 1, 21, 19),
    colors: [WOOD],
    outer: 3,
    light: 0.9,
    painted: {
      ...wood,
      round: 12,
      strokes: [
        line([x - 18, y + 7, x, y + 15, x + 18, y + 7], 5),
        line([x - 13, y - 5, x, y - 9, x + 13, y - 5], 2.4, { strength: 0.5 }),
      ],
    },
  },
])

/** What it strikes with, at both ends: a drum of gold with two rims. */
const cap = (way: number): Glass => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: at([
        -8, -47, 2, -56, 34, -56, 44, -47, 48, -20, 48, 20, 44, 47, 34, 56, 2,
        56, -8, 47,
      ]),
      colors: [GOLD],
      isSharp: true,
      light: 1.1,
      outer: 6.5,
      painted: {
        ...gold,
        round: 20,
        grain: Math.PI / 2,
        strokes: [
          line(at([6, -52, 10, 0, 6, 52]), 4.2, { paint: "#8a3a2a" }),
          line(at([33, -52, 38, 0, 33, 52]), 4.2, { paint: "#8a3a2a" }),
          line(at([12, -44, 16, 0, 12, 40]), 2.6, {
            paint: "light",
            strength: 0.7,
          }),
          wash(at([-4, -44, 0, 0, -4, 44]), 12, 0.55, WOOD_DEEP),
          // Leaves are carved into it, as into a judge's chair.
          ...[-30, 0, 30].map((y) =>
            spot(at([17, y, 22, y - 11, 29, y, 22, y + 11]), "#a8502c", {
              strength: 0.75,
            }),
          ),
        ],
      },
    },
  ]
}

/** A heavy carved brow. */
const brow = (way: number): Glass => [
  {
    points: [
      -33, 9, -29, -5, -14, -15, 8, -16, 24, -8, 31, 5, 22, 3, 8, -2, -10, 0,
      -22, 8,
    ].map((value, i) => (i % 2 ? value : value * way)),
    colors: [DARK_WOOD],
    light: 0.9,
    outer: 4,
    painted: {
      deep: "#4a1838",
      high: "#d8684a",
      relief: 0.7,
      round: 7,
      grain: 0,
      strokes: [
        line([-24 * way, -1, -6 * way, -9, 20 * way, -5], 2.2, {
          strength: 0.6,
        }),
      ],
    },
  },
]

const dark = (points: readonly number[], more: Partial<Shape> = {}): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.4,
  outer: 3.4,
  painted: { deep: NIGHT, high: "#5a2058", relief: 0.3 },
  ...more,
})
const tongue = (x: number, y: number, a: number, b: number): Shape => ({
  points: round(x, y, a, b),
  colors: [TONGUE],
  outer: 0,
  light: 1,
  painted: { deep: "#5a1c5a", high: "#ffa8d0", round: 6 },
})
const teeth = (x: number, y: number, wide: number, high: number): Shape => ({
  points: [
    x - wide,
    y,
    x + wide,
    y,
    x + wide - 4,
    y + high,
    x - wide + 4,
    y + high,
  ],
  colors: [GOLD_LIGHT],
  outer: 0,
  isSharp: true,
  light: 1.2,
  painted: {
    deep: "#c08a5a",
    high: "#fffbe0",
    round: 4,
    strokes: [-0.5, 0, 0.5].map((part) =>
      line([x + wide * part, y, x + wide * part, y + high], 2, { width: [2] }),
    ),
  },
})

const mouths: Readonly<Record<string, Glass>> = {
  /** It is displeased, always. */
  line: [dark([-21, 5, -9, -3, 7, -5, 22, 0, 24, 5, 8, 4, -8, 6, -18, 9])],
  oh: [dark(round(0, 2, 10, 11))],
  grit: [
    dark([-26, 5, -22, -8, 0, -11, 22, -8, 26, 5, 20, 11, 0, 8, -20, 11]),
    teeth(0, -6, 20, 12),
  ],
  gasp: [dark(round(0, 1, 17, 19)), tongue(0, 13, 10, 6)],
  roar: [
    dark([-30, -12, 0, -19, 30, -12, 27, 12, 14, 25, -14, 25, -27, 12]),
    teeth(0, -13, 23, 9),
    tongue(0, 17, 14, 8),
  ],
  pant: [
    dark([-18, 0, -6, -6, 8, -4, 18, -8, 17, 6, 4, 10, -12, 9]),
    tongue(6, 9, 8, 9),
  ],
}

/** The way that one of its ends has come round its middle, as a comma of its own glass. */
const sweep = (
  from: number,
  long: number,
  inner: number,
  outer: number,
  color: string,
): Shape => {
  const count = 9
  const edge = (isOuter: boolean) =>
    Array.from({ length: count }, (_, i) => {
      const part = i / (count - 1)
      const middle = (inner + outer) / 2
      const thick = ((outer - inner) / 2) * (1 - part) ** 0.8
      const far = middle + (isOuter ? thick : -thick)
      const turn = from - long * part
      return [Math.sin(turn) * far, -Math.cos(turn) * far]
    })
  return {
    points: [...edge(true), ...edge(false).toReversed()].flat(),
    colors: [color],
    light: 1.05,
    outer: NO_LEAD,
    painted: { high: "#ffe08a", deep: WOOD_DEEP, round: 14, relief: 0.6 },
  }
}

const whirl: Glass = [
  sweep(-0.2, 1.7, 112, 184, "#f09a4a"),
  sweep(Math.PI / 2 - 0.3, 1.5, 62, 114, GOLD),
  sweep(-Math.PI / 2 - 0.3, 1.5, 62, 114, GOLD),
]

/** What stays behind of a cap in the air as it comes down: it is drawn out to a tip. */
const drawnOut = (way: number): Shape => ({
  points: [
    25, 0, 25, -26, 21, -52, 11, -78, -4, -100, -2, -72, -8, -46, -18, -24, -25,
    0,
  ].map((value, i) => (i % 2 ? value : (value + 90) * way)),
  colors: [GOLD],
  light: 0.95,
  outer: NO_LEAD,
  painted: {
    ...gold,
    round: 18,
    strokes: [-10, 4, 16].map((x, i) =>
      line([(90 + x) * way, 0, (93 + x * 0.5) * way, -40 - i * 12], 4.2, {
        paint: "#8a3a2a",
        strength: 0.6,
      }),
    ),
  },
})

/** What broke as it came down stands up around its head, and holds that. */
const plank = (x: number, lean: number, wide: number, high: number): Shape => ({
  points: [
    x - wide,
    4,
    x - wide * 0.8 + lean * 0.6,
    -high * 0.6,
    x + lean - wide * 0.4,
    -high,
    x + lean,
    -high * 0.72,
    x + lean + wide * 0.5,
    -high * 0.9,
    x + wide * 0.9 + lean * 0.4,
    -high * 0.4,
    x + wide,
    4,
  ],
  colors: [BOARD],
  isSharp: true,
  outer: 4,
  painted: { deep: "#2c1c50", high: "#e0a890", round: 6, grain: Math.PI / 2 },
})

/** Its own light swells in what is about to hit. */
const glare = {
  light: "#ffc23a",
  shine: 0.75,
  glass: [
    {
      points: round(20, 0, 27, 52),
      colors: ["#ffd75a"],
      outer: NO_LEAD,
      light: 1.5,
      painted: {},
    },
  ],
} as const
const mirrored = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    points: shape.points.map((value, i) => (i % 2 ? value : -value)),
  }))

/** The great hammer of a judge. Nobody has held it for a long time. */
export const gavelkind: FoeGlass = {
  scale: 1,
  gives: 0.6,
  tells: true,
  parts: {
    trail: {
      isLost: true,
      light: "#ff9a3a",
      shine: 0.3,
      at: [0, -96],
      glass: [drawnOut(-1), drawnOut(1)],
    },
    hammer: { at: [0, -56] },
    whirl: {
      on: "hammer",
      isLost: true,
      light: "#ff9a3a",
      shine: 0.3,
      glass: whirl,
    },
    handle: {
      on: "hammer",
      at: [0, -50],
      glass: [
        {
          points: [
            -22, 10, -19, -10, -13, -22, -15, -46, -18, -72, 0, -80, 18, -72,
            15, -46, 13, -22, 19, -10, 22, 10,
          ],
          colors: [WOOD],
          light: 1.04,
          outer: 6,
          painted: {
            ...wood,
            round: 15,
            grain: Math.PI / 2,
            strokes: [
              line([-13, -24, 0, -20, 13, -24], 3.8, { width: [3.8] }),
              wash([-18, -6, 0, 0, 18, -6], 12, 0.6),
              line([6, -62, 7, -34], 3, { paint: "light", strength: 0.6 }),
            ],
          },
        },
      ],
    },
    strap: {
      on: "handle",
      at: [0, -24],
      late: 0.55,
      bends: [Math.PI / 2 + 0.5, Math.PI / 2 + 0.15, Math.PI / 2],
      glass: [
        {
          points: [0, -4, 30, -4, 30, 4, 0, 4],
          colors: [WINE],
          outer: 3,
          painted: { deep: "#4a1450", high: "#ff90b0", round: 4 },
        },
        {
          points: [
            28, -5, 36, -7, 54, -10, 52, -3, 55, 0, 52, 4, 54, 10, 36, 7, 28, 5,
          ],
          colors: [GOLD],
          outer: 3,
          painted: {
            ...gold,
            round: 5,
            strokes: [line([35, -6, 36, 0, 35, 6], 2.6, { width: [2.6] })],
          },
        },
      ],
    },
    grip: {
      on: "handle",
      at: [0, -70],
      glass: [
        {
          points: [
            -17, 6, -18, -8, -14, -20, -24, -32, -28, -46, -22, -60, 0, -65, 22,
            -60, 28, -46, 24, -32, 14, -20, 18, -8, 17, 6,
          ],
          colors: [WOOD],
          light: 1.06,
          outer: 6,
          painted: {
            ...wood,
            round: 16,
            grain: Math.PI / 2,
            strokes: [
              line([-15, -20, 0, -16, 15, -20], 3.8, { width: [3.8] }),
              line([-16, -8, 0, -4, 16, -8], 3, { width: [3], strength: 0.7 }),
              wash([-20, -36, 0, -30, 20, -36], 9, 0.4, "light"),
            ],
          },
        },
      ],
    },
    glareBack: {
      ...glare,
      on: "hammer",
      at: [-66, 0],
      glass: mirrored(glare.glass),
    },
    glareFront: { ...glare, on: "hammer", at: [66, 0] },
    head: {
      on: "hammer",
      glass: [
        {
          // A barrel on its side, which is thicker in its middle.
          points: [
            -74, -42, -40, -48, 0, -50, 40, -48, 74, -42, 74, 42, 40, 48, 0, 50,
            -40, 48, -74, 42,
          ],
          colors: [WOOD],
          isSharp: true,
          light: 1.04,
          outer: 6.5,
          painted: {
            ...wood,
            round: 34,
            grain: 0,
            hatch: 0.1,
            strokes: [
              ...between(
                [-70, -34, 0, -40, 70, -34],
                [-70, 34, 0, 40, 70, 34],
                5,
                (points, i) =>
                  line(points, i % 2 ? 2.2 : 3.2, {
                    paint: WOOD_DEEP,
                    strength: 0.4,
                  }),
              ),
              wash([-60, -40, -56, 0, -60, 40], 12, 0.5),
              wash([60, -40, 56, 0, 60, 40], 12, 0.5),
            ],
          },
        },
        {
          points: [-37, -42, -33, -58, -24, -62, 24, -62, 33, -58, 37, -42],
          colors: [GOLD],
          isSharp: true,
          outer: 4.5,
          light: 1.1,
          painted: { ...gold, round: 5 },
        },
      ],
    },
    capBack: { on: "hammer", at: [-66, 0], glass: cap(-1) },
    capFront: { on: "hammer", at: [66, 0], glass: cap(1) },
    face: { on: "hammer", at: [9, 0], nods: 0.08 },
    eyes: {
      on: "face",
      gazes: 5,
      wears: eyesOf,
      falls: "wide",
      looks: {
        idle: lamps(EYES, "sly"),
        angry: lamps(EYES, "angry"),
        wide: lamps(EYES, "wide"),
        tired: lamps(EYES, "tired"),
        shut: lamps(EYES, "shut"),
        closed: lids,
        rest: lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "face",
      at: [0, 26],
      wears: mouthOf,
      falls: "gasp",
      looks: { ...mouths, idle: mouths.line },
    },
    browBack: { on: "face", at: [-27, -30], glass: brow(-1) },
    browFront: { on: "face", at: [27, -30], glass: brow(1) },
    boards: {
      isLost: true,
      glass: [
        plank(-96, -12, 15, 30),
        plank(-62, -4, 17, 20),
        plank(64, 5, 17, 22),
        plank(98, 10, 14, 32),
      ],
    },
  },
  // All that it does is in `gavelkindStirs.ts`, step by step.
  poses: {
    idle: { pose: {} },
    windup: { pose: {} },
    strike: { pose: {} },
    rest: { pose: {} },
  },
  stirs: stirGavelkind,
  glow: { color: "#c0703a", floor: "#ffa85a" },
  splinters: [WOOD, GOLD, GOLD_LIGHT, WOOD_LIGHT, WOOD_DEEP],
}
