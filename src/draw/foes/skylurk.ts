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
import { beamOf } from "@/src/sim/foes/skylurk"
import { overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc } from "./pieces"

const PAINT = "#2f52b4"
const PAINT_LIGHT = "#a4e0ff"
const PAINT_DEEP = "#1c1058"
const COPPER = "#d9803a"
const COPPER_LIGHT = "#ffd98a"
const COPPER_DEEP = "#6a2446"
const SKY = "#24409c"
const MOON = "#bfe8ff"
const MOON_LIGHT = "#ffffff"
const NIGHT = "#130d30"
const RAGE = "#e81c10"

/** The middle of the window, and how far out its frame goes. */
const MIDDLE = -104
const RIM = 102
const INSIDE = 84

type Gaze = "peers" | "stares" | "bites" | "spent" | "poked"

const pupil: Readonly<Record<Gaze, (y: number) => Glass>> = {
  peers: (y) => [disc(0, y + 8, 17, 21, NIGHT, { light: 0.4, outer: 2 })],
  stares: (y) => [
    disc(0, y + 14, 15, 24, RAGE, { light: 1.5, outer: 4 }),
    disc(0, y + 14, 5, 15, NIGHT, { light: 0.4, outer: 0 }),
  ],
  bites: (y) => [disc(0, y, 9, 28, RAGE, { light: 1.5, outer: 4 })],
  spent: (y) => [disc(4, y + 20, 13, 13, NIGHT, { light: 0.4, outer: 2 })],
  poked: () => [],
}

/** Somebody has had a finger in it. */
const winced: readonly Stroke[] = [
  line([-46, -22, -8, -2, 40, 2], 10),
  line([-46, 26, -8, 6, 40, 2], 10),
  line([-52, -34, -24, -26, 0, -28], 5, { strength: 0.6 }),
].map((stroke) => ({
  ...stroke,
  points: stroke.points.map((at, i) => (i % 2 ? at + MIDDLE : at)),
}))

/** It has the moon for an eye. */
const moon = (gaze: Gaze): Glass => [
  disc(0, MIDDLE, 60, 60, MOON, {
    light: gaze === "spent" ? 1.05 : 1.45,
    outer: 5,
    painted: {
      deep: "#5a7ad8",
      high: MOON_LIGHT,
      round: 26,
      strokes: [
        spot(ring(-30, MIDDLE - 22, 10, 8), "shade", { strength: 0.35 }),
        spot(ring(31, MIDDLE + 26, 8, 7), "shade", { strength: 0.35 }),
        spot(ring(34, MIDDLE - 16, 5, 5), "shade", { strength: 0.3 }),
        ...(gaze === "poked" ? winced : []),
      ],
    },
  }),
  ...pupil[gaze](MIDDLE),
]

const star = (x: number, y: number, size: number): Shape => ({
  points: [
    [0, -1],
    [0.28, -0.28],
    [1, 0],
    [0.28, 0.28],
    [0, 1],
    [-0.28, 0.28],
    [-1, 0],
    [-0.28, -0.28],
  ].flatMap(([a, b]) => [x + a * size, y + b * size]),
  colors: ["#fff2b0"],
  isSharp: true,
  light: 1.5,
  outer: 0,
})

/** So far a shutter reaches from its hinge, which is at 0, 0. */
const REACH = 91
const curveOf = (from: number, to: number, count: number, r: number) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const turn = from + ((to - from) * i) / count
    return [REACH - Math.cos(turn) * r, Math.sin(turn) * r]
  })

/**
 * The left one. Its free edge is what is left of its slats, and that bites. The hole in
 * it is a moon, as in any shutter, and somebody looks out of that.
 */
const shutter = (way: 1 | -1, isBiting = false): Glass => {
  const outer = curveOf(-Math.PI / 2, Math.PI / 2, 14, 87)
  const teeth = [58, 36, 14, -8, -30, -52].flatMap((y) => [
    [REACH + way * 12, y + 11],
    [REACH - way * 12, y],
  ])
  const flat = (points: readonly number[][]) =>
    points.flatMap(([x, y]) => [x * way, y])
  const slat = (y: number, i: number) => {
    const half = Math.sqrt(Math.max(0, 80 ** 2 - y ** 2))
    const from = REACH - half
    return line([from * way, y, (REACH - 6) * way, y], i % 2 ? 2.4 : 3.2, {
      strength: 0.6,
    })
  }
  const crescent = [
    [58, -36],
    [42, -30],
    [33, -14],
    [35, 4],
    [47, 18],
    [62, 20],
    [51, 8],
    [47, -8],
    [50, -24],
  ]
  return [
    {
      points: flat([...outer, ...teeth]),
      colors: [PAINT],
      isSharp: true,
      light: 1.1,
      outer: 5.5,
      inner: 3,
      cut: alongLines([way > 0 ? -5 : -100, -42, way > 0 ? 100 : 5, -42]),
      painted: {
        deep: PAINT_DEEP,
        high: PAINT_LIGHT,
        round: 20,
        relief: 0.8,
        hatch: 0.1,
        grain: 0,
        strokes: [
          ...[-62, -50, 32, 44, 56, 68].map(slat),
          // Where its paint has come off.
          wash(flat([[20, -20]].concat([[24, 24]])), 9, 0.35),
          // Somebody once painted stars on it.
          ...[
            [70, -60],
            [26, 42],
            [66, 50],
          ].map(([x, y]) =>
            spot(ring(x * way, y, 3.4), "#ffe08a", { strength: 0.95 }),
          ),
        ],
      },
    },
    {
      points: flat(crescent),
      colors: [isBiting ? "#ff4a24" : "#ffcf4a"],
      light: 1.55,
      outer: 4,
      painted: {
        deep: isBiting ? "#c01c30" : "#d8702a",
        high: isBiting ? "#ffc070" : "#fff8c0",
        round: 6,
        relief: 0.5,
      },
    },
  ]
}

