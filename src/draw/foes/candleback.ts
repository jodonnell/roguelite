import type { Foe } from "@/src/sim/foes/foe"
import {
  CRASH,
  DROPS_AT,
  REARS_AT,
  STANDS_EVERY,
  standsFor,
  WINDUP_STEPS,
} from "@/src/sim/foes/candleback"
import { clamp } from "@/src/sim/between"
import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, easeOut, overshoot, swingOver, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NO_LEAD } from "./pieces"

const SHELL = "#94204e"
const SHELL_LIGHT = "#f0603c"
const SHELL_DEEP = "#5c0c44"
const PLUM = "#4c2a86"
const WAX = "#f4dcae"
const WAX_DEEP = "#9a5a7a"
const FLAME = "#ffa92e"
const GOLD = "#eaa632"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 6 }

type Place = readonly [x: number, y: number]

/*
 * All of it is drawn where it is when the beetle stands, with the middle of its feet at
 * 0, 0. `hung` moves a glass to where it hangs from.
 */
const HIPS: Place = [-50, -44]
const HINGE: Place = [50, -100]
const NECK: Place = [52, -59]
const onBody = ([x, y]: Place): [number, number] => [x - HIPS[0], y - HIPS[1]]

const hung = ([x, y]: Place, glass: Glass): Glass => {
  const moved = (points: readonly number[]) =>
    points.map((value, i) => value - (i % 2 ? y : x))
  return glass.map(({ points, cut, painted, ...shape }) => ({
    ...shape,
    points: moved(points),
    ...(cut && { cut: (a: number, b: number) => cut(a + x, b + y) }),
    ...(painted && {
      painted: {
        ...painted,
        strokes: painted.strokes?.map((stroke) => ({
          ...stroke,
          points: moved(stroke.points),
        })),
      },
    }),
  }))
}

/** The same, turned round its 0, 0. */
const turnedBy = (glass: Glass, turn: number): Glass => {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  const all = (points: readonly number[]) =>
    points.map((value, i) =>
      i % 2
        ? points[i - 1] * sin + value * cos
        : value * cos - points[i + 1] * sin,
    )
  return glass.map(({ painted, ...shape }) => ({
    ...shape,
    points: all(shape.points),
    painted: {
      ...painted,
      strokes: painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: all(stroke.points),
      })),
    },
  }))
}

/** Its legs have a knee. So long are the parts above and below that. */
const THIGH = 27
const SHIN = 36
/** So thick is a foot, and so high its ankle. */
const SOLE = 6
const thigh = (color: string): Glass => [
  {
    points: [-9, -7, 9, -7, 11, 12, 7, THIGH + 5, -7, THIGH + 5, -11, 12],
    colors: [color],
    outer: 5,
    painted: {
      high: "#d08aff",
      strokes: [line([-7, 8, 0, 12, 8, 7], 2.6, { strength: 0.7 })],
    },
  },
]
const shin = (color: string): Glass => [
  {
    points: [
      -8,
      -6,
      8,
      -6,
      7,
      14,
      7,
      25,
      13,
      SHIN - 4,
      9,
      SHIN,
      -8,
      SHIN,
      -11,
      SHIN - 4,
      -6,
      24,
    ],
    colors: [color],
    outer: 5,
    painted: {
      high: "#d08aff",
      strokes: [
        line([-6, 20, 1, 24, 8, 21], 2.6, { strength: 0.8 }),
        line([-6, 4, 0, 7, 7, 3], 2.2, { strength: 0.6 }),
      ],
    },
  },
]

/**
 * From back to front: the three that are near, and then the three behind them. Nobody
 * sees the fifth between the others, so it isn't drawn.
 */
const LEGS = [
  { at: [-78, -44], foot: -12, knee: -1, beat: 0 },
  { at: [-22, -42], foot: -4, knee: -1, beat: 0.5 },
  { at: [46, -44], foot: 12, knee: 1, beat: 0.04 },
  { at: [-58, -44], foot: -10, knee: -1, beat: 0.54 },
  { at: [2, -42], foot: 0, knee: 1, beat: 0.08 },
  { at: [62, -44], foot: 12, knee: 1, beat: 0.58 },
] as const satisfies readonly {
  at: Place
  foot: number
  knee: number
  beat: number
}[]
const isDrawn = (i: number) => i !== 4
/** Only the hindmost stay where they are when it rears up. */
const isHind = (i: number) => i % 3 === 0
const isFar = (i: number) => i > 2

/** How a leg is bent for its foot to be there, seen from its hip. */
const bendTo = (x: number, y: number, knee: number) => {
  const far = clamp(Math.hypot(x, y), 12, THIGH + SHIN - 0.5)
  const way = Math.atan2(y, x)
  const at = (THIGH ** 2 + far ** 2 - SHIN ** 2) / (2 * THIGH * far)
  const upper = way - knee * Math.acos(clamp(at, -1, 1))
  const inner = (THIGH ** 2 + SHIN ** 2 - far ** 2) / (2 * THIGH * SHIN)
  const fold = Math.PI - Math.acos(clamp(inner, -1, 1))
  return { upper: upper - Math.PI / 2, lower: knee * fold }
}
/** Where a foot stands, seen from its hip, while it only stands. */
const usualOf = (i: number) => {
  const { at, foot, knee } = LEGS[i]
  return { x: foot, y: -at[1] - SOLE, knee }
}
/** How a leg is held. One that is far is stiff, as it is hardly seen: it is turned whole. */
const holdLeg = (i: number, x: number, y: number) => {
  const usual = usualOf(i)
  if (!isFar(i)) {
    const { upper, lower } = bendTo(x, y, usual.knee)
    return [
      [`leg${i}`, { turn: upper }],
      [`foot${i}`, { turn: lower }],
    ] as const
  }
  const long = clamp(Math.hypot(x, y), 12, THIGH + SHIN)
  const turn = Math.atan2(y, x) - Math.atan2(usual.y, usual.x)
  const tall = long / Math.hypot(usual.x, usual.y) - 1
  return [[`leg${i}`, { turn, tall }]] as const
}
const stiff = (i: number, color: string): Glass => {
  const { x, y, knee } = usualOf(i)
  const { upper, lower } = bendTo(x, y, knee)
  const foot = [-THIGH * Math.sin(upper), THIGH * Math.cos(upper)] as const
  return [
    ...turnedBy(thigh(color), upper),
    ...hung([-foot[0], -foot[1]], turnedBy(shin(color), upper + lower)),
  ]
}

