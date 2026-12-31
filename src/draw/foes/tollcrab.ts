import { fan } from "../glass/cuts"
import { type Gem, gem } from "../glass/jewel"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { RAGE, type Stare, stare } from "../glass/stares"
import { HOLLOW, lit, RAMPS } from "../glass/stones"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

const BRONZE: Gem = {
  ramp: RAMPS.brass,
  heart: [10, -96, 84, 0.5],
  spark: [-50, -128],
  bevel: 9,
}
const LIP: Gem = { ramp: RAMPS.brass, light: 0.52, bevel: 6 }
/** Rain has turned one band of it green. */
const GREEN: Gem = { ramp: RAMPS.verdigris, light: 0.5, bevel: 5 }
const GOLD: Gem = { ramp: RAMPS.gold, bevel: 5, isPlain: true }
const STUD: Gem = { ramp: RAMPS.gold, style: "dome", light: 0.6, isPlain: true }
const CORAL: Gem = { ramp: RAMPS.opal, heart: [30, -20, 80, 0.5], bevel: 8 }
const LIMB: Gem = { ramp: RAMPS.opal, light: 0.3, bevel: 6 }
const CLAW: Gem = { ramp: RAMPS.opal, heart: [30, -4, 44, 0.45], bevel: 8 }
const TOOTH: Gem = { ramp: RAMPS.pearl, light: 0.7, bevel: 3, isPlain: true }
const SOFT: Gem = { ramp: RAMPS.petal, light: 0.5, bevel: 7 }

const mirroredStone = ({ heart, ...stone }: Gem): Gem =>
  heart ? { ...stone, heart: [-heart[0], heart[1], heart[2], heart[3]] } : stone

/** The same from the other side. */
const mirrored = (glass: Glass): Glass =>
  glass.map(({ points, cut, gem: stone, ...rest }) => ({
    ...rest,
    ...(stone && { gem: mirroredStone(stone) }),
    points: points.map((value, i) => (i % 2 ? value : -value)),
    ...(cut && { cut: (x: number, y: number) => cut(-x, y) }),
  }))

/** One great pane in the middle of the bell, and narrow ones at its sides. */
const stave = (x: number, y: number) => {
  const across = x / (78 + (y + 184) * 0.42)
  return across < -0.6 ? 0 : across < 0.5 ? 1 : 2
}

const bell: Glass = [
  gem(
    [
      -156, 4, -134, -28, -116, -92, -96, -144, -44, -177, 0, -184, 44, -177,
      96, -144, 116, -92, 134, -28, 156, 4, 0, 10,
    ],
    BRONZE,
    {
      cut: (x, y) =>
        y < -140 + (x / 24) ** 2 * 0.5
          ? 9
          : stave(x, y) + (y < -60 ? 0 : 10 + Math.floor((x + 170) / 57)),
      inner: 4,
      outer: 8,
    },
  ),
  gem([-121, -78, 0, -72, 121, -78, 126, -52, 0, -45, -126, -52], GREEN, {
    cut: (x) => Math.floor((x + 124) / 62),
    outer: 5,
  }),
  ...[-93, -31, 31, 93].map((x) =>
    gem(ellipse(x, -61 + Math.abs(x) * -0.03, 9, 9, 14), STUD, { outer: 3 }),
  ),
  gem([-166, -14, 0, -7, 166, -14, 170, 9, 0, 17, -170, 9], LIP, {
    cut: (x) => Math.floor((x + 170) / 38),
    outer: 6.5,
  }),
]

const crack = (points: Shape["points"], stone: Gem): Glass => [
  gem(points, stone, { isSharp: true, outer: 3 }),
]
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
  idle: crack(points, { ...HOLLOW, isPlain: true }),
  windup: crack(points, lit(RAMPS.amber, 0.6)),
  strike: crack(points, lit(RAMPS.amber, 1)),
})

const leg: Glass = [
  gem(
    [-4, -10, 22, -30, 42, -24, 50, 14, 58, 50, 44, 50, 34, 18, 26, -4, 6, 12],
    LIMB,
    { cut: (_, y) => (y < 0 ? 0 : 1), outer: 6.5 },
  ),
]

