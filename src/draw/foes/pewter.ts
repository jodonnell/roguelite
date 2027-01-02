import { leanOf } from "@/src/sim/foes/pewter"
import type { Foe } from "@/src/sim/foes/foe"
import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const PEWTER = "#7a96cc"
const PEWTER_LIGHT = "#e8f6ff"
const PEWTER_DEEP = "#30307c"
const VELVET = "#b03cc8"
const VELVET_LIGHT = "#ff9af0"
const VELVET_DEEP = "#4a0e78"
const GOLD = "#f0b83a"
const SCALE = 0.7

const cast = { deep: PEWTER_DEEP, high: PEWTER_LIGHT }

const paw: Glass = [
  {
    points: [-10, -4, 10, -4, 9, 10, 16, 20, 15, 27, -13, 27, -13, 18, -9, 10],
    colors: ["#5a70b0"],
    painted: {
      ...cast,
      strokes: [
        line([1, 18, 2, 26], 2, { strength: 0.8 }),
        line([8, 19, 9, 26], 2, { strength: 0.8 }),
      ],
    },
  },
]

/** A rolled end, as the arm of an old bench has. */
const scroll = (x: number, y: number): Shape => ({
  points: round(x, y, 15),
  colors: [PEWTER],
  light: 1.1,
  outer: 4.5,
  painted: {
    ...cast,
    strokes: [
      line(
        Array.from({ length: 14 }, (_, i) => i * 0.8).flatMap((turn) => [
          x + Math.cos(turn) * (1.5 + turn * 0.95),
          y + Math.sin(turn) * (1.5 + turn * 0.95),
        ]),
        3,
        { width: [2.6], strength: 0.85 },
      ),
    ],
  },
})

/** A window of a chapel, half as wide as `wide` tells, with its foot here. */
const pane = (x: number, y: number, wide: number) => [
  x - wide,
  y + 1,
  x - wide,
  y - 9,
  x,
  y - 12 - wide * 0.6,
  x + wide,
  y - 9,
  x + wide,
  y + 1,
]

/** An ear of velvet, like its cushion. `way` is to which side of the head it hangs. */
const ear = (way: 1 | -1): Glass => [
  {
    points: [
      -8, -4, 2, -9, 9, -2, 13, 14, 19, 32, 15, 47, 4, 49, -5, 36, -6, 14,
    ].map((value, i) => (i % 2 ? value : value * way)),
    colors: [VELVET],
    light: 1.12,
    painted: {
      deep: VELVET_DEEP,
      high: VELVET_LIGHT,
      round: 9,
      strokes: [
        line([2 * way, 2, 4 * way, 20, 9 * way, 38], 2.4, { strength: 0.45 }),
      ],
    },
  },
]

const EYES = {
  at: [
    [-8, -9],
    [17, -9],
  ],
  size: 9.5,
  color: "#7ae8ff",
  high: "#f0ffff",
} as const

const mouth = mouthAt(11, 23)

/** Without a jolt, or it would seem to spin all the way round in one step. */
const SETTLES = 0.7
const shown = new WeakMap<Foe, number>()

/** A blow can stop it halfway over. Then it falls back onto its feet. */
const turnOf = (foe: Foe) => {
  const { turn } = leanOf(foe)
  const now = foe.mood === "idle" ? (shown.get(foe) ?? 0) * SETTLES : turn
  shown.set(foe, now)
  return now
}