/** So much is added to how each part is held. */
type Habit = Readonly<
  Record<string, Partial<Record<"x" | "y" | "turn" | "wide" | "tall", number>>>
>
const both = (one: Habit[string], other: Habit[string]): Habit[string] => {
  const sum = { ...one }
  let name: keyof Habit[string]
  for (name in other) sum[name] = (sum[name] ?? 0) + (other[name] ?? 0)
  return sum
}
type LegPart = Readonly<{
  at: Place
  on?: string
  isBehind?: boolean
  glass: Glass
}>
const legs = Object.fromEntries(
  // Those behind are painted first.
  [3, 5, 0, 1, 2].flatMap((i): (readonly [string, LegPart])[] => {
    const color = isFar(i) ? "#3c1c66" : "#5c2a86"
    const { at } = LEGS[i]
    const place = isHind(i)
      ? { at }
      : { on: "belly", at: onBody(at), isBehind: isFar(i) }
    if (isFar(i)) return [[`leg${i}`, { ...place, glass: stiff(i, color) }]]
    return [
      [`leg${i}`, { ...place, glass: thigh(color) }],
      [`foot${i}`, { on: `leg${i}`, at: [0, THIGH], glass: shin(color) }],
    ] as const
  }),
)
const legsOf = (isThis: (i: number) => boolean) =>
  Object.fromEntries(
    Object.entries(legs).filter(([name]) => isThis(Number(name.at(-1)))),
  )

/** Each foot so far from where it stands, and so high. */
const stepTo = (of: (i: number) => Readonly<{ x: number; up: number }>) =>
  Object.fromEntries(
    LEGS.flatMap(({ at, foot }, i) => {
      if (!isDrawn(i)) return []
      const { x, up } = of(i)
      return holdLeg(i, foot + x, -at[1] - up - SOLE)
    }),
  )
/** As it stands still, which is most of the time: that is worked out only once. */
const STANDING: Habit = stepTo(() => ({ x: 0, up: 0 }))
/** Added to how a leg stands: its thigh, and its shin. */
const legPose = (i: number, turn: number, shinTurn = 0) =>
  isFar(i)
    ? { [`leg${i}`]: { turn: turn + shinTurn * 0.55 } }
    : { [`leg${i}`]: { turn }, [`foot${i}`]: { turn: shinTurn } }
/**
 * Its feet are on the floor, however its body is held over them, or so far from where
 * they stand: those at the back, in the middle and at the front.
 */
export const planted = (
  { x = 0, y = 0, turn = 0 }: { x?: number; y?: number; turn?: number },
  off: readonly [number, number, number] = [0, 0, 0],
) =>
  Object.fromEntries(
    LEGS.flatMap(({ at, foot }, i) => {
      if (!isDrawn(i)) return []
      const isHeld = !isHind(i)
      const held = isHeld ? turn : 0
      const [right, down] = onBody(at)
      const [cos, sin] = [Math.cos(held), Math.sin(held)]
      const hipX = isHeld ? HIPS[0] + x + right * cos - down * sin : at[0]
      const hipY = isHeld ? HIPS[1] + y + right * sin + down * cos : at[1]
      const aim = [at[0] + foot + off[i % 3] - hipX, -hipY - SOLE] as const
      const usual = holdLeg(i, foot, -at[1] - SOLE)
      return holdLeg(i, ...aim).map(([name, to], part) => {
        const was: { turn: number; tall?: number } = usual[part][1]
        const turned = part === 0 ? held : 0
        return [
          name,
          {
            turn: to.turn - turned - was.turn,
            ...("tall" in to && { tall: to.tall }),
          },
        ]
      })
    }),
  )

/** Off the floor: how its thigh and its shin hang from its body, by themselves. */
const lifted = (i: number, thigh: number, shin: number) => {
  const { at, foot, knee } = LEGS[i]
  const usual = bendTo(foot, -at[1] - SOLE, knee)
  return legPose(i, thigh - usual.upper, shin - usual.lower)
}

const flame: Glass = [
  {
    points: [-11, 0, -13, -15, -2, -52, 12, -17, 11, -1, 0, 6],
    colors: ["#ff9a1e"],
    light: 1.7,
    outer: NO_LEAD,
    painted: {
      deep: "#ff5a0a",
      high: "#ffd84a",
      relief: 0.6,
      strokes: [
        wash([0, 0, 0, -10, -1, -22], 9, 0.95, "#fff3b0"),
        wash([0, 2, 0, -1], 8, 0.4, "#7a6aff"),
      ],
    },
  },
]

/** Where the candles stand, and how tall they are. Every other is on the far wing case. */
export const CANDLES = [
  [-82, -92, 24],
  [-52, -118, 25],
  [-14, -128, 28],
  [20, -120, 23],
  [44, -100, 18],
] as const
const caseOf = (i: number) => (i % 2 ? "farShell" : "shell")
const onCase = (x: number, y: number): [number, number] => [
  x - HINGE[0],
  y - HINGE[1],
]

const candlesOn = (side: 0 | 1): Glass =>
  hung(
    HINGE,
    CANDLES.filter((_, i) => i % 2 === side).map(([x, y, height]) => ({
      points: [
        x - 10,
        y + 26,
        x - 10,
        y - height,
        x + 10,
        y - height,
        x + 10,
        y + 26,
      ],
      colors: [WAX],
      isSharp: true,
      outer: 5.5,
      painted: {
        deep: WAX_DEEP,
        high: "#fffbe4",
        strokes: [
          wash(
            [x - 8, y - height + 2, x + 8, y - height + 2],
            9,
            0.5,
            "#ffb84a",
          ),
          line([x - 3, y - height + 4, x - 4, y + 10], 3, {
            paint: "light",
            strength: 0.5,
          }),
        ],
      },
    })),
  )

