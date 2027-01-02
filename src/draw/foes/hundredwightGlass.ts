import { along, line, ring, round, spot, wash } from "../glass/brush"
import type { Stroke } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { flipped, limb } from "../glass/shapes"

/*
 * What the Hundredwight is cut from. He is a set of weights that stand in each other: his
 * head comes up out of his belly with a drum between them, and there is moonlight in him.
 */

const IRON = "#5a6cc0"
const IRON_LIGHT = "#6b7fd2"
const IRON_DEEP = "#2c1a6a"
const IRON_HIGH = "#c4dcff"
const BRASS = "#e8a02e"
const BRASS_DEEP = "#8a2f4c"
const BRASS_HIGH = "#fff0a0"
export const MOON = "#ffe27a"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 7 }
/** What he falls apart into. */
export const SPLINTERS = [IRON, IRON_LIGHT, BRASS, MOON, "#a8b8e8"]

/** Where his head sits in his belly, and turns as it nods. */
export const NECK = -112
/** The same points, with that as their 0. */
const fromNeck = (points: readonly number[]) =>
  points.map((value, i) => (i % 2 ? value - NECK : value))

const iron = (strokes: readonly Stroke[] = [], round = 40) => ({
  deep: IRON_DEEP,
  high: IRON_HIGH,
  round,
  strokes,
})
const brass = (strokes: readonly Stroke[] = [], round = 9) => ({
  deep: BRASS_DEEP,
  high: BRASS_HIGH,
  round,
  strokes,
})
/** Blows of the hammer that he was made with, and of all that came after. */
const dents = (all: readonly (readonly [number, number, number])[]) =>
  all.map(([x, y, r]) =>
    line(ring(x, y, r, r * 0.8, 0.3, 3), 2.6, { strength: 0.6 }),
  )

/** What he hangs by, if anything would hold him. */
export const handle: Glass = [
  {
    points: round(0, 0, 33, 29),
    colors: [BRASS],
    light: 1.15,
    outer: 6,
    painted: brass([
      wash(ring(0, 0, 26, 22, 0.4, 2.6), 5, 0.4),
      line(ring(0, 0, 27, 23, -1.7, -0.5), 3, { paint: "light" }),
    ]),
  },
  {
    points: round(0, 1, 18, 15),
    colors: [NIGHT],
    light: 0.35,
    outer: 4,
    painted: {},
  },
]

/** All that is left of the line that he hung from. */
const LINKS = 4
export const chain: Glass = Array.from({ length: LINKS }, (_, i): Shape[] => {
  const y = 10 + i * 17
  const isEdge = i % 2 > 0
  const isLast = i === LINKS - 1
  return [
    {
      points: isLast
        ? [-7, y - 9, 6, y - 10, 9, y, 5, y + 5, 3, y - 1, -3, y, -8, y + 6]
        : round(0, y, isEdge ? 4 : 8, 11),
      colors: ["#a8b8e8"],
      light: 1.1,
      outer: 4,
      painted: { deep: "#40308a", high: "#f0f4ff", round: 5 },
    },
  ]
}).flat()

const RIM = [-93, -47, -48, -42, 0, -41, 48, -42, 93, -47]
/** The great weight that the others stand in. Its lip is worn by his chin. */
export const belly: Glass = [
  {
    points: [
      -92, -40, -98, -60, -95, -96, -91, -114, -40, -111, 0, -110, 40, -111, 91,
      -114, 95, -96, 98, -60, 92, -40, 50, -33, -50, -33,
    ],
    colors: [IRON],
    light: 1.12,
    ...LEAD,
    painted: {
      ...iron([
        ...dents([
          [-72, -84, 6],
          [70, -78, 6],
          [54, -94, 4],
          [-50, -70, 4],
        ]),
        wash([-86, -62, 0, -56, 86, -62], 12, 0.45),
        wash([-80, -102, 0, -97, 80, -102], 7, 0.5),
      ]),
      hatch: 0.14,
    },
  },
  {
    points: [
      -96, -56, -48, -51, 0, -50, 48, -51, 96, -56, 97, -44, 89, -34, 48, -27,
      0, -25, -48, -27, -89, -34, -97, -44,
    ],
    colors: [BRASS],
    light: 1.1,
    outer: 5,
    painted: brass(
      along(RIM, 9, (x, y) => spot(round(x, y + 2, 3.6), "ink")),
      10,
    ),
  },
  {
    points: [
      -95, -121, -48, -117, 0, -116, 48, -117, 95, -121, 98, -113, 94, -105, 48,
      -101, 0, -100, -48, -101, -94, -105, -98, -113,
    ],
    colors: [BRASS],
    light: 1.18,
    outer: 5,
    painted: brass(
      [line([-84, -115, -40, -112, 20, -111, 80, -114], 3, { paint: "light" })],
      7,
    ),
  },
]