/** A pew that has been sat on for four hundred years, and has had enough. */
export const pewter: FoeGlass = {
  scale: SCALE,
  gives: 0.25,
  parts: {
    paw0: { at: [-74, -26], glass: paw },
    paw1: { at: [-30, -26], glass: paw },
    paw2: { at: [22, -26], glass: paw },
    paw3: { at: [64, -26], glass: paw },
    seat: {
      glass: [
        {
          points: [
            -86, -56, -62, -53, -12, -46, 40, -51, 80, -56, 78, -24, 40, -20,
            -12, -15, -62, -20, -84, -24,
          ],
          colors: [PEWTER],
          cut: alongLines([-14, -54, -14, -18]),
          painted: {
            ...cast,
            round: 12,
            grain: 0,
            strokes: [
              wash([-60, -49, -12, -42, 40, -47], 7, 0.5),
              line([-80, -27, -12, -19, 50, -24], 2.2, { width: [2.2] }),
              // The chapel that it is from, with somebody still up in it
              ...along([-66, -28, -12, -22, 32, -25], 5, (x, y) => [
                spot(pane(x, y, 8), PEWTER_DEEP, { strength: 1 }),
                spot(pane(x, y - 1.5, 4.5), "#ffd870", { strength: 1 }),
              ]).flat(),
            ],
          },
        },
        scroll(-80, -62),
      ],
    },
    cushion: {
      at: [-12, -48],
      hops: 0.2,
      glass: [
        {
          points: [
            -54, 2, -60, -12, -50, -26, -20, -31, 14, -31, 42, -26, 50, -12, 44,
            2, -4, 5,
          ],
          colors: [VELVET],
          light: 1.12,
          painted: {
            deep: VELVET_DEEP,
            high: VELVET_LIGHT,
            round: 20,
            hatch: 0.12,
            strokes: [
              // It is drawn in where the button is.
              ...[
                [-48, -20],
                [-40, 0],
                [-18, -29],
                [12, -28],
                [38, -20],
                [34, 0],
              ].map(([x, y]) =>
                line(
                  [-5, -15, -5 + (x + 5) * 0.4, -15 + (y + 15) * 0.55, x, y],
                  2.6,
                  {
                    strength: 0.5,
                  },
                ),
              ),
              wash([-5, -15, -4, -15], 16, 0.5, VELVET_DEEP),
              spot(round(-5, -15, 5, 4), GOLD),
            ],
          },
        },
      ],
    },
    tassel: {
      on: "cushion",
      at: [-54, -4],
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [-5, -4, 5, -4, 8, 18, 0, 22, -8, 18],
          colors: [GOLD],
          light: 1.2,
          outer: 3.4,
          painted: {
            high: "#fff0a0",
            deep: "#8a3a2a",
            strokes: [
              line([-6, 3, 0, 5, 6, 3], 2.4),
              ...between([-3, 6, -5, 18], [3, 6, 5, 18], 3, (points) =>
                line(points, 1.8, { strength: 0.6 }),
              ),
            ],
          },
        },
      ],
    },
    // The end of it, with the face that everyone in church knew was there.
    face: {
      at: [64, -46],
      nods: 0.2,
      glass: [
        {
          points: [
            -27, 20, -28, -8, -22, -32, 0, -42, 22, -33, 30, -10, 37, 6, 38, 22,
            28, 31, 12, 26, 2, 31, -14, 32,
          ],
          colors: [PEWTER],
          light: 1.1,
          painted: {
            ...cast,
            round: 20,
            strokes: [
              // Years of sermons, which hang in its cheeks.
              line([-10, 4, -15, 14, -12, 26], 2.6, { strength: 0.75 }),
              line([27, 4, 33, 14, 29, 26], 2.6, { strength: 0.75 }),
              line([-16, 2, -6, 5, 2, 2], 2, { strength: 0.6 }),
              line([16, 2, 24, 5, 31, 1], 2, { strength: 0.6 }),
              line([0, -38, 2, -28, 1, -20], 2, { strength: 0.4 }),
            ],
          },
        },
        {
          points: [-1, 4, 10, 1, 21, 4, 18, 12, 10, 16, 2, 12],
          colors: ["#4a3a9c"],
          light: 1,
          outer: 3.4,
          painted: {
            deep: "#1c1050",
            high: "#c0b4ff",
            round: 6,
            strokes: [spot(round(6, 5, 3, 1.8), PEWTER_LIGHT)],
          },
        },
      ],
    },
    farEar: {
      on: "face",
      at: [23, -31],
      late: 0.35,
      points: 1.6,
      isBehind: true,
      glass: ear(1),
    },
    nearEar: {
      on: "face",
      at: [-20, -32],
      late: 0.35,
      points: 1.6,
      glass: ear(-1),
    },
    brow: {
      on: "face",
      at: [3, -24],
      glass: [
        {
          points: [-21, 0, -6, -6, 12, -6, 27, 0, 29, 9, 12, 2, -6, 2, -23, 9],
          colors: ["#5a70b0"],
          outer: 4,
          painted: cast,
        },
      ],
    },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: lamps(EYES, "tired"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "wide", true),
        rest: lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "face",
      looks: {
        idle: mouth(9, 2.6),
        windup: mouth(11, 6),
        strike: mouth(10, 9),
        rest: mouth(6, 7),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    windup: { pose: { brow: { y: 5 }, cushion: { tall: 0.12 } }, steps: 20 },
    strike: { pose: { brow: { y: -7 }, cushion: { tall: 0.2 } }, steps: 5 },
    rest: { pose: { brow: { y: -8 }, cushion: { tall: -0.3 } }, steps: 5 },
  },
  stirs({ foe, time, walked }) {
    const turn = turnOf(foe)
    const { aside } = leanOf(foe, turn)
    const { mood, moodSteps } = foe
    const breath = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    const pace = walked / 10
    /** An old dog: it plods, and sighs, and its tail end comes after the rest. */
    const plods = (i: number) =>
      isCalm ? Math.sin(pace + (i % 2) * Math.PI + (i > 1 ? 0.7 : 0)) : 0
    const sniffs = isCalm ? Math.max(0, Math.sin(time * 0.037)) ** 6 : 0
    const isUp = turn > 0.05
    /** On its back it kicks, and in the air its paws spread. */
    const kick = (i: number) =>
      mood === "rest"
        ? Math.sin(moodSteps * 0.42 + i * 1.9) * 0.55
        : isUp
          ? (i < 2 ? -0.35 : 0.3) * Math.min(1, turn)
          : 0
    const isRighting = mood === "rest" && turn > 0.01 && turn < Math.PI - 0.01
    return {
      all: {
        turn,
        x: aside / SCALE,
        y: isRighting ? -Math.sin(turn) * 26 : 0,
      },
      seat: { tall: isCalm ? breath * 0.025 : 0 },
      cushion: {
        tall: breath * 0.09,
        y: isCalm ? -Math.abs(Math.sin(pace)) * 3 : 0,
        turn: isCalm ? Math.sin(pace) * 0.025 : 0,
      },
      face: {
        x: sniffs * 4,
        y: isUp ? 0 : breath * 2.5 + Math.sin(pace * 2) * 2 + sniffs * 5,
        turn: isCalm ? breath * 0.04 + sniffs * 0.14 : 0,
      },
      ...Object.fromEntries(
        [0, 1, 2, 3].map((i) => [
          `paw${i}`,
          { turn: kick(i) + plods(i) * 0.34, y: -Math.max(0, plods(i)) * 5 },
        ]),
      ),
    }
  },
  glow: { color: "#3a3a8a", floor: "#5a78c0" },
  splinters: [PEWTER, PEWTER_LIGHT, VELVET, GOLD, PEWTER_DEEP],
}
