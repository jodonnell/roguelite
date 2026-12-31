import { fan } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const BRONZE = ["#d9923a", "#c47a30", "#e8a848"]
const GOLD = "#ffcf4a"
const VERDIGRIS = "#2fb0a0"
const RED = "#f05a3c"
const DEEP_RED = "#c8344a"
const PINK = "#ff9ab0"
const CREAM = "#fff0c4"
const LEAD = { outer: 6.5 }

/** The same from the other side. */
const mirrored = (glass: Glass): Glass =>
  glass.map(({ points, cut, ...rest }) => ({
    ...rest,
    points: points.map((value, i) => (i % 2 ? value : -value)),
    ...(cut && { cut: (x: number, y: number) => cut(-x, y) }),
  }))

/** Which stave of the bell a place is in. It is narrower at the top. */
const stave = (x: number, y: number) => {
  const half = 78 + (y + 184) * 0.42
  return Math.floor(((x / half + 1) / 2) * 6)
}
const course = (y: number) => (y < -132 ? 0 : y < -70 ? 1 : 2)

const bell: Glass = [
  {
    points: [
      -156, 4, -134, -28, -116, -92, -96, -144, -44, -177, 0, -184, 44, -177,
      96, -144, 116, -92, 134, -28, 156, 4, 0, 10,
    ],
    colors: BRONZE,
    cut: (x, y) => course(y) * 10 + stave(x, y),
    inner: 3.6,
    outer: 8,
  },
  {
    // Rain has turned one band of it green.
    points: [-121, -78, 0, -72, 121, -78, 126, -52, 0, -45, -126, -52],
    colors: [VERDIGRIS, "#3fc8b0", "#23909a"],
    cut: (x) => Math.floor((x + 130) / 37),
    outer: 5,
  },
  ...[-93, -31, 31, 93].map((x) =>
    disc(x, -61 + Math.abs(x) * -0.03, 8, 8, GOLD, { light: 1.3, outer: 2.6 }),
  ),
  {
    points: [-92, -122, -76, -146, -54, -158, -66, -140, -80, -112, -88, -94],
    colors: ["#fff3c8"],
    light: 1.45,
    outer: 2,
  },
  {
    points: [-166, -14, 0, -7, 166, -14, 170, 9, 0, 17, -170, 9],
    colors: [GOLD, "#ffb93a", "#ffe08a"],
    light: 1.05,
    cut: (x) => Math.floor((x + 170) / 38),
    ...LEAD,
  },
]

const crack = (
  points: Shape["points"],
  color: string,
  light: number,
): Glass => [{ points, colors: [color], light, isSharp: true, outer: 3 }]
const GREAT_CRACK = [
  26, -180, 38, -150, 20, -128, 48, -100, 26, -72, 46, -42, 38, -8, 30, -38, 10,
  -70, 32, -100, 6, -126, 24, -150,
]
const LEFT_CRACK = [
  -44, -172, -52, -140, -34, -118, -58, -88, -48, -54, -42, -86, -20, -118, -38,
  -140,
]
const RIGHT_CRACK = [
  92, -140, 74, -116, 90, -92, 70, -66, 82, -20, 88, -64, 104, -94, 88, -116,
]

/** Light comes out of the cracks when it is about to do something. */
const cracks = (points: Shape["points"]) => ({
  idle: crack(points, NIGHT, 0.4),
  windup: crack(points, "#ff9a3a", 1.8),
  strike: crack(points, "#fff0a0", 1.8),
})

const leg: Glass = [
  {
    points: [
      -4, -10, 22, -30, 42, -24, 50, 14, 58, 50, 44, 50, 34, 18, 26, -4, 6, 12,
    ],
    colors: [DEEP_RED, "#a82a48"],
    cut: (_, y) => (y < 0 ? 0 : 1),
    ...LEAD,
  },
]

const arm: Glass = [
  {
    points: limb([-6, 0, 24, -4, 54, 0], [14, 17, 14]),
    colors: [DEEP_RED],
    cut: (x) => (x < 22 ? 0 : 1),
    ...LEAD,
  },
]