const arm: Glass = [
  gem(limb([-6, 0, 24, -4, 54, 0], [14, 17, 14]), LIMB, {
    cut: (x) => (x < 22 ? 0 : 1),
    outer: 6.5,
  }),
]

/** The palm, and the jaw that doesn't move. */
const claw: Glass = [
  ...[60, 78].map((x, i) =>
    gem([x, 10 + i * 4, x + 8, -6 + i * 4, x + 15, 13 + i * 4], TOOTH, {
      isSharp: true,
      outer: 3,
    }),
  ),
  // One great stone, and a tip.
  gem(
    [
      -12, 0, 6, -28, 34, -38, 56, -20, 58, 4, 88, 14, 112, 8, 96, 32, 56, 42,
      14, 34,
    ],
    CLAW,
    { cut: (x, y) => (x - y * 0.4 < 60 ? 0 : 1), outer: 6.5 },
  ),
  gem(ellipse(18, -2, 9, 9, 14), STUD, { outer: 3 }),
]
const pincer: Glass = [
  ...[26, 44].map((x) =>
    gem([x, 2, x + 7, 16, x + 15, 1], TOOTH, { isSharp: true, outer: 3 }),
  ),
  gem([-8, 8, -8, -18, 16, -38, 52, -36, 78, -8, 70, 6, 44, -4, 16, 8], CLAW, {
    cut: (x) => (x < 46 ? 0 : 1),
    outer: 6.5,
  }),
]

/** A black ball with a light in it. */
const eye = () => {
  const look = (mood: Stare): Glass => [
    gem(ellipse(0, 0, 20, 21, 16), HOLLOW, { outer: 6 }),
    ...stare({ at: [[4, 0]], across: 13, down: 14, rage: RAGE }, mood),
  ]
  return {
    idle: look("calm"),
    windup: look("fierce"),
    "windup toll": look("wide"),
    strike: look("fierce"),
    rest: look("tired"),
    "rest scuttle": look("dazed"),
  }
}

