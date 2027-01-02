import {
  along,
  alongLines,
  between,
  line,
  spot,
  round,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const STONE = "#8ea4dc"
const STONE_DEEP = "#3a2c82"
const STONE_HIGH = "#e2f0ff"
const HORN = "#c8cce8"
const HORN_DEEP = "#5a4a96"
const HORN_HIGH = "#ffffff"
const MOSS = "#7cc05a"
const MOSS_DEEP = "#1e5a62"
const MOSS_HIGH = "#e4f88a"
const NIGHT = "#1a1040"
const JOINT = "#3c3484"

const stone = { deep: STONE_DEEP, high: STONE_HIGH }

/** A pillar with a foot, from 0, 0 down. */
const pillar = (wide: number, light: number): Glass => [
  {
    points: [
      -wide,
      -14,
      wide,
      -14,
      wide - 3,
      20,
      wide - 1,
      42,
      wide + 5,
      46,
      wide + 6,
      60,
      -wide - 5,
      60,
      -wide - 4,
      46,
      -wide + 1,
      42,
      -wide + 2,
      20,
    ],
    colors: [STONE],
    isSharp: true,
    light,
    outer: 6,
    painted: {
      ...stone,
      round: 14,
      strokes: [
        line([-wide, 44, wide, 44], 4, { paint: JOINT, width: [4] }),
        line([-wide + 2, 20, wide - 2, 20], 3, { paint: JOINT, strength: 0.6 }),
        wash([-wide, -4, wide, -4], 16, 0.55),
      ],
    },
  },
]

const EYES = {
  at: [
    [-6, 2],
    [21, 7],
  ],
  size: 11,
  color: "#ffc63a",
  high: "#fffbd0",
  dark: NIGHT,
} as const

/** It goes up, and far back over its shoulders, with air under it. */
const CURL = [4, 4, 0, -24, -22, -47, -56, -56, -88, -45, -106, -20]
const horn: Glass = [
  {
    points: limb(CURL, [17, 17, 16, 14, 10, 4]),
    colors: [HORN],
    light: 1.3,
    outer: 7,
    painted: {
      deep: HORN_DEEP,
      high: HORN_HIGH,
      round: 15,
      strokes: along(CURL, 8, (x, y, way, i) => {
        const half = 17 - i * 1.3
        const [right, down] = [-Math.sin(way) * half, Math.cos(way) * half]
        return line([x - right, y - down, x + right, y + down], 4, {
          paint: HORN_DEEP,
          strength: 0.75,
        })
      }),
    },
  },
]

/** Where it stands on its hind legs, and turns as it rears. */
const HIP = [-54, -60] as const

/** A goat of the same stone as the wall that it held up. */
export const buttress: FoeGlass = {
  scale: 1.17,
  trick: ["beard"],
  // It is of stone.
  gives: 0.3,
  parts: {
    farHind: { at: [HIP[0] + 18, HIP[1]], glass: pillar(14, 0.82) },
    trunk: { at: HIP, late: 0.02, points: 0 },
    farFront: { on: "trunk", at: [66, 0], glass: pillar(14, 0.82) },
    nearHind: { at: [HIP[0] - 8, HIP[1]], glass: pillar(18, 1.02) },
    tail: {
      on: "trunk",
      at: [-27, -38],
      late: 0.4,
      points: -2.4,
      isBehind: true,
      glass: [
        {
          points: [10, 10, -6, 4, -16, -16, -2, -14, 12, -6],
          colors: [STONE],
          painted: stone,
        },
      ],
    },
    body: {
      on: "trunk",
      glass: [
        {
          // High at the shoulder, and under its belly the arch that it was.
          points: [
            -32, 12, -38, -20, -30, -44, 0, -52, 42, -62, 78, -72, 106, -54,
            106, -14, 92, 14, 62, 10, 46, -12, 26, -20, 8, -10, 0, 12,
          ],
          colors: [STONE],
          light: 1.1,
          outer: 7.5,
          inner: 3.6,
          cut: alongLines([40, -100, 36, -60, 46, -30, 44, 20]),
          painted: {
            ...stone,
            round: 34,
            hatch: 0.1,
            strokes: [
              // It was built in rows, as walls are.
              line([-34, -18, -4, -24, 32, -36], 3.4, {
                paint: JOINT,
                strength: 0.6,
              }),
              line([46, -42, 76, -44, 104, -38], 3.4, {
                paint: JOINT,
                strength: 0.6,
              }),
              line([-6, -24, -3, 0], 3, { paint: JOINT, strength: 0.5 }),
              line([76, -44, 74, -8], 3, { paint: JOINT, strength: 0.5 }),
              wash([80, -66, 92, -44, 94, -14], 20, 0.35),
            ],
          },
        },
      ],
    },
    moss: {
      on: "body",
      glass: [
        {
          points: [
            -30, -44, 0, -54, 42, -65, 72, -75, 84, -70, 74, -58, 66, -63, 58,
            -47, 46, -55, 34, -40, 24, -48, 10, -32, 0, -42, -14, -28, -22, -38,
          ],
          colors: [MOSS],
          light: 1.1,
          outer: 5,
          painted: { deep: MOSS_DEEP, high: MOSS_HIGH, round: 12 },
        },
      ],
    },
    nearFront: { on: "trunk", at: [84, 0], glass: pillar(18, 1.06) },
    head: {
      nods: 0.02,
      on: "trunk",
      at: [104, -42],
      late: 0.05,
      glass: [
        {
          points: [
            -20, -24, 8, -32, 28, -20, 38, 12, 42, 36, 30, 46, 12, 40, -4, 24,
            -20, 12,
          ],
          colors: [STONE],
          light: 1.24,
          outer: 7,
          painted: {
            ...stone,
            round: 22,
            strokes: [
              line([18, 36, 28, 37, 38, 31], 3.6),
              spot(round(34, 22, 2.8, 3.4), JOINT),
              wash([-16, 4, -2, 20, 10, 34], 12, 0.35),
            ],
          },
        },
      ],
    },
    beard: {
      on: "head",
      at: [16, 38],
      late: 0.6,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-13, -8, 15, -8, 12, 12, -4, 34, -10, 14],
          colors: [MOSS],
          painted: {
            deep: MOSS_DEEP,
            high: MOSS_HIGH,
            strokes: between(
              [-8, -6, -6, 12, -4, 28],
              [10, -6, 6, 12, -2, 28],
              3,
              (points) => line(points, 2.6, { paint: MOSS_DEEP }),
            ),
          },
        },
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: lamps(EYES, "tired"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "dazed"),
      },
    },
    horn: { on: "head", at: [2, -22], glass: horn },
  },
  poses: {
    idle: { pose: {} },
    // All of that weight goes up on two legs.
    windup: {
      pose: {
        trunk: { turn: -0.52, x: 12, y: -2 },
        head: { turn: 0.5, x: -6 },
        nearFront: { turn: -0.75, tall: -0.12 },
        farFront: { turn: -1.15, tall: -0.12 },
      },
      steps: 42,
      ease: creep,
    },
    strike: {
      pose: {
        trunk: { turn: 0.1, y: 4 },
        head: { turn: 0.55, y: 16 },
        nearFront: { turn: -0.24, tall: -0.18 },
        farFront: { turn: 0.1, tall: -0.18 },
      },
      steps: 8,
      ease: (part) => part * part,
    },
    // On its knees, with its horns in the slates.
    rest: {
      pose: {
        trunk: { turn: 0.16, y: 6 },
        head: { turn: 0.66, y: 28, x: -14 },
        nearFront: { turn: -0.5, tall: -0.34 },
        farFront: { turn: 0.25, tall: -0.3 },
      },
      steps: 6,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    const pace = walked / 15
    const isWalking = mood === "idle"
    const step = isWalking ? Math.sin(pace) : 0
    // It pulls, rests, and pulls again.
    const pull =
      mood === "rest" && moodSteps > 24
        ? Math.max(0, Math.sin(moodSteps * 0.16)) ** 2
        : 0
    const paw = mood === "windup" ? Math.sin(moodSteps * 0.35) * 0.22 : 0
    return {
      trunk: {
        // Its weight goes from one side to the other.
        turn: step * 0.022 - pull * 0.06,
        y: isWalking ? -Math.abs(step) * 2.5 : 0,
      },
      body: { tall: Math.sin(time * 0.04) * 0.012 },
      head: {
        turn: Math.sin(time * 0.035) * 0.05 - step * 0.05 - pull * 0.16,
      },
      nearHind: { turn: step * 0.26 },
      farHind: { turn: -step * 0.26 },
      nearFront: { turn: -step * 0.26 + paw },
      farFront: { turn: step * 0.26 - paw },
    }
  },
  glow: { color: "#4a5ab0", floor: "#a8c0ff" },
  splinters: [STONE, STONE_HIGH, HORN, MOSS, JOINT],
}
