import { along, between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, starOf } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const BRASS = "#d88a2c"
const BRASS_HIGH = "#fff0a0"
const BRASS_DEEP = "#8a3a34"
const SKY = "#2c3fb4"
const SKY_HIGH = "#6aa8ff"
const SKY_DEEP = "#160c50"
const MOON = "#f8dc98"
const NIGHT = "#1c0e40"
const CAP = "#b8407e"
const WOOL = "#f4e4c0"

const brass = { deep: BRASS_DEEP, high: BRASS_HIGH }

/** The middle of the bob, over its foot. */
const MIDDLE = -78

const star = (r: number): Glass => [
  {
    points: starOf(0, 0, r, r * 0.4, 4),
    colors: ["#fff0b0"],
    isSharp: true,
    light: 1.6,
    outer: NO_LEAD,
    painted: {},
  },
]

/** The face of a moon in its last quarter, with a nose and a chin. */
const moon = (color: string, light: number): Glass => [
  {
    points: [
      -8, -60, 26, -58, 54, -32, 60, 0, 54, 32, 26, 57, -8, 59, -24, 44, -14,
      28, -30, 18, -36, 6, -18, -8, -24, -34,
    ],
    colors: [color],
    light,
    outer: 5,
    painted: {
      deep: "#9a4a7a",
      high: "#fff6c8",
      round: 26,
      relief: 0.8,
      hatch: 0.14,
      grain: 1.2,
      strokes: [
        // Its cheek, and the old holes of a moon.
        spot(round(40, 20, 11), "#ff9a7a"),
        spot(round(20, 48, 5, 3.4), "#d89a6a"),
        line([-28, 12, -20, 15, -14, 12], 3, { paint: "#a85a6a" }),
      ],
    },
  },
]