const stalk: Glass = [
  gem(limb([0, 8, 2, -18, 0, -46], [10, 8, 9]), CLAW, {
    cut: (_, y) => Math.floor(y / 20),
    outer: 5,
  }),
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
        gem(
          [
            -96, 10, -100, -40, -78, -96, -20, -122, 42, -114, 88, -72, 98, -20,
            94, 10,
          ],
          SOFT,
          { cut: fan(14, -52, 9, [26, 62]), outer: 6.5 },
        ),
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
        gem([-5, 0, 5, 0, 6, 34, -6, 34], GOLD, { isSharp: true }),
        gem(ellipse(0, 42, 19, 18, 14), STUD),
      ],
    },
    inside: {
      on: "bell",
      isBehind: true,
      looks: {
        idle: [
          gem(ellipse(0, 0, 156, 20), HOLLOW, {
            cut: (x) => Math.floor((x + 160) / 64),
          }),
        ],
        "windup toll": [
          gem(ellipse(0, 0, 156, 24), lit(RAMPS.amber, 0.62), {
            cut: (x) => Math.floor((x + 160) / 64),
          }),
        ],
      },
    },
    crown: {
      on: "bell",
      at: [0, -176],
      hops: 0.5,
      late: 0.1,
      glass: [
        gem(
          [
            -26, 8, -32, -18, -18, -42, 0, -49, 18, -42, 32, -18, 26, 8, 12, 8,
            16, -16, 9, -28, 0, -31, -9, -28, -16, -16, -12, 8,
          ],
          GOLD,
          { outer: 6.5 },
        ),
      ],
    },
    // The rope that it was once rung by.
    rope: {
      on: "crown",
      at: [0, -34],
      late: 0.35,
      bends: [3.1, 2.4, 1.9, 1.7, 1.6, 1.6],
      glass: [
        gem(
          [
            0, -7, 40, -8, 90, -8, 140, -8, 150, -14, 182, -16, 172, -6, 190, 0,
            172, 6, 182, 16, 150, 14, 140, 8, 90, 8, 40, 8, 0, 7,
          ],
          GREEN,
          {
            isSharp: true,
            cut: (x, y) => (x > 146 ? 90 : Math.floor((x + y * 0.8 + 20) / 17)),
            outer: 5,
            inner: 2.6,
          },
        ),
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
        gem(
          [
            -148, -4, -122, -30, -56, -40, 0, -43, 56, -40, 122, -30, 148, -4,
            116, 28, 50, 40, -50, 40, -116, 28,
          ],
          CORAL,
          {
            // A great plate on top, and small ones along its edge.
            cut: (x, y) =>
              y > 12 - (x / 60) ** 2 * 3.4
                ? 10 + Math.floor((x + 160) / 36)
                : x < -44 - y * 0.5
                  ? 0
                  : 1,
            inner: 3.8,
            outer: 7.5,
          },
        ),
        ...(
          [
            [-88, -10, 9],
            [-64, -14, 6.5],
            [-107, -3, 6],
          ] as const
        ).map(([x, y, r]) => gem(ellipse(x, y, r, r, 14), STUD, { outer: 3 })),
      ],
    },
    mouth: {
      on: "body",
      at: [76, 16],
      looks: {
        idle: [
          gem([-34, -6, 0, 2, 36, -8, 30, 6, 0, 13, -28, 6], HOLLOW, {
            outer: 4,
          }),
        ],
        windup: [
          gem([-36, -10, 0, -4, 38, -12, 32, 10, 0, 17, -30, 10], TOOTH, {
            outer: 4,
            cut: (x, y) => Math.floor((x + 40) / 13) + (y < 3 ? 0 : 20),
          }),
        ],
        strike: [
          gem([-36, -14, 0, -10, 38, -16, 34, 12, 0, 24, -30, 14], HOLLOW, {
            outer: 4,
          }),
          gem(ellipse(4, 12, 18, 7, 14), CLAW, { outer: 2 }),
        ],
      },
    },
    farStalk: { on: "body", at: [56, -26], late: 0.45, glass: stalk },
    farEye: { on: "farStalk", at: [0, -56], blinks: true, looks: eye() },
    nearStalk: { on: "body", at: [100, -22], late: 0.45, glass: stalk },
    nearEye: { on: "nearStalk", at: [0, -56], blinks: true, looks: eye() },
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
      steps: 26,
      ease: overshoot,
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
        frontArm: { turn: 0.1, wide: -0.6 },
        frontClaw: { turn: 0 },
        backArm: { turn: -0.1, wide: -0.6 },
        backClaw: { turn: 0 },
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
      steps: 18,
      ease: overshoot,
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
        frontArm: { turn: 0, wide: -0.55 },
        frontClaw: { turn: -0.1 },
        frontPincer: { turn: -0.3 },
        backArm: { turn: 0, wide: -0.55 },
        backClaw: { turn: 0.1 },
        ...allLegs((_, way) => ({ turn: way * -0.42, y: 12 })),
      },
      steps: 9,
      ease: overshoot,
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
      steps: 20,
      ease: overshoot,
    },
    "strike peal": {
      pose: {
        body: { y: 8 },
        bell: { tall: -0.1, wide: 0.06, y: 6 },
        farStalk: { turn: -0.5 },
        nearStalk: { turn: 0.5 },
        frontArm: { turn: -1.75, wide: 0.35 },
        frontClaw: { turn: -1.35 },
        backArm: { turn: 1.75, wide: 0.35 },
        backClaw: { turn: 1.35 },
      },
      steps: 3,
    },
    "rest peal": {
      pose: {
        body: { y: 8 },
        bell: { turn: -0.04, y: 4 },
        farStalk: { turn: 0.35 },
        nearStalk: { turn: 0.5 },
        frontArm: { turn: 0.1, wide: -0.55 },
        frontClaw: { turn: 0 },
        frontPincer: { turn: -0.2 },
        backArm: { turn: -0.1, wide: -0.55 },
        backClaw: { turn: 0 },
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
      frontArm: { turn: breath * 0.05 },
      backArm: { turn: -Math.sin(time * 0.06 + 1) * 0.05 },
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
  splinters: ["#f3c238", "#ffd35a", "#ff8222", "#58d8b8", "#bd8418", "#f3c4ff"],
}
