import { fan } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const BRASS = "#e39a35"
const GOLD = "#ffcf4a"
const SKY = "#3a4fc0"
const MOON = "#ffe9a0"

/** The middle of the bob, over its foot. */
const MIDDLE = -80

const star = (r: number): Glass => [
  {
    points: Array.from({ length: 8 }, (_, i) => {
      const way = (i * Math.PI) / 4 - Math.PI / 2
      const far = i % 2 ? r * 0.4 : r
      return [Math.cos(way) * far, Math.sin(way) * far]
    }).flat(),
    colors: ["#fff3b0"],
    isSharp: true,
    light: 1.7,
    outer: 2.6,
  },
]

/** The face of a moon in its last quarter, with a nose and a chin. */
const moon = (color: string, light: number): Glass => [
  {
    points: [
      -8, -60, 26, -58, 54, -32, 60, 0, 54, 32, 26, 57, -8, 59, -24, 44, -14,
      28, -30, 18, -36, 6, -18, -8, -24, -34,
    ],
    colors: [color, "#ffd98a"],
    light,
    outer: 4.5,
    cut: fan(14, 6, 5, [30]),
  },
  disc(34, 20, 10, 9, "#ff9a7a", { light: 1.1, outer: 2 }),
]

const EYES = {
  at: [
    [-2, -14],
    [32, -14],
  ],
  size: 13,
} as const

const gape = (a: number, b: number): Shape =>
  disc(8, 28, a, b, NIGHT, { light: 0.4, outer: 2.6 })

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
          points: [-10, -8, 10, -8, 14, 6, 0, 18, -14, 6],
          colors: [GOLD],
          isSharp: true,
          cut: (x) => (x < 0 ? 0 : 1),
        },
      ],
    },
    bob: {
      at: [0, MIDDLE],
      glass: [
        {
          points: ellipse(0, 0, 77, 77, 32),
          colors: [BRASS, "#d08a2e", GOLD],
          cut: fan(0, 0, 14),
          inner: 3.4,
          outer: 7,
        },
        {
          points: ellipse(0, 0, 61, 61, 28),
          colors: [SKY, "#2f3a9a", "#4a4ad0"],
          cut: fan(20, 0, 9, [40]),
          light: 0.85,
          outer: 5,
        },
      ],
    },
    starA: { on: "bob", at: [-42, -20], glass: star(10) },
    starB: { on: "bob", at: [-46, 14], glass: star(7) },
    starC: { on: "bob", at: [-28, 40], glass: star(8) },
    // The moon sits loose in there, and rocks.
    moon: {
      on: "bob",
      late: 0.45,
      points: Math.PI / 2,
      hops: 0.15,
      looks: {
        idle: moon(MOON, 0.95),
        windup: moon("#fff0b0", 1.35),
        strike: moon("#fff0b0", 1.35),
        rest: moon("#d8d0c0", 0.8),
      },
    },
    eyes: {
      on: "moon",
      looks: {
        idle: eyes(EYES, "shut"),
        windup: eyes(EYES, "wide"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "dazed"),
      },
    },
    mouth: {
      on: "moon",
      looks: {
        idle: [gape(5, 4)],
        windup: [gape(9, 11)],
        strike: [gape(13, 14), disc(9, 36, 7, 5, "#ff5a5a", { outer: 1.6 })],
        rest: [
          {
            points: [
              -8, 28, 0, 22, 8, 30, 16, 22, 24, 28, 23, 33, 16, 28, 8, 36, 0,
              28, -7, 33,
            ],
            colors: [NIGHT],
            light: 0.4,
            outer: 2,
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
        bob: { wide: 0.07, tall: 0.07 },
        moon: { turn: -0.2 },
        eyes: { y: -4 },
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
          (mood === "idle" ? breath * 0.06 : 0) +
          reel * 0.3 -
          (mood === "strike" ? ahead * 0.02 : 0),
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
  splinters: [BRASS, SKY, MOON, GOLD, "#ffffff"],
}