/** The latch between them, which would be a nose. */
const latch: Glass = [
  {
    points: [-9, -8, 9, -8, 11, 14, 5, 34, -5, 34, -11, 14],
    colors: [COPPER],
    light: 1.2,
    outer: 4.5,
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      round: 9,
      strokes: [spot(ring(0, 18, 3.5, 5), "ink")],
    },
  },
]

/** An eyelet that a cord goes through. */
const eyelet = (x: number): Shape =>
  disc(x, -188, 11, 13, COPPER, {
    outer: 4.5,
    light: 1.15,
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      round: 5,
      strokes: [spot(ring(x, -190, 4, 5), "ink")],
    },
  })

/** The window of an attic that hangs about elsewhere, and has brought its own sky. */
export const skylurk: FoeGlass = {
  scale: 0.79,
  gives: 0.6,
  parts: {
    frame: {
      glass: [
        eyelet(-58),
        eyelet(58),
        disc(0, MIDDLE, RIM, RIM, COPPER, {
          light: 1.1,
          outer: 6,
          painted: {
            deep: COPPER_DEEP,
            high: COPPER_LIGHT,
            round: 12,
            hatch: 0.12,
            strokes: between([0], [Math.PI * 2], 13, ([turn]) => {
              const [a, b] = [Math.cos(turn), Math.sin(turn)]
              return spot(
                ring(a * 93, MIDDLE + b * 93, 2.8, 2.8),
                turn > 3.4 ? "light" : "ink",
                { strength: 0.8 },
              )
            }),
          },
        }),
        // Its sky stays in it when it falls, and only the moon goes up.
        disc(0, MIDDLE, INSIDE, INSIDE, SKY, {
          light: 1.1,
          outer: 5,
          painted: {
            deep: NIGHT,
            high: "#6a8af0",
            round: 24,
            relief: 0.5,
            strokes: [
              wash(ring(0, MIDDLE, 74, 74, 3.4, 6), 12, 0.4),
              line(ring(0, MIDDLE, 70, 70, 0.4, 1.3), 3, {
                paint: "light",
                strength: 0.4,
              }),
            ],
          },
        }),
        star(-62, MIDDLE - 40, 11),
        star(64, MIDDLE - 36, 8),
        star(-58, MIDDLE + 46, 8),
        star(56, MIDDLE + 50, 10),
      ],
    },
    eye: {
      on: "frame",
      gazes: 11,
      looks: {
        idle: moon("peers"),
        windup: moon("stares"),
        strike: moon("bites"),
        rest: moon("spent"),
        "rest poked": moon("poked"),
        "windup poked": moon("poked"),
        "idle poked": moon("poked"),
      },
    },
    left: {
      on: "frame",
      at: [-REACH, MIDDLE],
      looks: { idle: shutter(1), strike: shutter(1, true) },
    },
    right: {
      on: "frame",
      at: [REACH, MIDDLE],
      looks: { idle: shutter(-1), strike: shutter(-1, true) },
    },
    latch: {
      on: "frame",
      at: [0, MIDDLE - 4],
      late: 0.5,
      hangs: true,
      glass: latch,
    },
  },
  poses: {
    idle: { pose: { left: { wide: -0.02 }, right: { wide: -0.02 } } },
    // Wide open. They stand out like two ears.
    windup: {
      pose: {
        frame: { tall: 0.03, turn: -0.03 },
        left: { wide: -1.33 },
        right: { wide: -1.33 },
        latch: { y: 96, tall: -0.2 },
        eye: { y: 4 },
      },
      steps: 24,
      ease: overshoot,
    },
    strike: {
      pose: {
        left: { wide: 0.04 },
        right: { wide: 0.04 },
        latch: { y: 4 },
      },
      steps: 3,
    },
    // One of them has come off its upper hinge.
    rest: {
      pose: {
        frame: { turn: 0.07 },
        left: { wide: -0.3, turn: 0.06 },
        right: { wide: -0.42, turn: -0.3, y: 12 },
        latch: { y: 84, x: -10 },
      },
      steps: 14,
      ease: overshoot,
    },
    "rest poked": {
      pose: {
        frame: { turn: -0.12 },
        left: { wide: -0.62, turn: 0.16 },
        right: { wide: -0.7, turn: -0.34, y: 14 },
        latch: { y: 92, x: 14 },
      },
      steps: 7,
      ease: overshoot,
    },
    "idle poked": {
      pose: {
        frame: { turn: -0.16 },
        left: { wide: -0.4 },
        right: { wide: -0.4 },
        latch: { y: 90 },
      },
      steps: 4,
    },
  },
  stirs({ foe, time, ahead }) {
    const isIdle = foe.mood === "idle"
    const sway = Math.sin(time * 0.045) * (isIdle ? 0.06 : 0.015)
    /** They can hardly wait to shut. */
    const late = Math.max(0, (beamOf(foe)?.lift ?? 0) - 0.68)
    const rattle = Math.sin(time * 1.7) * late * 0.5
    // Now and then it peeps out.
    const peeps = isIdle ? Math.max(0, Math.sin(time * 0.05) - 0.3) : 0
    return {
      frame: { turn: sway + ahead * 0.02 },
      left: { wide: rattle + late * 0.9 - peeps * 0.5 },
      right: { wide: late * 0.9 - rattle - peeps * 0.5 },
      latch: { turn: isIdle ? sway * 2 : 0 },
    }
  },
  glow: { color: "#5a86d8", floor: "#a8d0ff" },
  splinters: [PAINT, COPPER, MOON, SKY, COPPER_LIGHT],
}