/** The palm, and the jaw that doesn't move. */
const claw: Glass = [
  ...[60, 78].map((x, i) => ({
    points: [x, 10 + i * 4, x + 8, -6 + i * 4, x + 15, 13 + i * 4],
    colors: [CREAM],
    isSharp: true,
    outer: 3,
  })),
  {
    points: [
      -12, 0, 6, -28, 34, -38, 56, -20, 58, 4, 88, 14, 112, 8, 96, 32, 56, 42,
      14, 34,
    ],
    colors: [RED, "#ff7048", "#e04a3c"],
    cut: (x, y) => (x < 26 ? 0 : x < 64 ? 1 : 2) + (y < 2 ? 0 : 3),
    ...LEAD,
  },
  disc(20, -4, 9, 9, GOLD, { light: 1.2, outer: 3 }),
]
const pincer: Glass = [
  ...[26, 44].map((x) => ({
    points: [x, 2, x + 7, 16, x + 15, 1],
    colors: [CREAM],
    isSharp: true,
    outer: 3,
  })),
  {
    points: [-8, 8, -8, -18, 16, -38, 52, -36, 78, -8, 70, 6, 44, -4, 16, 8],
    colors: ["#ff7048", RED],
    cut: (x) => Math.floor((x + 8) / 30),
    ...LEAD,
  },
]

/** One of its two eyes: the first is behind the other. */
const eye = (which: 0 | 1) => {
  const size = 19
  const look = (stare: Parameters<typeof eyes>[1]): Glass => {
    const both = eyes(
      {
        at: [
          [0, 0],
          [0, 0],
        ],
        size,
      },
      stare,
    )
    const half = both.length / 2
    return both.slice(which * half, (which + 1) * half)
  }
  return {
    idle: look("calm"),
    windup: look("angry"),
    "windup toll": look("wide"),
    strike: look("angry"),
    rest: look("tired"),
    "rest scuttle": look("dazed"),
  }
}

const stalk: Glass = [
  {
    points: limb([0, 8, 2, -18, 0, -46], [10, 8, 9]),
    colors: [RED],
    cut: (_, y) => Math.floor(y / 20),
    outer: 5,
  },
]

const FRONT_LEGS = [28, 62, 98]
const BACK_LEGS = [-28, -62, -98]
const legParts = (at: readonly number[], name: string, glass: Glass) =>
  Object.fromEntries(
    at.map((x, i) => [`${name}${i}`, { at: [x, -50], glass } as const]),
  )
const allLegs = (
  of: (i: number, way: 1 | -1) => { turn?: number; y?: number },
) =>
  Object.fromEntries(
    [0, 1, 2].flatMap((i) => [
      [`front${i}`, of(i, 1)],
      [`back${i}`, of(i, -1)],
    ]),
  )