/** A lid with a face: the smallest weight that is still too heavy for anybody. */
export const head: Glass = [
  {
    points: fromNeck([
      -82, -104, -88, -138, -76, -180, -46, -197, 46, -197, 76, -180, 88, -138,
      82, -104, 46, -96, -46, -96,
    ]),
    colors: [IRON_LIGHT],
    light: 1.1,
    ...LEAD,
    painted: {
      ...iron(
        [
          ...dents([
            [-66, -132, 6],
            [68, -128, 5],
            [-56, -152, 4],
          ]).map((one) => ({ ...one, points: fromNeck(one.points) })),
          line(
            fromNeck([-72, -176, -38, -171, 0, -170, 38, -171, 72, -176]),
            4,
          ),
          line(fromNeck([-54, -188, -20, -190, 30, -190]), 4, {
            paint: "light",
          }),
          wash(fromNeck([-76, -122, 0, -118, 76, -122]), 9, 0.35),
        ],
        34,
      ),
      hatch: 0.14,
    },
  },
  {
    points: fromNeck([
      -84, -113, -42, -108, 0, -107, 42, -108, 84, -113, 84, -102, 46, -94, -46,
      -94, -84, -102,
    ]),
    colors: [BRASS],
    light: 1.05,
    outer: 4.5,
    painted: brass([], 6),
  },
]

/** What his lid turns on, as on a tin. It is on his back, so few have seen it. */
export const hinge: Glass = [
  {
    points: [
      -26, 2, -24, -24, -34, -34, -28, -46, -14, -46, -8, -58, 0, -68, 8, -58,
      14, -46, 28, -46, 34, -34, 24, -24, 26, 2, 24, 40, 32, 50, 24, 62, 0, 70,
      -24, 62, -32, 50, -24, 40,
    ],
    colors: [BRASS],
    light: 1.1,
    outer: 6,
    painted: brass(
      [
        ...[-32, 50].map((y) => spot(round(0, y, 5), "ink")),
        line([-15, 12, -14, 38], 4),
        line([15, 12, 14, 38], 4),
      ],
      20,
    ),
  },
  {
    points: [-44, -11, 44, -11, 48, 0, 44, 11, -44, 11, -48, 0],
    colors: [BRASS_HIGH, BRASS],
    light: 1.1,
    outer: 6,
    painted: brass([line([-16, -9, -16, 9], 4), line([16, -9, 16, 9], 4)], 9),
  },
]

/** The drum between the two, which is seen only as he draws himself up. */
export const drum: Glass = [
  {
    points: [
      -76, 17, -78, -14, -40, -18, 40, -18, 78, -14, 76, 17, 40, 22, -40, 22,
    ],
    colors: ["#4656ac"],
    light: 1.05,
    outer: 6,
    painted: iron(
      along([-66, 10, 0, 14, 66, 10], 7, (x, y) =>
        spot(round(x, y, 3.2), "ink", { strength: 0.6 }),
      ),
      14,
    ),
  },
  {
    points: [
      -79, -15, -40, -20, 40, -20, 79, -15, 78, -5, 40, -9, -40, -9, -78, -5,
    ],
    colors: [BRASS],
    light: 1.15,
    outer: 4.5,
    painted: brass([], 6),
  },
]

/** How high the light in him is while he is shut, from his neck up. */
export const CORE = 76
/** And there it is, all the time. It is stretched as he opens. */
export const core: Glass = [
  {
    points: [-66, 12, -66, -8, -50, -CORE, 50, -CORE, 66, -8, 66, 12],
    isSharp: true,
    colors: [MOON],
    light: 1.7,
    inner: 0,
    outer: 4,
    painted: {
      deep: "#f0a050",
      high: "#fffbe0",
      relief: 0.5,
      round: 26,
      strokes: [
        wash([-40, 10, -40, -CORE], 7, 0.3),
        wash([40, 10, 40, -CORE], 7, 0.3),
      ],
    },
  },
]

/** He was cast for the moon, and wears it where others have a heart. */
export const crescent: Glass = [
  {
    points: [
      8, -35, -14, -30, -27, -10, -25, 14, -8, 31, 14, 32, 27, 21, 9, 19, -3, 6,
      -3, -14, 8, -25, 22, -28,
    ],
    colors: [MOON],
    light: 1.55,
    outer: 5,
    painted: {
      deep: "#c08ad0",
      high: "#fffbe0",
      round: 9,
      strokes: [
        spot(round(-15, -4, 3.4, 4), "#d8b0a0"),
        spot(round(-6, 20, 2.6), "#d8b0a0"),
      ],
    },
  },
]