const EYES = {
  at: [
    [-2, -13],
    [30, -13],
  ],
  size: 11,
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const

/** A nightcap that hangs out of the clock. Someone has to keep warm up there. */
const cap: Glass = [
  {
    points: [
      -26, -38, -18, -60, 4, -77, 34, -82, 62, -74, 80, -56, 82, -42, 72, -42,
      66, -56, 54, -62, 58, -46, 56, -32, 16, -44,
    ],
    colors: [CAP],
    light: 0.98,
    outer: 5,
    painted: {
      deep: "#3a1060",
      high: "#ffa0c8",
      round: 20,
      hatch: 0.1,
      strokes: [
        ...between(
          [-16, -58, 14, -66, 54, -60],
          [22, -82, 48, -76, 76, -60],
          3,
          (points) =>
            line(points, 6, { paint: "#ffe0b0", width: [6], strength: 0.85 }),
        ),
        wash([52, -60, 58, -44], 8, 0.6),
      ],
    },
  },
  {
    points: [
      -32, -36, -22, -46, 16, -53, 54, -42, 62, -30, 50, -27, 14, -38, -24, -30,
    ],
    colors: [WOOL],
    light: 1.05,
    outer: 4,
    painted: {
      deep: "#9a6a9a",
      high: "#fffbe4",
      round: 7,
      strokes: between([-24, -44, -22, -33], [52, -40, 48, -29], 10, (points) =>
        line(points, 2, { strength: 0.45 }),
      ),
    },
  },
  {
    points: round(77, -38, 9),
    colors: [WOOL],
    light: 1.05,
    outer: 4,
    painted: { deep: "#9a6a9a", high: "#fffbe4", round: 7 },
  },
]

/** Its lids, while it sleeps. */
const ASLEEP: Glass = [0, 33].map((x) => ({
  points: [
    x - 13,
    -17,
    x - 6,
    -10,
    x,
    -8.5,
    x + 6,
    -10,
    x + 13,
    -17,
    x + 14,
    -9,
    x + 8,
    -3,
    x,
    -1,
    x - 8,
    -3,
    x - 14,
    -9,
  ],
  colors: [NIGHT],
  light: 0.3,
  outer: 2,
  painted: { deep: NIGHT, high: NIGHT },
}))

const gape = (a: number, b: number): Shape =>
  disc(8, 28, a, b, NIGHT, { light: 0.5, outer: NO_LEAD, painted: {} })

/** The weight of a great clock, with a moon asleep in it. */
export const moonbob: FoeGlass = {
  scale: 0.68,
  trick: ["moon"],
  parts: {
    weight: {
      at: [0, -12],
      late: 0.3,
      points: Math.PI / 2,
      glass: [
        {
          points: [-13, -8, 13, -8, 16, 5, 0, 20, -16, 5],
          colors: [BRASS],
          isSharp: true,
          painted: { ...brass, round: 7 },
        },
      ],
    },
    bob: {
      at: [0, MIDDLE],
      glass: [
        {
          points: ellipse(0, 0, 75, 75, 32),
          colors: [BRASS],
          outer: 7,
          painted: {
            ...brass,
            round: 15,
            relief: 0.9,
            hatch: 0.12,
            strokes: [
              // The twelve hours, worn away.
              ...along(ring(0, 0, 67.5), 12, (x, y, way) =>
                line(
                  [
                    x - Math.sin(way) * 4,
                    y + Math.cos(way) * 4,
                    x + Math.sin(way) * 4,
                    y - Math.cos(way) * 4,
                  ],
                  3.4,
                  { width: [3.4] },
                ),
              ),
            ],
          },
        },
        {
          points: ellipse(0, 0, 59, 59, 28),
          colors: [SKY],
          light: 0.8,
          outer: 5,
          painted: {
            deep: SKY_DEEP,
            high: SKY_HIGH,
            round: 6,
            relief: 0.3,
            hatch: 0.1,
            strokes: [
              wash([-60, 4, -44, 0, -20, 14], 14, 0.4, "#7a5ae8"),
              wash([-50, 34, -30, 24, -10, 34], 10, 0.35, "#7a5ae8"),
            ],
          },
        },
      ],
    },
    // The loop that it hung by.
    loop: {
      on: "bob",
      at: [0, -74],
      isBehind: true,
      glass: [
        {
          points: [-17, 4, -14, -7, 0, -12, 14, -7, 17, 4],
          colors: [BRASS],
          outer: 6,
          painted: {
            ...brass,
            round: 6,
          },
        },
      ],
    },
    starA: { on: "bob", at: [-41, -20], glass: star(10) },
    starB: { on: "bob", at: [-47, 12], glass: star(6.5) },
    starC: { on: "bob", at: [-30, 39], glass: star(7.5) },
    // The moon sits loose in there, and rocks.
    moon: {
      on: "bob",
      late: 0.45,
      points: Math.PI / 2,
      hops: 0.15,
      looks: {
        idle: moon(MOON, 0.98),
        windup: moon("#ffe8a0", 1.2),
        strike: moon("#ffe8a0", 1.2),
        rest: moon("#c8b0b8", 0.8),
      },
    },
    cap: { on: "moon", late: 0.1, glass: cap },
    eyes: {
      on: "moon",
      looks: {
        idle: ASLEEP,
        windup: lamps(EYES, "wide", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "moon",
      looks: {
        idle: [gape(5, 4)],
        windup: [gape(9, 11)],
        strike: [
          gape(14, 14),
          disc(9, 36, 8, 5, "#c84a8a", { outer: NO_LEAD, painted: {} }),
        ],
        rest: [
          {
            points: [
              -8, 28, 0, 22, 8, 30, 16, 22, 24, 28, 23, 33, 16, 28, 8, 36, 0,
              28, -7, 33,
            ],
            colors: [NIGHT],
            light: 0.4,
            outer: NO_LEAD,
            painted: {},
          },
        ],
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It starts up, wide awake.
    windup: {
      pose: {
        bob: { wide: 0.09, tall: 0.05, y: 6 },
        moon: { turn: -0.38, y: 2 },
        // It slips down over its brow.
        cap: { y: 6, turn: -0.12 },
        eyes: { y: -3, wide: 0.15, tall: 0.15 },
        weight: { tall: 0.3 },
      },
      steps: 12,
      ease: overshoot,
    },
    strike: { pose: { moon: { turn: 0.1 } }, steps: 8 },
    rest: { pose: { moon: { turn: 0.35, y: 3 } }, steps: 20, ease: easeOut },
  },
  stirs({ foe: { mood }, time, ahead }) {
    const breath = Math.sin(time * 0.05)
    const reel = mood === "rest" ? Math.sin(time * 0.11) : 0
    const twinkle = (i: number) => ({
      wide: Math.sin(time * 0.09 + i * 2) * 0.22,
      tall: Math.sin(time * 0.09 + i * 2) * 0.22,
      turn: Math.sin(time * 0.02 + i) * 0.4,
    })
    return {
      moon: {
        turn:
          (mood === "idle" ? breath * 0.15 : 0) +
          reel * 0.3 -
          (mood === "strike" ? ahead * 0.02 : 0),
      },
      // All of it breathes, and its cap goes up and down with that.
      bob: {
        tall: mood === "idle" ? breath * 0.022 : 0,
        wide: mood === "idle" ? -breath * 0.012 : 0,
      },
      cap: {
        turn: mood === "idle" ? Math.sin(time * 0.05 - 0.8) * 0.09 : 0,
        y: mood === "idle" ? -breath * 2.5 : 0,
      },
      mouth: {
        tall: mood === "idle" ? breath * 0.35 : 0,
        wide: mood === "idle" ? breath * 0.2 : 0,
      },
      // Its eyes stay behind when it flies.
      eyes: { x: mood === "strike" ? -ahead * 0.35 : 0 },
      starA: twinkle(0),
      starB: twinkle(1),
      starC: twinkle(2),
    }
  },
  glow: { color: "#4a6ae8", floor: "#ffd070" },
  splinters: [BRASS, SKY, MOON, BRASS_HIGH, SKY_HIGH],
}