/** An old crab that lives in a cracked bell, and tolls it for whoever comes. */
export const tollcrab: FoeGlass = {
  scale: 0.57,
  scatters: 2.4,
  parts: {
    ...legParts(BACK_LEGS, "back", mirrored(leg)),
    ...legParts(FRONT_LEGS, "front", leg),
    body: { at: [0, -58] },
    // What nobody is to see: its soft back, curled up in the bell.
    curl: {
      on: "body",
      at: [0, -14],
      glass: [
        {
          points: [
            -96, 10, -100, -40, -78, -96, -20, -122, 42, -114, 88, -72, 98, -20,
            94, 10,
          ],
          colors: [PINK, "#f07a9a", "#ffb8c0"],
          cut: fan(14, -52, 9, [26, 62]),
          light: 1.05,
          ...LEAD,
        },
      ],
    },
    bell: { on: "body", at: [0, -34], hops: 0.2 },
    clapper: {
      on: "bell",
      at: [-34, -20],
      isBehind: true,
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [-5, 0, 5, 0, 6, 34, -6, 34],
          colors: [GOLD],
          isSharp: true,
        },
        disc(0, 42, 19, 18, "#ff6a5a", {
          cut: (x) => (x < 0 ? 0 : 1),
          light: 1.1,
        }),
      ],
    },
    inside: {
      on: "bell",
      isBehind: true,
      looks: {
        idle: [
          {
            points: ellipse(0, 0, 156, 20),
            colors: ["#3a1c60"],
            light: 0.5,
            cut: (x) => Math.floor((x + 160) / 64),
          },
        ],
        "windup toll": [
          {
            points: ellipse(0, 0, 156, 24),
            colors: ["#ff8a2e", "#ff6a24"],
            light: 1.5,
            cut: (x) => Math.floor((x + 160) / 64),
          },
        ],
      },
    },
    crown: {
      on: "bell",
      at: [0, -176],
      hops: 0.5,
      late: 0.1,
      glass: [
        {
          points: [
            -26, 8, -32, -18, -18, -42, 0, -49, 18, -42, 32, -18, 26, 8, 12, 8,
            16, -16, 9, -28, 0, -31, -9, -28, -16, -16, -12, 8,
          ],
          colors: [GOLD, "#ffb93a"],
          cut: (x) => (x < 0 ? 0 : 1),
          ...LEAD,
        },
      ],
    },
    // The rope that it was once rung by.
    rope: {
      on: "crown",
      at: [0, -34],
      late: 0.35,
      bends: [3.1, 2.4, 1.9, 1.7, 1.6, 1.6],
      glass: [
        {
          points: [
            0, -7, 40, -8, 90, -8, 140, -8, 150, -14, 182, -16, 172, -6, 190, 0,
            172, 6, 182, 16, 150, 14, 140, 8, 90, 8, 40, 8, 0, 7,
          ],
          colors: ["#e0385a", CREAM],
          isSharp: true,
          cut: (x, y) => (x > 146 ? 90 : Math.floor((x + y * 0.8 + 20) / 17)),
          outer: 5,
          inner: 2.6,
        },
      ],
    },
    dome: { on: "bell", glass: bell },
    crack: { on: "bell", looks: cracks(GREAT_CRACK) },
    leftCrack: { on: "bell", looks: cracks(LEFT_CRACK) },
    rightCrack: { on: "bell", looks: cracks(RIGHT_CRACK) },
    backArm: { on: "body", at: [-92, -16], late: 0.06, glass: mirrored(arm) },
    backClaw: {
      on: "backArm",
      at: [-54, 0],
      late: 0.1,
      glass: mirrored(claw),
    },
    backPincer: {
      on: "backClaw",
      at: [-32, -18],
      isBehind: true,
      glass: mirrored(pincer),
    },
    shell: {
      on: "body",
      glass: [
        {
          points: [
            -148, -4, -122, -30, -56, -40, 0, -43, 56, -40, 122, -30, 148, -4,
            116, 28, 50, 40, -50, 40, -116, 28,
          ],
          colors: [RED, "#ff7048", DEEP_RED],
          cut: fan(30, -10, 11, [44]),
          inner: 3.6,
          outer: 7.5,
        },
        ...(
          [
            [-92, -8, 9],
            [-62, 10, 7],
            [-108, 10, 6],
          ] as const
        ).map(([x, y, r]) =>
          disc(x, y, r, r, "#ffc23a", { light: 1.2, outer: 2.6 }),
        ),
      ],
    },
    mouth: {
      on: "body",
      at: [76, 16],
      looks: {
        idle: [
          {
            points: [-34, -6, 0, 2, 36, -8, 30, 6, 0, 13, -28, 6],
            colors: ["#5a1450"],
            light: 0.5,
            outer: 4,
          },
        ],
        windup: [
          {
            points: [-36, -10, 0, -4, 38, -12, 32, 10, 0, 17, -30, 10],
            colors: ["#ffffff"],
            light: 1.1,
            outer: 4,
            cut: (x, y) => Math.floor((x + 40) / 13) + (y < 3 ? 0 : 20),
          },
        ],
        strike: [
          {
            points: [-36, -14, 0, -10, 38, -16, 34, 12, 0, 24, -30, 14],
            colors: ["#5a1450"],
            light: 0.5,
            outer: 4,
          },
          disc(4, 12, 18, 7, "#ff6a7a", { outer: 2 }),
        ],
      },
    },
    farStalk: { on: "body", at: [56, -26], late: 0.45, glass: stalk },
    farEye: { on: "farStalk", at: [0, -56], blinks: true, looks: eye(0) },
    nearStalk: { on: "body", at: [100, -22], late: 0.45, glass: stalk },
    nearEye: { on: "nearStalk", at: [0, -56], blinks: true, looks: eye(1) },
    frontArm: { on: "body", at: [96, -14], late: 0.06, glass: arm },
    frontClaw: { on: "frontArm", at: [54, 0], late: 0.1, glass: claw },
    frontPincer: {
      on: "frontClaw",
      at: [32, -18],
      isBehind: true,
      glass: pincer,
    },
  },
  poses: {
    idle: {
      pose: {
        frontArm: { turn: -0.4, wide: -0.25 },
        frontClaw: { turn: -0.75 },
        backArm: { turn: 0.4, wide: -0.25 },
        backClaw: { turn: 0.75 },
      },
      steps: 20,
    },
    // It heaves its house up, as high as it can.
    "windup toll": {
      pose: {
        body: { y: 16 },
        curl: { tall: 0.1 },
        bell: { y: -40, turn: -0.04, tall: -0.07 },
        clapper: { y: 6 },
        farStalk: { turn: -0.35 },
        nearStalk: { turn: -0.2 },
        frontArm: { turn: -0.2, wide: -0.2 },
        frontClaw: { turn: -0.75 },
        frontPincer: { turn: -0.4 },
        backArm: { turn: 0.2, wide: -0.2 },
        backClaw: { turn: 0.75 },
        backPincer: { turn: 0.4 },
        ...allLegs(() => ({ y: 0 })),
      },
      steps: 50,
      ease: creep,
    },
    "strike toll": {
      pose: {
        body: { y: 14, tall: -0.12, wide: 0.06 },
        bell: { y: 10, wide: 0.07, tall: -0.08 },
        farStalk: { turn: -0.8 },
        nearStalk: { turn: 0.7 },
        frontArm: { turn: 0.1, wide: -0.6 },
        frontClaw: { turn: -0.7 },
        backArm: { turn: -0.1, wide: -0.6 },
        backClaw: { turn: 0.7 },
        ...allLegs((_, way) => ({ turn: way * -0.3, y: 8 })),
      },
      steps: 2,
    },
    "rest toll": {
      pose: {
        body: { y: 10 },
        bell: { y: 6, turn: 0.05 },
        farStalk: { turn: 0.5 },
        nearStalk: { turn: 0.65 },
        frontArm: { turn: -0.2, wide: -0.6 },
        frontClaw: { turn: -0.35 },
        backArm: { turn: 0.2, wide: -0.6 },
        backClaw: { turn: 0.35 },
        ...allLegs((_, way) => ({ turn: way * -0.2, y: 6 })),
      },
      steps: 16,
      ease: easeOut,
    },
    // It leans back, with both claws out ahead of it.
    "windup scuttle": {
      pose: {
        all: { x: -36, turn: -0.02 },
        body: { y: 4 },
        bell: { turn: -0.06, x: 4 },
        farStalk: { turn: 0.3 },
        nearStalk: { turn: 0.4 },
        frontArm: { turn: -0.3, wide: 0 },
        frontClaw: { turn: -0.25, wide: 0, tall: 0.12 },
        frontPincer: { turn: -0.75 },
        backArm: { turn: 1.1, x: 40 },
        backClaw: { turn: 0.9 },
        backPincer: { turn: 0.6 },
        ...allLegs((_, way) => ({ turn: way * 0.12 })),
      },
      steps: 42,
      ease: creep,
    },
    "strike scuttle": {
      pose: {
        all: { x: -40, turn: 0.02 },
        body: { x: 4 },
        bell: { turn: 0.04, x: 6 },
        farStalk: { turn: -0.4 },
        nearStalk: { turn: -0.3 },
        frontArm: { turn: -0.05, wide: 0 },
        frontClaw: { turn: -0.15, wide: -0.05, tall: 0.12 },
        frontPincer: { turn: -0.5 },
        backArm: { turn: 1, x: 40 },
        backClaw: { turn: 0.7 },
      },
      steps: 5,
    },
    // It ran into a wall, and its house came down over its ears.
    "rest scuttle": {
      pose: {
        body: { y: 14 },
        bell: { y: 22, turn: 0.09, x: 4 },
        farStalk: { turn: -0.55 },
        nearStalk: { turn: 0.75 },
        frontArm: { turn: -0.3, wide: -0.5 },
        frontClaw: { turn: -0.35 },
        frontPincer: { turn: -0.3 },
        backArm: { turn: 0.3, wide: -0.5 },
        backClaw: { turn: 0.35 },
        ...allLegs((_, way) => ({ turn: way * -0.42, y: 12 })),
      },
      steps: 9,
      ease: easeOut,
    },
    // Both claws go up over the bell, open, to break bits off it.
    "windup peal": {
      pose: {
        body: { y: -4 },
        bell: { tall: -0.05, y: 6 },
        farStalk: { turn: -0.25 },
        nearStalk: { turn: 0.15 },
        frontArm: { turn: -1.25, wide: 0.1 },
        frontClaw: { turn: -0.35, wide: 0.15, tall: 0.15 },
        frontPincer: { turn: -0.7 },
        backArm: { turn: 1.25, wide: 0.1 },
        backClaw: { turn: 0.35, wide: 0.15, tall: 0.15 },
        backPincer: { turn: 0.7 },
      },
      steps: 46,
      ease: creep,
    },
    "strike peal": {
      pose: {
        body: { y: 8 },
        bell: { tall: -0.1, wide: 0.06, y: 6 },
        farStalk: { turn: -0.5 },
        nearStalk: { turn: 0.5 },
        frontArm: { turn: -1.1, wide: 0 },
        frontClaw: { turn: -1.5 },
        backArm: { turn: 1.1, wide: 0 },
        backClaw: { turn: 1.5 },
      },
      steps: 3,
    },
    "rest peal": {
      pose: {
        body: { y: 8 },
        bell: { turn: -0.04, y: 4 },
        farStalk: { turn: 0.35 },
        nearStalk: { turn: 0.5 },
        frontArm: { turn: -0.2, wide: -0.55 },
        frontClaw: { turn: -0.35 },
        frontPincer: { turn: -0.2 },
        backArm: { turn: 0.2, wide: -0.55 },
        backClaw: { turn: 0.35 },
        backPincer: { turn: 0.2 },
        ...allLegs((_, way) => ({ turn: way * -0.1, y: 4 })),
      },
      steps: 16,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, attack, moodSteps, health }, time, walked }) {
    const pace = walked / (mood === "strike" ? 26 : 13)
    const breath = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    const isRunning = mood === "strike" && attack === "scuttle"
    /** Its claws go click, click, and then nothing for a while. */
    const click = (at: number) => {
      const when = (time + at) % 96
      return isCalm && when < 24
        ? -Math.abs(Math.sin((when * Math.PI) / 12))
        : 0
    }
    const snap =
      isRunning || (mood === "windup" && attack === "scuttle")
        ? Math.abs(Math.sin(moodSteps * 0.4)) * 0.5
        : 0
    /** The bell still rings for a while after a blow on it. */
    const ringing =
      mood === "strike" || mood === "rest"
        ? Math.sin(moodSteps * 0.85) * 0.05 * Math.exp(-moodSteps / 16)
        : 0
    /** One claw beats on the bell, and then the other. */
    const beat = (when: number) =>
      mood === "strike" && attack === "peal"
        ? Math.max(0, Math.sin(moodSteps * 0.42 + when)) * 0.55
        : 0
    const strain = mood === "windup" ? Math.sin(time * 1.3) * 0.012 : 0
    const reel = mood === "rest" ? Math.sin(time * 0.12) * 0.14 : 0
    /** One more crack when it is down to half, and another near its end. */
    const opened = (from: number) => (health < from ? 0 : -1)
    return {
      body: {
        y: isCalm ? -Math.abs(Math.sin(pace)) * 5 + breath * 2 : breath * 2,
        turn: isRunning ? Math.sin(pace * 2) * 0.025 : 0,
      },
      bell: { turn: ringing + strain + Math.sin(pace) * 0.02 },
      curl: { tall: breath * 0.02 },
      leftCrack: { wide: opened(170), tall: opened(170) },
      rightCrack: { wide: opened(85), tall: opened(85) },
      farStalk: { turn: Math.sin(time * 0.045) * 0.1 + reel },
      nearStalk: { turn: Math.sin(time * 0.051 + 1) * 0.1 - reel },
      frontArm: { turn: breath * 0.05 + beat(0) },
      backArm: { turn: -Math.sin(time * 0.06 + 1) * 0.05 - beat(Math.PI) },
      frontPincer: { turn: click(0) * 0.45 + snap - 0.12 },
      backPincer: { turn: -click(50) * 0.45 - snap + 0.12 },
      ...allLegs((i, way) => {
        const step = pace + i * 2.1 + (way > 0 ? 0 : 1)
        const isUp = isCalm || isRunning
        return {
          turn: isUp ? Math.sin(step) * (isRunning ? 0.2 : 0.1) : 0,
          y: isUp ? Math.min(0, Math.cos(step)) * (isRunning ? 14 : 7) : 0,
        }
      }),
    }
  },
  splinters: [BRONZE[0], GOLD, RED, VERDIGRIS, BRONZE[2], PINK],
}