/** The light of it, which swells as he is about to let go. */
export const flare: Glass = [
  {
    points: crescent[0].points.map((value) => value * 1.16),
    colors: ["#fff0a8"],
    light: 1.75,
    outer: 0,
    painted: { deep: "#ffcf5a", high: "#fffbe0", relief: 0.2, round: 12 },
  },
]

export const leg: Glass = [
  {
    points: [-16, -14, 16, -14, 17, 8, 22, 22, -19, 22, -17, 8],
    colors: [IRON],
    ...LEAD,
    painted: iron([line([-14, 4, 1, 8, 15, 5], 3)], 12),
  },
  {
    points: [-20, 18, 2, 14, 24, 16, 35, 27, 35, 36, -21, 36],
    colors: [BRASS],
    outer: 6,
    painted: brass([wash([-14, 32, 30, 32], 5, 0.4)], 9),
  },
]

/** How long his arms are, from the shoulder to the elbow and on to the palm. */
export const ARM = { upper: 56, fore: 56 }
export const arm: Glass = [
  {
    points: limb([0, -4, 2, 26, 0, 58], [17, 15, 13]),
    colors: [IRON],
    ...LEAD,
    painted: iron(
      [
        line([-12, 18, 0, 22, 13, 18], 2.6),
        line([-11, 30, 0, 34, 12, 30], 2.6),
      ],
      12,
    ),
  },
  {
    points: round(0, 0, 17),
    colors: [BRASS],
    outer: 5,
    painted: brass([spot(round(0, 0, 4.4), "ink")]),
  },
]
const wrist: Shape = {
  points: limb([0, 0, 0, 20, 0, 40], [12, 12, 15]),
  colors: [IRON_LIGHT],
  ...LEAD,
  painted: iron([], 11),
}
const skin = { colors: [BRASS], light: 1.15, outer: 6.5 }
/** Large hands that have held on for a very long time. */
export const fist: Glass = [
  wrist,
  {
    ...skin,
    points: [
      -20, 38, -24, 54, -18, 71, -3, 77, 15, 73, 25, 59, 22, 41, 9, 34, -9, 34,
    ],
    painted: brass(
      [
        line([-11, 73, -10, 62, -11, 54], 3.2),
        line([1, 75, 2, 63, 1, 54], 3.2),
        line([13, 71, 13, 61, 12, 53], 3.2),
        wash([-16, 46, 16, 46], 5, 0.35),
      ],
      13,
    ),
  },
]
const finger = (points: readonly number[], wide: number): Shape => ({
  ...skin,
  points: limb(points, [wide, wide * 1.06, wide * 0.8]),
  outer: 5.5,
  painted: brass([], 7),
})
/** The same hand with nothing in it. */
export const open: Glass = [
  wrist,
  finger([-13, 52, -26, 62, -31, 76], 6.6),
  finger([-6, 58, -11, 76, -12, 90], 6.8),
  finger([5, 58, 7, 78, 8, 93], 6.8),
  finger([14, 54, 24, 70, 28, 84], 6.6),
  {
    ...skin,
    points: [-19, 39, -21, 54, -12, 66, 2, 69, 16, 65, 22, 52, 19, 40, 0, 34],
    painted: brass([line([-9, 56, 1, 60, 11, 55], 3, { strength: 0.6 })], 13),
  },
]

/** A brow for each eye, as heavy as the rest of him. */
const leftBrow: readonly number[] = [
  -33, 7, -36, -7, -18, -14, 12, -11, 30, -6, 30, 5, 4, 7,
]
const browOf = (points: readonly number[], way: number): Glass => [
  {
    points,
    colors: ["#4656ac"],
    light: 1.05,
    outer: 6,
    painted: iron(
      [line([-24 * way, -4, 2 * way, -5, 22 * way, -1], 3, { paint: "light" })],
      8,
    ),
  },
]
export const brows = {
  left: browOf(leftBrow, 1),
  right: browOf(flipped(leftBrow), -1),
}

/** Painted onto his iron: a piece of it, as nothing else could hold the brush. */
const mouth = (strokes: readonly Stroke[]): Glass => [
  {
    points: round(0, 0, 27, 13),
    colors: ["#8fa4ea"],
    light: 1.12,
    outer: 0,
    painted: { deep: "#8398e0", high: "#a8bcf4", relief: 0.1, strokes },
  },
]
/** Open as wide as it gets, with the light of him behind his teeth. */
const shout: Glass = [
  {
    points: [-25, -12, 0, -17, 25, -12, 27, 6, 15, 19, -15, 19, -27, 6],
    colors: [NIGHT],
    light: 0.5,
    outer: 5,
    painted: {
      strokes: [
        spot([-15, 12, 0, 5, 15, 12, 9, 17, -9, 17], MOON),
        spot([-17, -13, -5, -15, -6, -7, -16, -6], "#e8ecff"),
        spot([4, -15, 16, -13, 15, -6, 5, -7], "#e8ecff"),
      ],
    },
  },
]
export const mouths = {
  /** The corners hang. */
  sad: mouth([line([-19, 6, -9, -3, 9, -3, 19, 6], 6)]),
  grit: mouth([
    line([-22, 2, 0, -3, 22, 2], 6.5),
    line([-9, -5, -9, 6], 3),
    line([7, -5, 7, 6], 3),
  ]),
  round: mouth([spot(round(0, 1, 9, 11), "ink")]),
  /** For a moment, nothing pulls him down. */
  glad: mouth([line([-17, -5, -8, 4, 8, 4, 17, -5], 6)]),
  shout,
}
export type Mouth = keyof typeof mouths

