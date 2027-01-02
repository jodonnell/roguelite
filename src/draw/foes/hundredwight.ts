import { heftOf, OVER_STEPS } from "@/src/sim/foes/hundredwightHeft"
import { speedUp } from "@/src/sim/foes/hundredwightFlights"
import type { Foe } from "@/src/sim/foes/foe"
import {
  along,
  alongLines,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { ounce } from "../ounces"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

const IRON = "#5a6cc0"
const IRON_LIGHT = "#7488d8"
const IRON_DEEP = "#2c1a6a"
const IRON_HIGH = "#c4dcff"
const BRASS = "#e8a02e"
const BRASS_DEEP = "#8a2f4c"
const BRASS_HIGH = "#fff0a0"
const MOON = "#ffe27a"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 7 }
/** Its parts are drawn larger than he is. */
const SCALE = 0.8

const brass = (strokes: readonly Stroke[] = [], round = 9) => ({
  deep: BRASS_DEEP,
  high: BRASS_HIGH,
  round,
  strokes,
})

/** What he hangs by, if anything would hold him. */
const handle: Glass = [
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
const chain: Glass = Array.from({ length: LINKS }, (_, i): Shape[] => {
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

const RIM = [-93, -58, -48, -53, 0, -52, 48, -53, 93, -58]
const SHOULDER = [-78, -170, -38, -165, 0, -164, 38, -165, 78, -170]

/** One great weight of iron, with a rim of brass that is worn by the pan. */
const body: Glass = [
  {
    points: [
      -92, -36, -99, -58, -87, -140, -74, -182, -44, -197, 44, -197, 74, -182,
      87, -140, 99, -58, 92, -36, 50, -29, -50, -29,
    ],
    colors: [IRON, BRASS, IRON_LIGHT],
    light: 1.12,
    cut: alongLines(RIM, SHOULDER),
    inner: 4,
    ...LEAD,
    painted: {
      deep: IRON_DEEP,
      high: IRON_HIGH,
      round: 40,
      hatch: 0.14,
      strokes: [
        // Blows of the hammer that he was made with, and of all that came after.
        ...[
          [-66, -128, 7],
          [-74, -92, 5],
          [70, -84, 6],
          [-52, -150, 4],
        ].map(([x, y, r]) =>
          line(ring(x, y, r, r * 0.8, 0.3, 3), 2.6, { strength: 0.6 }),
        ),
        ...along(RIM, 9, (x, y) =>
          spot(round(x, y + 13, 3.6), "ink", { strength: 0.7 }),
        ),
        wash([-84, -74, 0, -66, 84, -74], 12, 0.4),
        line([-60, -188, -20, -191, 30, -191], 4, { paint: "light" }),
      ],
    },
  },
]

/** He was cast for the moon, and wears it where others have a heart. */
const crescent: Glass = [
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

const leg: Glass = [
  {
    points: [-15, -12, 15, -12, 17, 16, 27, 24, 28, 36, -18, 36, -17, 16],
    colors: [IRON],
    ...LEAD,
    painted: {
      deep: IRON_DEEP,
      high: IRON_HIGH,
      strokes: [
        line([-14, 12, 2, 16, 18, 13], 3),
        wash([-10, 30, 20, 30], 5, 0.4),
      ],
    },
  },
]

const arm: Glass = [
  {
    points: limb([0, -4, 1, 22, 0, 48], [15, 13, 12]),
    colors: [IRON],
    ...LEAD,
    painted: {
      deep: IRON_DEEP,
      high: IRON_HIGH,
      strokes: [line([-10, 14, 0, 17, 11, 14], 2.6)],
    },
  },
  {
    points: round(0, 0, 15),
    colors: [BRASS],
    outer: 5,
    painted: brass([spot(round(0, 0, 4), "ink")]),
  },
]
/** Large hands that have held on for a very long time. */
const fore: Glass = [
  {
    points: limb([0, 0, 0, 18, 0, 34], [11, 11, 13]),
    colors: [IRON_LIGHT],
    ...LEAD,
    painted: { deep: IRON_DEEP, high: IRON_HIGH },
  },
  {
    points: [
      -17, 34, -20, 48, -15, 62, -2, 67, 13, 64, 21, 52, 18, 36, 8, 30, -8, 30,
    ],
    colors: [BRASS],
    light: 1.15,
    ...LEAD,
    painted: brass(
      [
        line([-9, 63, -8, 54, -9, 47], 3),
        line([1, 65, 2, 55, 1, 47], 3),
        line([11, 62, 11, 53, 10, 46], 3),
        wash([-14, 40, 14, 40], 5, 0.35),
      ],
      12,
    ),
  },
]

/** A brow that hangs as heavily as the rest of him. */
const brow: Glass = [
  {
    points: [
      -56, 8, -58, -6, -40, -17, 0, -20, 42, -17, 58, -7, 57, 7, 34, 3, 0, 8,
      -34, 4,
    ],
    colors: ["#4656ac"],
    light: 1.05,
    outer: 6,
    painted: {
      deep: IRON_DEEP,
      high: IRON_HIGH,
      round: 10,
      strokes: [line([-46, -5, 0, -10, 46, -6], 3, { paint: "light" })],
    },
  },
]

const mouths = {
  /** The corners hang. */
  sad: [line([-19, 6, -9, -3, 9, -3, 19, 6], 6)],
  grit: [
    line([-22, 2, 0, -3, 22, 2], 6.5),
    line([-9, -5, -9, 6], 3),
    line([7, -5, 7, 6], 3),
  ],
  round: [spot(round(0, 1, 9, 11), "ink")],
  /** For a moment, nothing pulls him down. */
  glad: [line([-17, -5, -8, 4, 8, 4, 17, -5], 6)],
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

const eyesIn = (look: Look, isHot = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 25,
        y: 0,
        size: 13,
        color: isHot ? "#ff4a24" : "#ffc23a",
        high: isHot ? "#ffc070" : "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  )

/** Moonlight has been in him all the time. */
const crackOf = (points: readonly number[]): Glass => [
  {
    points: limb(points, [2, 6, 4, 6, 1.5]),
    colors: [MOON],
    light: 1.7,
    outer: 3,
    isSharp: true,
    painted: { deep: "#e8a0d0", high: "#fffbe0", relief: 0.4 },
  },
]

/** What his ring leaves in the air, as it goes round and round. */
const sweep: Glass = [
  {
    // Only the half of it that is before him.
    points: [
      ...ring(0, -4, 306, 36, -0.12, Math.PI + 0.12),
      ...ring(0, -10, 290, 22, Math.PI + 0.1, -0.1),
    ],
    colors: ["#ff7a3a"],
    light: 1.5,
    outer: 0,
    painted: {
      deep: "#ff3a14",
      high: "#ffe0a0",
      relief: 0.3,
      strokes: [line(ring(0, -6, 296, 30, 0.3, 2.8), 5, { paint: "#ffe8b0" })],
    },
  },
]

/** The boards that he has gone through, before his belly. */
const HOLE = [-122, -104, -66, -40, 4, 44, 72, 108, 124]
const splinters: Glass = HOLE.slice(1).map((right, i) => {
  const left = HOLE[i]
  const [high, lean] = [[38, 30, 46, 24, 40, 28, 48, 34][i], i < 4 ? -12 : 12]
  return {
    points: [left, 6, left + 4 + lean, -high * 0.6, (left + right) / 2 + lean, -high, right, 6], // prettier-ignore
    colors: [i % 2 ? "#7a4a8a" : "#94609c"],
    light: 0.95,
    outer: 5,
    isSharp: true,
    painted: { deep: "#34184e", high: "#d8a8d0", round: 6 },
  }
})

const arms = (near: number, far = near, nearFore = 0, farFore = nearFore) => ({
  nearArm: { turn: -near },
  farArm: { turn: far },
  nearFore: { turn: -nearFore },
  farFore: { turn: farFore },
})
/** He holds on to both chains, as he always has. */
const HOLDS = arms(2.35, 2.35, 0.75)
/** How much larger his ring is in his hand, as large as when it rolls. */
const GROWN = 0.75
const HANGS_DOWN = arms(0.18, 0.18, -0.1)

/** The middle of him, about which he turns over in the air. */
const MIDDLE = -112
const turned = (turn: number) => ({
  turn,
  x: Math.sin(turn) * MIDDLE * SCALE,
  y: (MIDDLE - Math.cos(turn) * MIDDLE) * SCALE,
})
/** On his head he is a little lower, as his ring lies down beside it. */
const LIES = 13
/** So deep he goes into the floor. */
const SINKS = 50

/** So long he takes to tip over, slowly at first. */
const TIPS_STEPS = 16

/** How far he has turned over: 0 on his feet, and 1 on his head. */
const overNow = (foe: Foe): number => {
  if (foe.attack === "over") {
    const left = (OVER_STEPS - foe.moodSteps) / 9
    // Blows tip him over where he is. From a throw he comes down on his back.
    const gone = heftOf(foe).height > 0 ? 1 : (foe.moodSteps / TIPS_STEPS) ** 2
    return Math.max(0, Math.min(1, left, gone))
  }
  if (foe.attack !== "thrown") return 0
  const { height } = heftOf(foe)
  const speed = speedUp(height)
  const part = Math.max(0, Math.min(1, (foe.vy + speed) / (2 * speed)))
  return part * part * (3 - 2 * part)
}

/**
 * The counterweight of the moon. It fell from its line one night, and nobody has come
 * to look for it. It weighs a hundred of whatever there is.
 */
export const hundredwight: FoeGlass = {
  scale: SCALE,
  scatters: 2.4,
  gives: 0.7,
  glow: { color: MOON, floor: "#ffd890" },
  // He is awake already if he has something to show.
  acts: (foe) => {
    const { idea } = heftOf(foe)
    return foe.attack === "wake" && idea ? `shows ${idea}` : foe.attack
  },
  parts: {
    farLeg: {
      isLost: true,
      at: [-42, -36],
      late: 0.16,
      points: Math.PI / 2,
      glass: leg,
    },
    nearLeg: {
      isLost: true,
      at: [40, -36],
      late: 0.16,
      points: Math.PI / 2,
      glass: leg,
    },
    handle: { isLost: true, at: [0, -215], glass: handle },
    chain: {
      isLost: true,
      on: "handle",
      at: [24, 6],
      late: 0.55,
      hangs: true,
      glass: chain,
    },
    body: { isLost: true, glass: body },
    crescent: {
      isLost: true,
      on: "body",
      at: [0, -90],
      hops: 0.1,
      glass: crescent,
    },
    /** The little one that has come home. It is behind his hands, and before his heart. */
    hugged: {
      isLost: true,
      on: "body",
      at: [0, -78],
      hops: 0.2,
      glass: ounce("calm"),
    },
    firstCrack: {
      isLost: true,
      on: "body",
      glass: crackOf([-84, -150, -58, -140, -62, -118, -38, -104, -42, -88]),
    },
    secondCrack: {
      isLost: true,
      on: "body",
      glass: crackOf([88, -112, 62, -104, 66, -84, 42, -72, 40, -60]),
    },
    mouth: {
      isLost: true,
      on: "body",
      at: [10, -133],
      looks: {
        idle: mouth(mouths.sad),
        "idle home": mouth(mouths.glad),
        "idle shows bowls": mouth(mouths.glad),
        "idle shows plumb": mouth(mouths.glad),
        "idle crack": mouth(mouths.round),
        windup: mouth(mouths.grit),
        "windup hang": mouth(mouths.round),
        strike: mouth(mouths.grit),
        "strike hang": mouth(mouths.glad),
        rest: mouth(mouths.sad),
        "rest thrown": mouth(mouths.round),
        "rest spent": mouth(mouths.round),
        "rest stuck": mouth(mouths.round),
        "rest hugs": mouth(mouths.glad),
      },
    },
    eyes: {
      isLost: true,
      on: "body",
      at: [10, -157],
      blinks: true,
      looks: {
        idle: eyesIn("tired"),
        "idle home": eyesIn("calm"),
        "idle shows bowls": eyesIn("sly"),
        "idle shows plumb": eyesIn("calm"),
        "idle wake": eyesIn("shut"),
        "idle crack": eyesIn("wide"),
        windup: eyesIn("angry", true),
        "windup hang": eyesIn("wide", true),
        strike: eyesIn("angry", true),
        "strike hang": eyesIn("calm"),
        rest: eyesIn("tired"),
        "rest thrown": eyesIn("wide"),
        "rest over": eyesIn("dazed"),
        "rest spent": eyesIn("tired"),
        "rest stuck": eyesIn("wide"),
        "rest hugs": eyesIn("shut"),
      },
    },
    brow: { isLost: true, on: "body", at: [10, -174], glass: brow },
    firstOunce: {
      isLost: true,
      at: [-60, -208],
      hops: 0.5,
      glass: ounce("wide"),
    },
    secondOunce: {
      isLost: true,
      at: [62, -206],
      hops: 0.7,
      glass: ounce("calm"),
    },
    farArm: {
      isLost: true,
      at: [-86, -150],
      late: 0.12,
      points: Math.PI / 2,
      glass: arm,
    },
    farFore: {
      isLost: true,
      on: "farArm",
      at: [0, 46],
      late: 0.16,
      points: Math.PI / 2,
      glass: fore,
    },
    nearArm: {
      isLost: true,
      at: [86, -150],
      late: 0.12,
      points: Math.PI / 2,
      glass: arm,
    },
    nearFore: {
      isLost: true,
      on: "nearArm",
      at: [0, 46],
      late: 0.16,
      points: Math.PI / 2,
      glass: fore,
    },
    sweep: {
      isLost: true,
      at: [0, -76],
      light: "#ff4a24",
      shine: 0.5,
      glass: sweep,
    },
    hole: { isLost: true, glass: splinters },
  },
  // Nothing of him flies about: `moonrise.ts` shows where he goes.
  poses: {
    idle: { pose: { ...HOLDS, brow: { y: 3 } }, steps: 14 },
    // He sits there with his hands in his lap, and has given up on it.
    "idle wake": {
      pose: {
        ...arms(-0.35, -0.35, -0.5),
        all: { tall: -0.05 },
        brow: { y: 9 },
      },
    },
    // He has forgotten how it is to hang, and remembers it.
    "idle home": {
      pose: { ...arms(2.85, 2.85, 0.25), brow: { y: -8 } },
      steps: 20,
    },
    // He turns his ring on one finger, and thinks that nobody has seen that before.
    "idle shows bowls": {
      pose: {
        nearArm: { turn: -2.55 },
        nearFore: { turn: 0.1 },
        farArm: { turn: 0.75 },
        farFore: { turn: -1.3 },
        handle: { x: 128, y: -78 },
        all: { turn: -0.05 },
        brow: { y: -5 },
      },
    },
    // One hand is on the line, and the other shows who is on the end of it.
    "idle shows plumb": {
      pose: {
        nearArm: { turn: -2.95 },
        nearFore: { turn: 0.1 },
        farArm: { turn: 1.9 },
        farFore: { turn: 0.5 },
        all: { turn: -0.04 },
        brow: { y: -7 },
        eyes: { y: -3 },
      },
    },
    "idle crack": {
      pose: { ...arms(2.7, 2.7, -0.7), brow: { y: -8 }, all: { tall: 0.04 } },
      steps: 8,
    },
    // He goes down on his knees, and all that he has goes with him.
    "windup heave": {
      pose: {
        ...arms(-0.25, -0.25, 0.5),
        all: { tall: -0.24, wide: 0.1 },
        brow: { y: 6 },
        handle: { y: 6 },
      },
      steps: 24,
      ease: creep,
    },
    "strike heave": {
      pose: {
        ...arms(2.6, 2.6, 0.4),
        all: { tall: 0.1, wide: -0.05 },
        nearLeg: { turn: 0.2, tall: 0.15 },
        farLeg: { turn: -0.2, tall: 0.15 },
      },
      steps: 7,
    },
    "windup ounces": {
      pose: {
        nearArm: { turn: -2.9 },
        nearFore: { turn: -0.5 },
        farArm: { turn: 2.1 },
        farFore: { turn: 0.8 },
        all: { turn: -0.12 },
        brow: { y: -3 },
      },
      steps: 18,
      ease: creep,
    },
    "strike ounces": {
      pose: {
        nearArm: { turn: -2.5 },
        farArm: { turn: 2.3 },
        farFore: { turn: 0.8 },
        all: { turn: 0.05 },
      },
      steps: 6,
    },
    // Both hands go to the ring on his head.
    "windup whirl": {
      pose: {
        ...arms(2.55, 2.55, -1.1),
        handle: { y: -16 },
        all: { tall: 0.03 },
        brow: { y: 4 },
      },
      steps: 20,
      ease: creep,
    },
    "strike whirl": {
      pose: { ...arms(0.35, 0.35, 0.2), brow: { y: 5 } },
      steps: 6,
    },
    // He swings it far back, and is all wind-up for a moment.
    "windup bowl": {
      pose: {
        farArm: { turn: 1.25 },
        farFore: { turn: 0.35 },
        nearArm: { turn: -1.2 },
        nearFore: { turn: -0.5 },
        handle: { x: -196, y: 92 },
        all: { turn: 0.16, tall: -0.12, wide: 0.04 },
        brow: { y: 4 },
      },
      steps: 22,
      ease: creep,
    },
    "strike bowl": {
      pose: {
        farArm: { turn: -0.9 },
        farFore: { turn: -0.5 },
        nearArm: { turn: -1.9 },
        nearFore: { turn: -0.2 },
        all: { turn: 0.2, tall: -0.1 },
        brow: { y: 3 },
      },
      steps: 6,
    },
    // He hangs with all of him on the line, to pull Plumb along.
    "windup plumb": {
      pose: {
        nearArm: { turn: -2.95 },
        nearFore: { turn: 0.1 },
        farArm: { turn: 0.5 },
        farFore: { turn: -0.9 },
        all: { turn: -0.13, tall: 0.05 },
        brow: { y: -4 },
        eyes: { y: -3 },
      },
      steps: 14,
      ease: creep,
    },
    "strike plumb": {
      pose: {
        nearArm: { turn: -2.95 },
        nearFore: { turn: 0.1 },
        farArm: { turn: 1.4 },
        farFore: { turn: 0.6 },
        all: { tall: 0.07 },
        brow: { y: 5 },
      },
      steps: 6,
    },
    "windup leap": {
      pose: {
        ...arms(-0.5, 0.9, -0.2),
        all: { turn: 0.13, tall: -0.2, wide: 0.06 },
        brow: { y: 4 },
      },
      steps: 20,
      ease: creep,
    },
    "strike leap": {
      pose: {
        ...arms(2.2, 2.5, 0.5),
        all: { turn: 0.16, tall: 0.07 },
        nearLeg: { turn: 0.5 },
        farLeg: { turn: 0.4 },
      },
      steps: 7,
    },
    // He looks up at the hook, and then he can't help it.
    "windup hang": {
      pose: {
        ...arms(2.9, 2.9, 0.1),
        all: { tall: 0.05, turn: -0.05 },
        brow: { y: -9 },
        eyes: { y: -4 },
      },
      steps: 20,
      ease: creep,
    },
    "strike hang": {
      pose: {
        ...arms(2.85, 2.85, 0.25),
        brow: { y: -7 },
        nearLeg: { turn: 0.15, tall: 0.1 },
        farLeg: { turn: -0.15, tall: 0.1 },
      },
      steps: 8,
    },
    rest: {
      pose: { ...HANGS_DOWN, all: { tall: -0.07 }, brow: { y: 5 } },
      steps: 14,
      ease: easeOut,
    },
    "rest thrown": {
      pose: {
        ...arms(2.1, 2.1, 0.9),
        brow: { y: -9 },
        nearLeg: { turn: -0.4 },
        farLeg: { turn: 0.4 },
      },
      steps: 6,
    },
    // Everything else can wait.
    "rest hugs": {
      pose: {
        ...arms(-0.1, -0.1, -1.75),
        all: { tall: -0.06, wide: 0.02 },
        brow: { y: -4 },
      },
      steps: 9,
      ease: easeOut,
    },
    // Bent over, with both hands on his knees.
    "rest spent": {
      pose: {
        ...arms(0.42, 0.42, -0.75),
        all: { tall: -0.13, wide: 0.05, turn: 0.07 },
        brow: { y: 7 },
        mouth: { tall: 0.25 },
      },
      steps: 16,
      ease: easeOut,
    },
    // In the floor up to his belly, and his arms look for something to hold on to.
    "rest stuck": {
      pose: {
        ...arms(1.95, 1.95, 0.7),
        brow: { y: -8 },
        nearLeg: { wide: -1, tall: -1 },
        farLeg: { wide: -1, tall: -1 },
      },
      steps: 4,
    },
    "rest over": {
      pose: {
        ...arms(2.5, 2.5, 0.35),
        brow: { y: -3 },
        nearLeg: { turn: -0.3 },
        farLeg: { turn: 0.3 },
      },
      steps: 8,
    },
  },
  stirs({ foe, time }) {
    const { attack, mood, moodSteps, cracks } = foe
    const isOver = attack === "over" || attack === "thrown"
    const part = overNow(foe)
    const kick = isOver ? Math.sin(time / 3.1) * 0.42 * part : 0
    const breath = Math.sin(time / 26)
    const shiver =
      attack === "crack" || (mood === "windup" && attack === "heave")
        ? Math.sin(time * 1.9) * 2.4
        : 0
    const isWhirling = attack === "whirl" && mood === "strike"
    const round = moodSteps * 0.42
    const isLaden = cracks === 1
    const { isBare, idea, rocks } = heftOf(foe)
    const isTwirling = attack === "wake" && idea === "bowls"
    const grown = isTwirling
      ? GROWN
      : attack === "bowl" && mood === "windup"
        ? GROWN * Math.min(1, moodSteps / 14)
        : 0
    /** It turns about its finger, and is never seen from its edge alone. */
    const twirl = 0.62 + 0.38 * Math.cos(time * 0.13)
    const all = turned(Math.PI * part)
    const isHugging = attack === "hugs"
    /** He rocks the little one, or sways because he can't help it. */
    const isSpent = attack === "spent"
    const isStuck = attack === "stuck"
    const pant = isSpent ? Math.sin(time / 7) : 0
    const flail = isStuck ? Math.sin(time / 4) * 0.35 : 0
    // The nearer he is to tipping over, the further he rocks on his feet.
    const rocking = isOver ? 0 : Math.sin(time / 7) * 0.17 * rocks ** 1.5
    const sway = isHugging
      ? Math.sin(time / 9) * 0.05
      : rocking + (isStuck ? Math.sin(time / 8) * 0.05 : 0)
    return {
      all: {
        ...all,
        x: all.x + shiver,
        y: all.y + LIES * part + (isStuck ? SINKS : 0),
        turn: all.turn + sway,
        tall: pant * 0.035,
      },
      hugged: { wide: isHugging ? 0.35 : -1, tall: isHugging ? 0.35 : 0 },
      body: { tall: breath * 0.008 },
      handle: isWhirling
        ? { x: Math.cos(round) * 276, y: 142 + Math.sin(round) * 20 }
        : isBare
          ? { wide: -1, tall: -1 }
          : isTwirling
            ? { wide: (1 + grown) * twirl - 1, tall: grown }
            : grown
              ? { wide: grown, tall: grown }
              : { x: 24 * part, y: 30 * part, turn: 1.2 * part },
      sweep: isWhirling
        ? { wide: Math.min(0, moodSteps / 5 - 1) }
        : { wide: -1 },
      hole: isStuck ? { y: -SINKS / SCALE } : { wide: -1, tall: -1 },
      nearArm: { turn: -flail },
      farArm: { turn: -flail },
      nearLeg: { turn: kick },
      farLeg: { turn: -Math.sin(time / 3.1 + 1.4) * 0.42 * part },
      firstCrack: { wide: cracks > 0 ? 0 : -1 },
      secondCrack: { wide: cracks > 1 ? 0 : -1 },
      firstOunce: {
        wide: isLaden ? 0 : -1,
        turn: Math.sin(time / 9) * 0.1,
      },
      secondOunce: {
        wide: isLaden ? 0 : -1,
        turn: Math.sin(time / 7 + 2) * 0.12,
      },
      crescent: {
        wide: Math.sin(time / 34) * 0.03 * (cracks + 1),
        tall: Math.sin(time / 34) * 0.03 * (cracks + 1),
      },
    }
  },
  splinters: [IRON, IRON_LIGHT, BRASS, MOON, "#a8b8e8"],
}