const flames = Object.fromEntries(
  CANDLES.map(([x, y, height], i) => [
    `flame${i}`,
    {
      on: caseOf(i),
      at: onCase(x, y - height),
      isBehind: true,
      late: 0.5,
      // However its wing cases stand, fire burns upwards.
      hangs: true,
      light: FLAME,
      glass: flame,
    } as const,
  ]),
)
type FlameOf = (i: number) => { tall?: number; wide?: number; turn?: number }
/** Every flame does the same, each a little in its own way. */
export const allFlames = (of: FlameOf) =>
  Object.fromEntries(CANDLES.map((_, i) => [`flame${i}`, of(i)]))

/** Its eyes are two more lights. */
const EYES = {
  at: [
    [30, -12],
    [59, -13],
  ],
  size: [12, 10.5],
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const

/** A round window in its shell, with the light of a candle behind it. */
const roseWindow = (x: number, y: number, r: number): Shape[] => [
  {
    points: round(x, y, r, r * 1.08),
    colors: [GOLD],
    outer: 5,
    painted: {
      high: "#fff0a0",
      strokes: along(ring(x, y, r * 0.86, r * 0.93), 12, (px, py) =>
        spot(round(px, py, r * 0.075), "ink"),
      ),
    },
  },
  {
    points: round(x, y, r * 0.68, r * 0.74),
    colors: ["#ff9a2e"],
    light: 1.5,
    outer: 3.4,
    painted: {
      deep: "#d04a1a",
      high: "#fff2a0",
      relief: 0.4,
      strokes: [
        wash([x, y, x + 1, y], r * 0.9, 0.45, "light"),
        // Six petals of stone.
        ...Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3 + 0.5).map(
          (turn) =>
            line(
              [
                x,
                y,
                x + Math.cos(turn) * r * 0.72,
                y + Math.sin(turn) * r * 0.76,
              ],
              r * 0.13,
              { width: [r * 0.13], strength: 0.95 },
            ),
        ),
        spot(round(x, y, r * 0.2), "ink"),
      ],
    },
  },
]

/** A drop of wax, that has a light side. */
const drip = (x: number, from: number, to: number): Stroke[] => [
  wash([x - 4, from, x - 4, to], 5, 0.3),
  line([x + 3, from + 4, x + 3.5, to - 3], 3, {
    paint: "light",
    strength: 0.6,
  }),
]

/** One wing case, which is closed over a light. */
const wingCase = (isNear: boolean): Shape => ({
  points: [
    -122, -30, -114, -74, -86, -114, -36, -137, 18, -130, 52, -108, 66, -80, 52,
    -50, 0, -34, -70, -28,
  ],
  colors: [isNear ? SHELL : SHELL_DEEP],
  light: 1.08,
  ...(isNear && { cut: alongLines([24, -140, 36, -96, 20, -58, 34, -28]) }),
  inner: 4,
  ...LEAD,
  painted: {
    deep: SHELL_DEEP,
    high: SHELL_LIGHT,
    round: 54,
    hatch: 0.14,
    strokes: [
      // The candles shine down into it.
      wash([-74, -84, -34, -102, 16, -98, 42, -80], 34, 0.22, "#ff8a3a"),
      ...between(
        [-104, -84, -108, -56, -100, -34],
        [36, -108, 40, -74, 30, -46],
        8,
        (points) => line(points, 2.4, { paint: "#4a0a4c", strength: 0.55 }),
      ),
      line([-114, -42, -60, -40, 0, -46, 54, -62], 3, {
        width: [3],
        paint: "#ffcf6a",
        strength: 0.75,
      }),
    ],
  },
})

/** Wax has run down it for years. */
const wax: Shape = {
  points: [
    -100, -86, -84, -116, -34, -146, 20, -139, 54, -112, 52, -92, 40, -100, 26,
    -106, 20, -88, 10, -86, 4, -106, -10, -114, -22, -106, -28, -96, -38, -98,
    -44, -112, -56, -104, -62, -80, -74, -76, -80, -92, -90, -92,
  ],
  colors: [WAX],
  light: 1.1,
  outer: 5,
  painted: {
    deep: WAX_DEEP,
    high: "#fffbe4",
    round: 18,
    strokes: [
      ...drip(-69, -108, -80),
      ...drip(-33, -118, -100),
      ...drip(15, -114, -90),
      wash([-74, -112, -34, -136, 16, -129], 8, 0.35, "light"),
      ...CANDLES.map(([x, y]) =>
        line([x - 13, y - 9, x, y - 5, x + 13, y - 9], 2.4, {
          paint: "#a0647c",
          strength: 0.7,
        }),
      ),
    ],
  },
}

/** Under its wing cases it is as soft and as bright as a lit window. */
const belly: Glass = [
  {
    points: [
      -112, -32, -100, -78, -56, -106, 10, -110, 58, -94, 70, -60, 60, -28, 0,
      -20, -80, -20,
    ],
    colors: ["#e0692a"],
    light: 1.3,
    ...LEAD,
    painted: {
      deep: "#a01c50",
      high: "#ffe07a",
      round: 34,
      strokes: [
        wash([-70, -70, -20, -84, 30, -74], 30, 0.5, "#ffd860"),
        ...between(
          [-88, -88, -96, -58, -84, -24],
          [34, -104, 44, -62, 32, -24],
          7,
          (points) => line(points, 4, { paint: "#8a1a4c", strength: 0.8 }),
        ),
      ],
    },
  },
  {
    // Its hem, with a border of small arches, like those of a chapel.
    points: [
      -118, -42, -60, -38, 10, -40, 66, -48, 68, -26, 10, -15, -70, -14, -114,
      -24,
    ],
    colors: [SHELL],
    outer: 5,
    painted: {
      deep: SHELL_DEEP,
      high: SHELL_LIGHT,
      round: 12,
      strokes: along([-108, -28, -50, -23, 10, -24, 60, -32], 13, (x, y) =>
        line(
          [x - 5, y + 6, x - 4, y - 1, x, y - 5, x + 4, y - 1, x + 5, y + 6],
          2.2,
          {
            width: [2.2],
            paint: "#ffcf6a",
          },
        ),
      ),
    },
  },
]