export const eyes = (look: Look, isLit = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 26,
        y: 0,
        size: 14.5,
        color: isLit ? "#fff0a0" : "#ffc23a",
        high: isLit ? "#ffffff" : "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  )

/** Moonlight has been in him all the time. */
export const crackOf = (points: readonly number[]): Glass => [
  {
    points: limb(points, [2, 6, 4, 6, 1.5]),
    colors: [MOON],
    light: 1.7,
    outer: 3,
    isSharp: true,
    painted: { deep: "#e8a0d0", high: "#fffbe0", relief: 0.4 },
  },
]

/** Half of the way of his ring: what it leaves in the air before him, or behind him. */
const arcOf = (way: 1 | -1): Glass => [
  {
    points: [
      ...ring(0, 0, 262, 40 * way, -0.1, Math.PI + 0.1),
      ...ring(0, -4, 236, 16 * way, Math.PI + 0.06, -0.06),
    ],
    colors: ["#ffb640"],
    light: 1.6,
    outer: 0,
    painted: {
      deep: "#f07a2a",
      high: "#fff6c8",
      relief: 0.3,
      strokes: [
        line(ring(0, 0, 250, 30 * way, 0.2, 2.9), 7, { paint: "#fff6c8" }),
      ],
    },
  },
]
export const arcs = { front: arcOf(1), back: arcOf(-1) }
/** What his ring hangs by as it goes round: as long as its way is wide. */
export const LEASH = 190
export const leash: Glass = Array.from({ length: 9 }, (_, i): Shape => {
  const isEdge = i % 2 > 0
  return {
    points: round(12 + (i * (LEASH - 24)) / 8, 0, 14, isEdge ? 4.5 : 8),
    colors: ["#a8b8e8"],
    light: 1.1,
    outer: 4,
    painted: { deep: "#40308a", high: "#f0f4ff", round: 5 },
  }
})

/** Iron and moonlight, drawn out long by how fast he goes. It points up. */
export const streaks: Glass = [
  [-70, 150, 9, "#8fa4ea"],
  [-34, 215, 12, MOON],
  [4, 180, 9, "#c4dcff"],
  [40, 225, 12, MOON],
  [74, 140, 9, "#8fa4ea"],
].map(([x, long, wide, color]) => ({
  points: limb(
    [x as number, 0, x as number, -(long as number) * 0.5, x as number, -long],
    [wide as number, (wide as number) * 0.7, 0.8],
  ),
  colors: [color as string],
  light: 1.4,
  outer: 0,
  painted: { relief: 0.2 },
}))

/** The edge that comes down on people: it glows with how fast it does. */
export const sole: Glass = [
  {
    points: [
      -95, -54, -48, -49, 0, -48, 48, -49, 95, -54, 95, -42, 88, -32, 48, -24,
      0, -21, -48, -24, -88, -32, -95, -42,
    ],
    colors: ["#ffd65a"],
    light: 1.7,
    outer: 0,
    painted: { deep: "#ffb640", high: "#fffbe0", relief: 0.3 },
  },
]

/** Warm breath, with the last of his light in it. */
export const puff: Glass = [
  {
    points: [-16, 4, -10, -10, 4, -14, 16, -5, 15, 8, 2, 13, -10, 12],
    colors: ["#cfd8ff"],
    light: 1.15,
    outer: 0,
    painted: { deep: "#8fa0e8", high: "#ffffff", round: 9 },
  },
]

/** The boards that he has gone through, before his belly. */
const HOLE = [-136, -112, -70, -40, 4, 44, 76, 116, 138]
export const splinters: Glass = HOLE.slice(1).map((right, i) => {
  const left = HOLE[i]
  const [high, lean] = [[50, 38, 58, 34, 52, 36, 60, 46][i], i < 4 ? -12 : 12]
  return {
    points: [left, 6, left + 4 + lean, -high * 0.6, (left + right) / 2 + lean, -high, right, 6], // prettier-ignore
    colors: [i % 2 ? "#7a4a8a" : "#94609c"],
    light: 0.95,
    outer: 5,
    isSharp: true,
    painted: { deep: "#34184e", high: "#d8a8d0", round: 6 },
  }
})
