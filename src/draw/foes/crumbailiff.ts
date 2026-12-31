import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const CRUST = "#e8a24a"
const DARK_CRUST = "#c47a34"
const PALE_CRUST = "#ffd08a"
const BAIZE = "#2f8f7a"
const DARK_BAIZE = "#1f6a68"
const GOLD = "#ffd45a"
const WOOD = "#d8a468"

const foot: Glass = [
  {
    points: [-13, 0, -13, -20, 8, -20, 11, -10, 22, -6, 22, 1],
    colors: ["#7a4632"],
  },
]

/** The lid sticks out over the wall, and is pinched all the way round. */
const crimps: Shape[] = [-52, -26, 0, 26, 52].map((x, i) =>
  disc(x, -78, 17, 13, i % 2 ? CRUST : PALE_CRUST, { light: 1.05, outer: 4 }),
)

const pinAcross: Glass = [
  {
    points: [-60, -5, 60, -5, 60, 5, -60, 5],
    colors: ["#8a4a30"],
    isSharp: true,
    outer: 4.5,
  },
  {
    points: [-42, -13, 42, -13, 45, 0, 42, 13, -42, 13, -45, 0],
    colors: [WOOD, "#f0c48a"],
    light: 1.08,
    cut: (x) => Math.floor((x + 45) / 23),
  },
]

const EYES = {
  at: [
    [2, -48],
    [32, -48],
  ],
  size: 13,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(20, -14, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
]

/** A pork pie in the hat of an office that nobody gave it. */
export const crumbailiff: FoeGlass = {
  scale: 0.6,
  parts: {
    farFoot: { at: [-26, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    farArm: {
      at: [44, -56],
      glass: [
        {
          points: limb([-8, 0, 10, 8, 24, 6], [8, 7, 7]),
          colors: [DARK_CRUST],
        },
      ],
    },
    pie: {
      at: [0, -12],
      hops: 0.3,
      glass: [
        {
          points: [-56, -72, -50, -8, -34, 4, 0, 7, 34, 4, 50, -8, 56, -72],
          colors: [CRUST, DARK_CRUST, "#dc9440"],
          cut: (x, y) => Math.floor((x + 60) / 30) + (y > -30 ? 5 : 0),
        },
        ...crimps,
      ],
    },
    eyes: {
      on: "pie",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "tired"),
        "rest lost": eyes(EYES, "wide"),
      },
    },
    mouth: {
      on: "pie",
      looks: {
        idle: mouth(5, 3),
        windup: mouth(9, 6),
        strike: mouth(12, 10),
        rest: mouth(7, 8),
        "rest lost": mouth(13, 14),
      },
    },
    // It is worth more to it than the hat.
    moustache: {
      on: "pie",
      at: [20, -28],
      late: 0.3,
      points: 1.6,
      glass: [
        {
          points: [0, -7, 16, -8, 34, 2, 40, -8, 38, 10, 20, 12, 0, 4],
          colors: ["#8a4a30"],
          outer: 3.4,
        },
        {
          points: [0, -7, -14, -8, -28, 2, -34, -7, -32, 10, -16, 12, 0, 4],
          colors: ["#7a3f2a"],
          outer: 3.4,
        },
      ],
    },
    hat: {
      on: "pie",
      at: [2, -84],
      late: 0.3,
      hops: 0.5,
      glass: [
        {
          points: [
            -48, 4, -66, -20, -34, -20, -20, -44, 18, -46, 32, -22, 64, -24, 48,
            4, 0, 9,
          ],
          colors: [BAIZE, DARK_BAIZE],
          cut: (x, y) => (y < -20 ? 0 : 3) + (x < -8 ? 0 : x < 22 ? 1 : 2),
        },
        disc(4, -14, 12, 12, GOLD, { light: 1.3, outer: 3.6 }),
      ],
    },
    // Its pin lies across its shoulder, and is gone while it rolls.
    pin: { on: "pie", at: [34, -34], glass: pinAcross },
    nearArm: {
      on: "pie",
      at: [-30, -40],
      late: 0.12,
      points: 0.6,
      glass: [
        {
          points: limb([-4, -4, 10, 14, 30, 16], [9, 8, 9]),
          colors: [CRUST],
          outer: 5,
        },
      ],
    },
  },
  poses: {
    idle: { pose: { pin: { turn: -0.62, x: -8, y: -4 } } },
    // It bends down with the pin behind it, like somebody at a skittle alley.
    windup: {
      pose: {
        pie: { turn: -0.2, x: -8, tall: -0.08, wide: 0.06 },
        hat: { turn: 0.1, y: 3 },
        pin: { x: -52, y: 22, turn: 0.24 },
        nearArm: { turn: 0.7 },
        farArm: { x: -30, y: 10 },
      },
      steps: 38,
      ease: creep,
    },
    strike: {
      pose: {
        pie: { turn: 0.16, x: 4 },
        hat: { turn: -0.12 },
        pin: { wide: -1, tall: -1 },
        nearArm: { turn: -0.9 },
        farArm: { turn: 0.3 },
      },
      steps: 6,
      ease: overshoot,
    },
    rest: {
      pose: {
        pie: { turn: 0.06, tall: -0.12, wide: 0.08 },
        hat: { turn: 0.16, y: 4 },
        pin: { x: -14, y: 30, turn: 0.04 },
        nearArm: { turn: 0.4 },
      },
      steps: 10,
      ease: easeOut,
    },
    // Both arms in the air, and off it runs.
    "rest lost": {
      pose: {
        pie: { turn: 0.16, tall: 0.06 },
        hat: { y: -10, turn: -0.2 },
        pin: { wide: -1, tall: -1 },
        nearArm: { turn: -2.1, x: -8 },
        farArm: { turn: -1.6 },
        moustache: { y: -4 },
      },
      steps: 5,
    },
  },
  stirs({ foe: { mood, attack, moodSteps }, time, walked }) {
    const isLost = attack === "lost"
    const step = Math.sin(walked / (isLost ? 9 : 8))
    const sway = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    const wail = isLost ? Math.sin(moodSteps * 0.5) : 0
    return {
      all: { y: isLost ? -Math.abs(step) * 7 : 0 },
      farFoot: { turn: step * 0.5 },
      nearFoot: { turn: -step * 0.5 },
      pie: { turn: (isCalm ? sway * 0.025 : 0) + wail * 0.07 },
      // It taps with the pin, as one does who waits for somebody to try.
      pin: { turn: isCalm ? Math.max(0, Math.sin(time * 0.12)) * 0.12 : 0 },
      nearArm: { turn: wail * 0.4 },
      farArm: { turn: -wail * 0.4 },
      moustache: { turn: isCalm ? sway * 0.05 : 0 },
    }
  },
  splinters: [CRUST, PALE_CRUST, BAIZE, GOLD, "#ff9a9a"],
}