/** A wing of thin glass that is lit from within. It lies folded under its case. */
const wing: Glass = [
  {
    points: [
      48, -98, -10, -122, -80, -122, -138, -98, -150, -70, -120, -56, -60, -62,
      0, -76,
    ],
    colors: ["#ffb43a"],
    light: 1.55,
    outer: 3,
    painted: {
      deep: "#f0542a",
      high: "#fff0a0",
      round: 26,
      relief: 0.5,
      strokes: [
        line([44, -96, -40, -100, -142, -82], 4, { paint: "#a02c3c" }),
        ...[-0.9, -0.5, 0.45, 0.85].map((lean, i) =>
          line(
            [
              20 - i * 6,
              -97,
              -40,
              -99 + lean * 10,
              -96,
              -94 + lean * 30,
              -124 + Math.abs(lean) * 16,
              -86 + lean * 34,
            ],
            3,
            { paint: "#b8402c", strength: 0.9 },
          ),
        ),
        ...[-20, -62, -104].map((x) =>
          line([x, -120, x - 8, -96, x, -64], 2.4, {
            paint: "#b8402c",
            strength: 0.7,
          }),
        ),
      ],
    },
  },
]

/** The plate over its neck, where its wing cases are hinged. */
const collar: Glass = [
  {
    points: [
      26, -114, 50, -122, 78, -104, 92, -72, 86, -38, 62, -22, 46, -36, 50, -70,
      42, -96,
    ],
    colors: [PLUM],
    ...LEAD,
    painted: {
      deep: "#140a38",
      high: "#c08aff",
      round: 18,
      strokes: [
        line([36, -108, 56, -88, 60, -56, 54, -32], 4, {
          width: [4],
          paint: "#ffcf6a",
        }),
        ...along([46, -110, 70, -88, 76, -58, 68, -34], 5, (x, y) =>
          spot(round(x, y, 3.4), "#ffcf6a"),
        ),
      ],
    },
  },
]

const skull: Shape = {
  points: [
    -14, -20, 4, -38, 34, -42, 62, -28, 74, 0, 62, 17, 30, 20, 0, 20, -16, 2,
  ],
  colors: [PLUM],
  ...LEAD,
  painted: {
    deep: "#140a38",
    high: "#c08aff",
    round: 20,
    strokes: [
      line([-8, 8, 14, 14, 42, 13, 66, 2], 2.6, { strength: 0.8 }),
      ...between(
        [0, -28, -8, -8, -4, 10],
        [13, -36, 4, -8, 9, 12],
        3,
        (points) => line(points, 2.4, { strength: 0.6 }),
      ),
      wash([20, 10, 48, 11, 62, 4], 6, 0.35, "light"),
    ],
  },
}

/** Its jaw is of wax too. Over that it is dark, once it opens. */
const jaw: Glass = [
  {
    points: [-4, -10, 30, -12, 56, -10, 48, 10, 20, 16, 0, 8],
    colors: [NIGHT],
    light: 0.5,
    outer: 3,
    painted: {},
  },
  {
    points: [
      -10, -4, 0, 4, 24, 12, 48, 2, 54, -10, 62, 2, 54, 18, 28, 26, 2, 18,
    ],
    colors: [WAX],
    outer: 5,
    painted: {
      deep: WAX_DEEP,
      high: "#fffbe4",
      strokes: [line([0, 10, 20, 18, 42, 14, 56, 4], 3)],
    },
  },
]

/** A horn like the snuffer that it fears. It hangs from its foot, and points up. */
const horn: Glass = [
  {
    points: [-17, 8, -14, -18, 2, -42, 29, -68, 28, -40, 32, -19, 22, 6, 4, 14],
    colors: [GOLD],
    light: 1.12,
    outer: 5,
    painted: {
      deep: "#7a2a3c",
      high: "#fff0a0",
      strokes: between(
        [-14, -6, 2, 0, 26, -4],
        [12, -56, 20, -52, 30, -56],
        7,
        (points) => line(points, 2.6, { strength: 0.75 }),
      ),
    },
  },
]

/** The light that gathers in its horn, and runs ahead of it. */
const gleam: Glass = [
  {
    points: [-16, 6, -20, -12, -8, -34, 0, -62, 10, -36, 22, -14, 16, 6, 0, 12],
    colors: ["#ffb02a"],
    light: 1.8,
    outer: NO_LEAD,
    painted: {
      deep: "#ff6a12",
      high: "#fff0a0",
      relief: 0.5,
      strokes: [wash([0, 4, 0, -14, 0, -30], 13, 0.95, "#fffbe0")],
    },
  },
]

const feeler: Glass = [
  {
    points: [0, -3, 20, -3, 38, -2.4, 38, 2.4, 20, 3, 0, 4],
    colors: ["#5c2a86"],
    outer: 3.4,
    painted: {},
  },
  {
    points: round(41, 0, 7.5, 6.5),
    colors: ["#ffb43a"],
    light: 1.6,
    outer: 2.6,
    painted: { deep: "#ff7a1e", high: "#fff3b0" },
  },
]

/** What is left behind of it for a moment as it lets go: its own colors, and no more. */
const streak = (
  from: number,
  to: number,
  high: number,
  color: string,
  light: number,
): Shape => ({
  points: [
    30,
    from - high,
    -60,
    (from + to) / 2 - high * 0.9,
    -190,
    to - 2,
    -60,
    (from + to) / 2 + high * 0.9,
    30,
    from + high,
  ],
  colors: [color],
  light,
  outer: NO_LEAD,
  painted: { high: color, relief: 0.3 },
})
const smear: Glass = [
  streak(-116, -150, 17, WAX, 1.2),
  streak(-84, -112, 24, SHELL_LIGHT, 1.1),
  streak(-52, -72, 22, SHELL, 1.2),
  streak(-26, -34, 14, PLUM, 1.2),
]
const SMEARS_STEPS = 4

/** When it last turned round. Its glass is the same for all, so this isn't in it. */
const turned = new WeakMap<Foe, { facing: number; at: number }>()
const TURNS_STEPS = 13
/** How much of a turn is left to do, from 1 to 0. */
const turnLeft = (foe: Foe, time: number): number => {
  const last = turned.get(foe)
  if (!last) {
    turned.set(foe, { facing: foe.facing, at: -TURNS_STEPS })
    return 0
  }
  if (last.facing !== foe.facing) {
    last.facing = foe.facing
    last.at = time
  }
  return clamp(1 - (time - last.at) / TURNS_STEPS, 0, 1)
}

/** From 0 up to 1 and down again, while `at` goes from one to the other. */
const swell = (at: number, from: number, to: number) =>
  at <= from || at >= to ? 0 : Math.sin(((at - from) / (to - from)) * Math.PI)
const TAU = Math.PI * 2

/** How far a foot gets on the floor before it is lifted, and how high that is. */
const STRIDE = 50
const LIFTS = 15
/** The part of its time that a foot stands. */
const STANDS = 0.62
const SCALE = 0.8
const ROUND = (STRIDE * SCALE) / STANDS

/** Where a foot is in its step: on the floor it stays where it is, as the body goes on. */
const pace = (at: number, isWalking: number) => {
  const part = ((at % 1) + 1) % 1
  if (part < STANDS)
    return { x: STRIDE * (0.5 - part / STANDS) * isWalking, up: 0 }
  const over = (part - STANDS) / (1 - STANDS)
  return {
    x: STRIDE * (easeOut(over) - 0.5) * isWalking,
    up: Math.sin(over * Math.PI) * LIFTS * isWalking,
  }
}

/** What it does while it stands: each after the other. */
const HABITS: readonly ((at: number) => Habit)[] = [
  // One of its candles has gone out. It looks up at that, shrugs, and it burns again.
  (at) => ({
    head: {
      turn: -0.24 * swell(at, 4, 62),
      x: -14 * swell(at, 4, 62),
      y: 9 * swell(at, 4, 62),
    },
    belly: { turn: -0.04 * swell(at, 4, 60) },
    shell: { turn: 0.2 * swell(at, 38, 54) },
    flame2: {
      tall:
        -0.95 * clamp(Math.min(at / 6, (54 - at) / 8), 0, 1) +
        0.9 * swell(at, 52, 74),
    },
  }),
  // It airs its wings, whirrs with them, and shakes them back under its wing cases.
  (at) => {
    const open = clamp(Math.min((at - 6) / 9, (58 - at) / 7), 0, 1)
    const whirrs = Math.sin(at * 2.1) * 0.08 * open
    const shakes = Math.sin(at * 1.1) * swell(at, 54, 80)
    return {
      belly: { y: 2 * open, turn: 0.03 * shakes },
      shell: { turn: 0.1 * open + 0.03 * shakes },
      farShell: { turn: 0.15 * open - 0.03 * shakes },
      wing: {
        turn: 0.24 * open + whirrs,
        tall: 0.75 * open,
        wide: 0.45 * open,
      },
      farWing: {
        turn: 0.72 * open - whirrs,
        tall: 0.75 * open,
        wide: 0.45 * open,
      },
      head: { turn: 0.1 * open + 0.08 * shakes, x: -14 * open },
    }
  },
  // Smoke gets into its nose: it sneezes, and all but blows out its own candles.
  (at) => {
    const breath = clamp(at / SNEEZES_AT, 0, 1) ** 2 * (at < SNEEZES_AT ? 1 : 0)
    const catches = Math.sin(at * 0.7) * breath
    const out = at < SNEEZES_AT ? 0 : clamp((62 - at) / 26, 0, 1) ** 2
    return {
      head: {
        turn: -0.16 * breath - 0.06 * catches + 0.34 * out,
        x: -16 * breath - 58 * out,
        y: 11 * breath,
      },
      jaw: { turn: 0.34 * breath + 0.2 * out },
      belly: { turn: -0.05 * breath + 0.03 * out, y: 5 * breath + 5 * out },
      shell: { turn: 0.05 * breath + 0.05 * out },
      farShell: { turn: 0.07 * breath + 0.08 * out },
      ...allFlames((i) => ({
        turn: 0.16 * breath - (1.1 + i * 0.05) * out,
        tall: 0.12 * breath - 0.5 * swell(at, SNEEZES_AT + 6, 84),
      })),
    }
  },
]
const SNEEZES_AT = 36
/** Which of those it does now, and for how long it has: none while it walks. */
const habitOf = (foe: Foe) => {
  const at = foe.mood === "idle" && !foe.isAsleep ? standsFor(foe) : 0
  const last = Math.floor(foe.moodSteps / STANDS_EVERY) + foe.id
  return { at, which: at > 0 ? last % HABITS.length : -1 }
}

/** What can't be seen of it costs nothing: its wings are mostly under their cases. */
const hasWingsOut = (foe: Foe): boolean => {
  const { mood, moodSteps, attack } = foe
  const { which, at } = habitOf(foe)
  if (mood === "idle") return which === 1 && at < 70
  if (attack && attack !== CRASH) return false
  if (mood === "windup") return moodSteps >= REARS_AT
  return moodSteps < (mood === "strike" ? 8 : 34)
}
const isGleaming = ({ mood, moodSteps, attack }: Foe): boolean =>
  (!attack || attack === CRASH) &&
  (mood === "strike" ||
    (mood === "windup" && moodSteps >= REARS_AT) ||
    (mood === "rest" && moodSteps < 10))

/** How its body is held, while it stands on all of its feet. */
const STARTS = { x: -2, y: 7, turn: -0.03 }
const STAMPS = { x: -18, y: -16, turn: 0.34 }
const CHARGES = { y: -3, turn: 0.06 }
const BRAKES = { x: 2, y: -6, turn: 0.15 }
const SLEEPS = { y: 13, turn: 0.03 }

/** Its wings are hidden under its wing cases. */
export const FOLDED = {
  wing: { tall: -0.5, wide: -0.2 },
  farWing: { tall: -0.5, wide: -0.2 },
}

/** It lies on its belly, with its legs away from it, and is all but out. */
const LIES = { y: 13, turn: 0.02 }
export const SPENT = {
  ...planted(LIES, [-16, -10, 16]),
  belly: LIES,
  head: { x: -18, y: -12, turn: 0.16 },
  jaw: { turn: 0.24 },
  feelerNear: { turn: -0.5 },
  feelerFar: { turn: -0.7 },
  horn: { turn: -0.3 },
}
/** Its candles are lit again, one after the other: then it is about to get up. */
const LIT_AT = 46
const LIT_EVERY = 5
const RISES = { y: 6 }
const relit = [0, 1, 2, 3, 4].map((last) => ({
  after: LIT_AT + last * LIT_EVERY,
  pose: {
    ...(last < 3 ? SPENT : { ...planted(RISES), belly: RISES, head: { y: 2 } }),
    jaw: { turn: last < 3 ? 0.2 : 0 },
    ...allFlames((i) =>
      i > last ? { tall: -0.78 } : { tall: i === last ? 0.5 : 0 },
    ),
  },
  steps: 7,
  ease: easeOut,
}))

/**
 * A beetle that carries lit candles on its back. It rears up, opens its wing cases over
 * the light that it keeps under them, and runs people over with its horn.
 */
export const candleback: FoeGlass = {
  scale: SCALE,
  tells: true,
  gives: 0.7,
  trick: CANDLES.map((_, i) => `flame${i}`),
  parts: {
    smear: {
      at: [0, 0],
      light: SHELL_LIGHT,
      shine: 0.25,
      isLost: true,
      looks: { idle: smear },
      wears: ({ mood, moodSteps, attack }) =>
        mood === "strike" && !attack && moodSteps < SMEARS_STEPS
          ? "idle"
          : undefined,
    },
    ...legsOf((i) => i === 3),
    belly: { at: HIPS, glass: hung(HIPS, [...belly, ...collar]) },
    ...legsOf((i) => i === 5),
    farShell: {
      on: "belly",
      at: onBody([HINGE[0] + 4, HINGE[1] - 4]),
      isBehind: true,
      hops: 0.3,
      glass: [...candlesOn(1), ...hung(HINGE, [wingCase(false)])],
    },
    farWing: {
      on: "belly",
      at: onBody(HINGE),
      isBehind: true,
      light: FLAME,
      shine: 0.5,
      isLost: true,
      looks: { idle: hung(HINGE, wing) },
      wears: (foe) => (hasWingsOut(foe) ? "idle" : undefined),
    },
    wing: {
      on: "belly",
      at: onBody(HINGE),
      isBehind: true,
      light: FLAME,
      shine: 0.5,
      isLost: true,
      looks: { idle: hung(HINGE, wing) },
      wears: (foe) => (hasWingsOut(foe) ? "idle" : undefined),
    },
    ...legsOf((i) => i < 3),
    shell: {
      on: "belly",
      at: onBody(HINGE),
      hops: 0.4,
      glass: [
        ...candlesOn(0),
        ...hung(HINGE, [wingCase(true), wax]),
        ...hung(
          [26 + HINGE[0], 72 + HINGE[1]],
          [
            ...roseWindow(-48, 8, 17),
            ...roseWindow(44, 2, 14),
            ...roseWindow(0, -2, 25),
          ],
        ),
      ],
    },
    ...flames,
    head: {
      on: "belly",
      at: onBody(NECK),
      nods: 0.05,
      late: 0.1,
      glass: [skull],
    },
    jaw: { on: "head", at: [6, 16], isBehind: true, late: 0.1, glass: jaw },
    feelerFar: {
      on: "head",
      at: [30, -36],
      isBehind: true,
      late: 0.6,
      bends: [-1.5, -2.1],
      glass: feeler,
    },
    feelerNear: {
      on: "head",
      at: [14, -34],
      isBehind: true,
      late: 0.7,
      bends: [-1.95, -2.6],
      glass: feeler,
    },
    horn: { on: "head", at: [50, -28], glass: horn },
    gleam: {
      on: "horn",
      at: [22, -46],
      isBehind: true,
      light: FLAME,
      shine: 0.9,
      isLost: true,
      looks: { idle: turnedBy(gleam, 0.42) },
      wears: (foe) => (isGleaming(foe) ? "idle" : undefined),
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        wide: lamps(EYES, "wide"),
        windup: lamps(EYES, "angry"),
        strike: lamps(EYES, "angry"),
        rest: lamps(EYES, "tired"),
        hurt: lamps(EYES, "shut"),
        crash: lamps(EYES, "dazed"),
        asleep: lamps(EYES, "shut"),
      },
      wears(foe) {
        const { mood, moodSteps, attack, isAsleep, looks } = foe
        if (isAsleep) return "asleep"
        const { which, at } = habitOf(foe)
        if (which === 2 && at > SNEEZES_AT - 8 && at < SNEEZES_AT + 12)
          return "asleep"
        if (mood === "windup" && moodSteps < REARS_AT + 6) return "wide"
        if (mood === "rest") {
          if (moodSteps > LIT_AT + 3 * LIT_EVERY) return "idle"
          return attack === CRASH || moodSteps < 14 ? "crash" : "rest"
        }
        return mood === "idle" && looks > 0 && looks < 24 ? "wide" : mood
      },
    },
  },
  poses: {
    idle: {
      pose: { gleam: { tall: -1 }, ...FOLDED },
      steps: 14,
    },
    windup: {
      // It starts: its light shrinks, its head comes up, its back all but flies open, and
      // its feelers stand on end.
      pose: {
        ...planted(STARTS),
        belly: STARTS,
        head: { x: -13, y: 4, turn: -0.12 },
        jaw: { turn: 0.3 },
        shell: { turn: 0.07 },
        farShell: { turn: 0.12 },
        feelerNear: { turn: 0.35 },
        feelerFar: { turn: 0.15 },
        ...FOLDED,
        ...allFlames(() => ({ tall: -0.6 })),
      },
      steps: 5,
      next: [
        {
          // It rears up, and throws itself open.
          after: REARS_AT,
          pose: {
            belly: { turn: -0.62, x: -2, y: -16 },
            shell: { turn: 0.98 },
            farShell: { turn: 1.5 },
            wing: { turn: 0.72, wide: 0.16, tall: 0.1 },
            farWing: { turn: 1.45, wide: 0.16, tall: 0.2 },
            head: { turn: -0.12, x: 4, y: -4 },
            jaw: { turn: 0.5 },
            horn: { turn: -0.12 },
            gleam: { tall: -0.6 },
            feelerNear: { turn: -0.3 },
            ...legPose(0, -0.1, -0.4),
            ...legPose(1, -0.6, -0.4),
            ...lifted(2, -0.15, -0.5),
            ...lifted(5, -0.5, -0.6),
            ...allFlames(() => ({ tall: 0.75 })),
          },
          steps: 20,
          ease: swingOver,
        },
        {
          // It holds its breath, and its light goes on swelling.
          after: REARS_AT + 20,
          pose: {
            belly: { turn: -0.78, x: -4, y: -20 },
            shell: { turn: 1.24 },
            farShell: { turn: 1.9 },
            wing: { turn: 0.96, wide: 0.3, tall: 0.2 },
            farWing: { turn: 1.8, wide: 0.3, tall: 0.3 },
            head: { turn: -0.24, x: 2, y: -6 },
            jaw: { turn: 0.62 },
            horn: { turn: -0.16 },
            gleam: { tall: 0 },
            feelerNear: { turn: -0.4 },
            ...legPose(0, -0.1, -0.5),
            ...legPose(1, -0.7, -0.5),
            ...lifted(2, -0.25, -0.8),
            ...lifted(5, -0.6, -0.9),
            ...allFlames(() => ({ tall: 1.15 })),
          },
          steps: DROPS_AT - REARS_AT - 20,
          ease: creep,
        },
        {
          // It comes down on its front feet, and its horn points to where it will go.
          after: DROPS_AT,
          pose: {
            all: { x: -24 },
            ...planted(STAMPS, [0, -6, 16]),
            belly: STAMPS,
            shell: { turn: 0.86 },
            farShell: { turn: 1.6 },
            wing: { turn: 0.4, wide: 0.5, tall: 0.5 },
            farWing: { turn: 1.1, wide: 0.5, tall: 0.5 },
            head: { turn: -0.02, x: -8, y: -12 },
            horn: { turn: 0.52, x: -8 },
            gleam: { tall: 0.35 },
            jaw: { turn: -0.16 },
            feelerNear: { turn: -0.7 },
            feelerFar: { turn: -0.7 },

            ...allFlames(() => ({ tall: 1 })),
          },
          steps: 6,
          ease: easeIn,
        },
      ],
    },
    strike: {
      // All of it goes into its horn, and its wing cases clap shut.
      pose: {
        all: { x: -4, wide: 0.02, tall: -0.08 },
        ...planted(CHARGES),
        belly: CHARGES,
        shell: { turn: 0.02 },
        farShell: { turn: 0.08 },
        ...FOLDED,
        head: { turn: 0.24, x: -12, y: -1 },
        horn: { turn: 0.6, x: -8 },
        gleam: { tall: 0.5 },
        ...allFlames(() => ({ tall: 1 })),
      },
      steps: 4,
    },
    rest: {
      // It brakes with its front feet, and its own back goes on without it.
      pose: {
        ...planted(BRAKES, [0, 10, 26]),
        belly: BRAKES,
        shell: { turn: 0.6 },
        farShell: { turn: 0.9 },
        wing: { turn: 0.4 },
        farWing: { turn: 0.8 },
        head: { turn: 0.06, y: -12 },
        jaw: { turn: 0.3 },

        ...allFlames(() => ({ tall: 0.2 })),
      },
      steps: 7,
      next: [
        {
          // Then it falls onto its belly, with its candles all but out.
          after: 11,
          pose: {
            ...SPENT,
            ...FOLDED,
            ...allFlames(() => ({ tall: -0.78 })),
          },
          steps: 13,
          ease: thump,
        },
        ...relit.map(({ pose, ...one }) => ({
          ...one,
          pose: {
            ...pose,
            ...FOLDED,
          },
        })),
      ],
    },
    [`rest ${CRASH}`]: {
      // The wall folds it up.
      pose: {
        all: { wide: -0.2, tall: 0.08 },
        belly: { turn: -0.16 },
        shell: { turn: 1.1 },
        farShell: { turn: 1.5 },
        wing: { turn: 0.6 },
        farWing: { turn: 1.2 },
        head: { x: -20, turn: -0.3 },
        jaw: { turn: 0.5 },
        horn: { turn: -0.3 },
        ...allFlames(() => ({ tall: -0.3 })),
      },
      steps: 3,
      next: [
        {
          // It sits down on its tail, and doesn't know where it is.
          after: 8,
          pose: {
            belly: { turn: -0.34, y: 5 },
            shell: { turn: 0.4 },
            farShell: { turn: 0.7 },
            head: { turn: -0.1, x: -4 },
            jaw: { turn: 0.4 },
            ...FOLDED,
            ...legPose(2, -0.9, 0.6),
            ...legPose(5, -0.7, 0.4),
            ...allFlames(() => ({ tall: -0.85 })),
          },
          steps: 10,
          ease: overshoot,
        },
        {
          after: 27,
          pose: {
            ...SPENT,
            ...FOLDED,
            ...allFlames(() => ({ tall: -0.85 })),
          },
          steps: 12,
          ease: thump,
        },
        ...relit.map(({ pose, ...one }) => ({
          ...one,
          pose: {
            ...pose,
            ...FOLDED,
          },
        })),
      ],
    },
    // Its chin is on the floor, its feet are under it, and its candles are out.
    asleep: {
      pose: {
        ...SPENT,
        ...planted(SLEEPS, [-14, 0, 12]),
        belly: SLEEPS,
        head: { x: -14, y: -14, turn: 0.22 },
        jaw: { turn: -0.1 },
        ...FOLDED,
        ...allFlames(() => ({ tall: -0.94 })),
      },
      steps: 20,
      ease: easeOut,
    },
  },
  // It pulls in its head, its back jumps open, and its candles are all but blown out.
  winces: ({ much, away }) => ({
    belly: { x: away * much * 6, y: much * 5, turn: away * much * 0.08 },
    shell: { turn: much * 0.42 },
    farShell: { turn: much * 0.66 },
    head: { x: -much * 20, y: -much * 4, turn: away * much * 0.34 },
    jaw: { turn: much * 0.5 },
    horn: { turn: -much * 0.16 },
    feelerNear: { turn: -much * 0.9 },
    feelerFar: { turn: -much * 0.9 },
    leg2: { turn: -much * 0.5 },
    leg5: { turn: -much * 0.35 },
    ...allFlames((i) => ({
      turn: away * much * (1 + i * 0.07),
      tall: -much * 0.4,
    })),
  }),
  stirs({ foe, time, walked, ahead }) {
    const { mood, moodSteps, isAsleep, attack } = foe
    const isTrick = attack !== "" && attack !== CRASH
    const isIdle = mood === "idle" && !isAsleep
    const isCharging = mood === "strike" && !isTrick
    const { at: stands, which } = habitOf(foe)
    const isWalking = isIdle ? clamp(Math.abs(ahead) / 2, 0, 1) : 0
    const turning = turnLeft(foe, time)
    const step = walked / ROUND
    // It comes down heavily on three feet at a time, and sways over them.
    const dip = Math.cos(step * TAU * 2) * isWalking
    const sway = Math.sin(step * TAU) * isWalking
    // Its back clatters after each step.
    const late = Math.cos(step * TAU * 2 - 1.2) * isWalking
    const sum: Record<string, Habit[string]> = {}
    const add = (more: Habit) => {
      for (const part in more) {
        const so = sum[part]
        sum[part] = so ? both(so, more[part]) : more[part]
      }
    }
    if (isCharging)
      add(
        // Its feet gather under it, and are thrown out again.
        stepTo((i) => {
          const bound = Math.sin(((moodSteps + i * 1.3) / 12) * TAU)
          return { x: bound * 26, up: Math.max(0, 1 - Math.abs(bound)) * 20 }
        }),
      )
    else if (isWalking > 0)
      add(stepTo((i) => pace(step + LEGS[i].beat, isWalking)))
    else add(STANDING)
    add({
      all: {
        wide: -0.3 * turning,
        tall: 0.03 * turning,
      },
      belly: {
        y: dip * 3.4 + 2.4 * isWalking,
        turn: sway * 0.05 + turning * 0.03,
      },
      head: {
        y: dip * 3,
        x: sway * 3.4 - (isIdle ? 5 : 0) + turning * 2,
        turn: Math.sin(time * 0.07) * 0.04 - sway * 0.11,
      },
      // Its back comes round after the rest of it.
      shell: { turn: Math.max(0, -late) * 0.05 + swell(turning, 0, 1) * 0.06 },
      farShell: {
        turn: Math.max(0, -late) * 0.07 + swell(turning, 0, 1) * 0.1,
      },
      feelerNear: { turn: Math.sin(time * 0.11) * 0.12 },
      feelerFar: { turn: Math.sin(time * 0.13 + 2) * 0.12 },
    })
    if (stands > 0) {
      // It has stopped, and its head would go on without it.
      add({ head: { x: -9 * clamp((24 - stands) / 12, 0, 1) } })
      add(HABITS[which](stands))
    }
    if (mood === "windup" && !isTrick) {
      if (moodSteps > REARS_AT && moodSteps < DROPS_AT) {
        // It whirrs, and beats the air with its front feet.
        const open = clamp((moodSteps - REARS_AT) / 20, 0, 1)
        const tense = clamp((moodSteps - 24) / (DROPS_AT - 24), 0, 1)
        const paws = Math.sin(moodSteps * 0.42) * open
        add({
          wing: { turn: Math.sin(moodSteps * 2.2) * 0.07 * open },
          farWing: { turn: Math.sin(moodSteps * 2.2 + 2) * 0.07 * open },
          farShell: { turn: Math.sin(moodSteps * 1.1) * 0.02 * tense },
          belly: { turn: Math.sin(moodSteps * 0.25) * 0.02 * open },
          // They reach out from under its chin, and are longer than one thought.
          leg2: { turn: paws * 0.45, x: -26 * open, tall: 0.3 * open },
          foot2: { turn: paws * 0.4 },
          leg5: { turn: -paws * 0.45, x: -26 * open, tall: 0.3 * open },
        })
      } else if (moodSteps >= DROPS_AT) {
        // It bounces on its feet once, and draws itself back like a spring.
        const since = moodSteps - DROPS_AT
        const coil = clamp((since - 6) / (WINDUP_STEPS - DROPS_AT - 6), 0, 1)
        add({
          all: { x: -20 * coil, wide: -0.06 * coil },
          belly: { y: 7 * swell(since, 4, 11) },
          leg0: { turn: Math.sin(since * 0.9) * 0.3 },
        })
      }
    }
    if (isCharging) {
      const bound = (moodSteps / 12) * TAU
      add({
        all: { y: -Math.abs(Math.sin(bound / 2)) * 9 },
        belly: { turn: Math.cos(bound) * 0.06 },
        head: { turn: -Math.cos(bound) * 0.05 },
        farShell: { turn: Math.sin(moodSteps * 1.7) * 0.03 },
        gleam: { tall: Math.sin(moodSteps * 1.3) * 0.15 },
      })
    }
    if (mood === "rest" && moodSteps > 18 && !isAsleep) {
      // It gets its breath back as bellows do, and its light with that.
      const tired = clamp((LIT_AT + 14 - moodSteps) / 14, 0, 1)
      const breath = Math.max(0, Math.sin((moodSteps - 18) * 0.3)) * tired
      add({
        shell: { turn: breath * 0.1 },
        farShell: { turn: breath * 0.17 },
        belly: { y: -breath * 3 },
        jaw: { turn: breath * 0.16 },
        ...allFlames(() => ({ tall: breath * 0.25 })),
      })
      if (attack === CRASH)
        add({ head: { turn: Math.sin(moodSteps * 0.35) * 0.16 * tired } })
    }
    if (isAsleep) {
      const breath = Math.max(0, Math.sin(time * 0.05))
      add({ shell: { turn: breath * 0.05 } })
    }
    // What is out doesn't flicker, and what is fast is blown back.
    const burns = isAsleep ? 0.1 : mood === "rest" ? 0.5 : 1
    add(
      allFlames((i) => ({
        turn: -0.085 * ahead + Math.sin(time * 0.19 + i) * 0.05,
        tall: Math.sin(time * 0.31 + i * 2.1) * 0.13 * burns,
      })),
    )
    return sum
  },
  glow: { color: "#c86a1e", floor: "#ff9a3a" },
  splinters: [SHELL, WAX, GOLD, PLUM, FLAME],
}
