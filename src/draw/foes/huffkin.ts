import type { Foe } from "@/src/sim/foes/foe"
import { BUMP_EVERY, FLAT_STEPS } from "@/src/sim/foes/duet"
import { PUFFS, PUFFS_APART, PUMPS_APART } from "@/src/sim/foes/huffkin"
import { between, line, type Painted, ring, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const PLUM = "#a34ab4"
const OAK = "#d98a3a"
const BRASS = "#ffc640"
const TIN = "#a8cbe6"
const IRON = "#6a84c6"
const TEAL = "#2fa8a8"
const CREAM = "#fff0c4"
const LEAD = { outer: 5.5, inner: 2.6 }

const ofLeather: Painted = { deep: "#33106a", high: "#ff9ed0" }
const ofOak: Painted = { deep: "#5c2050", high: "#ffe6a0", round: 9, grain: 0 }
const ofBrass: Painted = { deep: "#a8452e", high: "#fff6c0", round: 8 }
const ofIron: Painted = { deep: "#2c2470", high: "#dff0ff", round: 10 }
const ofWool: Painted = { deep: "#a06a9a", high: "#fffbe4", round: 10 }

const SCALE = 0.68
/** How tall his leather is when he has just let out his breath. */
const LEATHER = 84
/** His height in the rules when he stands and is neither pressed nor lifted. */
const STANDING = 130

/** Leather in three folds, that goes up from its board. */
const leather: Glass = [
  {
    points: [
      -80, 4, -101, -13, -84, -28, -106, -42, -86, -57, -100, -71, -78, -86, 78,
      -86, 100, -71, 86, -57, 106, -42, 84, -28, 101, -13, 80, 4,
    ],
    colors: [PLUM],
    cut: (_, y) => Math.floor((y + 86) / 29),
    outer: 6.5,
    inner: 3,
    painted: {
      ...ofLeather,
      round: 26,
      hatch: 0.14,
      strokes: [
        // Each fold is dark where it goes in, and worn where it comes out.
        ...[-28, -57].map((y) =>
          wash([-96, y, 0, y + 8, 96, y], 13, 0.75, "#24084e"),
        ),
        ...[-14, -43, -72].map((y) =>
          wash([-70, y + 1, 0, y + 6, 84, y - 1], 5, 0.4, "#ffb0d8"),
        ),
        ...[-14, -43, -72].flatMap((y) =>
          between(
            [-84, y - 7, -88, y + 1, -82, y + 8],
            [-34, y - 5, -37, y + 3, -33, y + 10],
            4,
            (points) => line(points, 2.4, { strength: 0.55 }),
          ),
        ),
      ],
    },
  },
]

/** A board of old oak, with a brass stud wherever the leather is nailed to it. */
const board: Glass = [
  {
    points: [-92, -12, 0, -9, 92, -12, 106, 0, 92, 14, 0, 18, -92, 14, -106, 0],
    colors: [OAK],
    cut: (x) => (x < 30 ? 0 : 1),
    ...LEAD,
    painted: {
      ...ofOak,
      strokes: [
        line([-96, -2, -50, 1, -10, -2, 26, 1], 2.4, { strength: 0.6 }),
        line([-84, 8, -40, 10, 10, 11], 2, { strength: 0.5 }),
        line([38, -3, 66, 0, 98, -3], 2.4, { strength: 0.6 }),
        line([44, 9, 70, 9, 90, 7], 2, { strength: 0.5 }),
        ...[-72, -24, 72].map((x) => spot(ring(x, 3, 6), "ink")),
        ...[-72, -24, 72].map((x) => spot(ring(x + 0.5, 2, 4), "#ffdf7a")),
      ],
    },
  },
]

/** What presses the wind out of him. He thinks of it as a hat. */
const weight: Glass = [
  {
    points: [-12, -22, -16, -33, 0, -41, 16, -33, 12, -22, 6, -28, -6, -28],
    colors: [BRASS],
    outer: 4,
    painted: { ...ofBrass, round: 5 },
  },
  {
    points: [-46, 4, -30, -26, 30, -26, 46, 4],
    isSharp: true,
    colors: [IRON],
    ...LEAD,
    painted: {
      ...ofIron,
      hatch: 0.1,
      strokes: [
        line([-36, -3, 0, 0, 36, -3], 2.4, { strength: 0.6 }),
        wash([-22, -20, 0, -19, 24, -20], 4, 0.6, "light"),
      ],
    },
  },
]

const boot: Glass = [
  {
    points: [-15, -30, 13, -30, 15, -12, 32, -8, 34, 2, 0, 4, -17, 2, -17, -14],
    colors: [TEAL],
    ...LEAD,
    painted: {
      deep: "#123a70",
      high: "#a8f4d8",
      round: 11,
      strokes: [line([-15, -14, 0, -10, 13, -13], 2.6, { strength: 0.7 })],
    },
  },
]

const arm: Glass = [
  {
    points: limb([-3, 0, 6, 10, 9, 20], [10, 11, 9]),
    colors: [PLUM],
    ...LEAD,
    painted: { ...ofLeather, round: 8 },
  },
  disc(10, 30, 16, 15, CREAM, {
    ...LEAD,
    painted: {
      ...ofWool,
      strokes: [
        line([8, 45, 8, 38, 6, 33], 2.4, { strength: 0.7 }),
        line([16, 44, 16, 38, 14, 33], 2.4, { strength: 0.7 }),
      ],
    },
  }),
]

/** Out of this comes all that he has to say. */
const nozzle: Glass = [
  {
    points: [
      -11, -21, 14, -17, 40, -11, 52, -10, 60, -20, 72, -18, 74, 0, 72, 18, 60,
      20, 52, 10, 40, 11, 14, 17, -11, 21,
    ],
    colors: [BRASS],
    cut: (x) => (x < 52 ? 0 : 1),
    ...LEAD,
    painted: {
      ...ofBrass,
      round: 13,
      strokes: [
        line([13, -15, 17, 0, 13, 15], 3, { strength: 0.8 }),
        wash([20, -7, 46, -4], 4, 0.6, "light"),
        spot(ring(69, 0, 3, 11), "ink", { strength: 0.8 }),
      ],
    },
  },
]

/** Half of his moustache. */
const whisker = (way: 1 | -1): Glass => [
  {
    points: [0, -8, 20, -10, 40, 2, 54, -4, 50, 12, 32, 20, 12, 13, 0, 7].map(
      (value, i) => (i % 2 ? value : value * way),
    ),
    colors: [CREAM],
    light: 1.1,
    outer: 4.5,
    painted: {
      ...ofWool,
      strokes: between(
        [4, 0, 20, -4, 38, 7, 50, 3],
        [6, 5, 16, 9, 30, 14, 46, 8],
        3,
        (points) =>
          line(
            points.map((value, i) => (i % 2 ? value : value * way)),
            2.2,
            { strength: 0.6 },
          ),
      ),
    },
  },
]

const brow = (way: 1 | -1): Glass => [
  {
    points: [-22, 6, -18, -5, 0, -11, 20, -4, 22, 5, 0, 2].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [CREAM],
    light: 1.1,
    outer: 4,
    painted: { ...ofWool, round: 6 },
  },
]

const EYES = {
  at: [
    [-16, 0],
    [38, 0],
  ],
  size: 19,
} as const

const mouth = (wide: number, tall: number): Glass => [
  {
    points: ellipse(0, 0, wide, tall),
    colors: [NIGHT],
    light: 0.4,
    outer: 4,
  },
  disc(0, tall * 0.55, wide * 0.6, tall * 0.35, "#ff9ab0", { outer: 0 }),
]

/** What was left of her. It has a point at the end. */
const pipe: Glass = [
  {
    points: [-30, -112, 30, -112, 31, -44, 10, -2, -10, -2, -31, -44],
    isSharp: true,
    colors: [TIN],
    cut: (_, y) => (y < -44 ? 0 : 1),
    ...LEAD,
    painted: { deep: "#3a2c86", high: "#fff8dc", round: 20, grain: 1.57 },
  },
  {
    points: limb([-32, -46, 0, -42, 32, -46], [6, 6, 6]),
    colors: [BRASS],
    outer: 4,
    painted: { ...ofBrass, round: 5 },
  },
]

const tiara: Glass = [
  {
    points: [-26, 4, -32, -20, -15, -8, 0, -28, 15, -8, 32, -20, 26, 4, 0, 8],
    isSharp: true,
    colors: [BRASS],
    light: 1.2,
    outer: 4.5,
    painted: ofBrass,
  },
  disc(0, -8, 5, 6, "#aef8ea", { light: 1.4, outer: 2 }),
]

/** What he brings, once they have thought of something: a rope to skip with. */
const coil: Glass = [
  ...[-9, 0, 9].map((aside, i) => ({
    points: limb(
      ellipse(aside, 34 + i * 2, 24, 36, 14).concat(
        ellipse(aside, 34 + i * 2, 24, 36, 14).slice(0, 2),
      ),
      Array.from({ length: 15 }, () => 5.5),
    ),
    colors: ["#f2b84a"],
    light: 1.1,
    outer: 4.5,
    painted: { ...ofBrass, round: 5 },
  })),
  {
    points: limb([-30, 24, 0, 34, 32, 26], [7, 8, 7]),
    colors: ["#fff0c0"],
    light: 1.1,
    outer: 4.5,
    painted: { ...ofWool, round: 5 },
  },
]
/** Or an umbrella, rolled up. */
const brolly: Glass = [
  {
    points: limb([0, 44, 0, 62, 8, 72, 18, 66, 18, 58], [4, 4, 4.5, 4.5, 4]),
    colors: [BRASS],
    outer: 4.5,
    painted: { ...ofBrass, round: 4 },
  },
  {
    points: [-13, 44, -17, -40, -5, -118, 0, -136, 5, -118, 17, -40, 13, 44],
    colors: [TEAL, CREAM],
    cut: (x, y) => (Math.floor((y + x * 1.6) / 34) & 1 ? 1 : 0),
    ...LEAD,
    painted: { deep: "#123a70", high: "#fffbe4", round: 11 },
  },
]

/** Drawn out by this part, or pressed together, with what lies on top of him. */
const drawnOut = (part: number) => ({
  leather: { tall: part, wide: part * -0.02 },
  lid: { y: -LEATHER * part },
  face: { y: (-LEATHER * part) / 2 },
})

/** Where his breath is in the times at which the rules let some of it out. */
const pumping = (steps: number, every: number, deep: number) => {
  const since = (steps - 1) % every
  // All at once out, and then slowly in again.
  return since < 5
    ? -deep * (since / 5)
    : -deep + deep * 1.35 * ((since - 5) / (every - 5)) ** 1.6
}

/** While he uses what he has brought, it is drawn in `duetIdeas.ts`. */
const IN_USE = ["rope", "tangle", "knot", "umbrella"]
const isInUse = ({ mood, attack }: Foe) =>
  attack === "to rope" || (mood !== "idle" && IN_USE.includes(attack))
const hiddenUnless = (isShown: boolean) => ({
  wide: isShown ? 0 : -1,
  tall: isShown ? 0 : -1,
})

const HOP_FEET = 86
const isOnPipe = ({ attack, height }: Foe) =>
  attack === "pogo" && height > STANDING

const ENTRANCE = { lies: 34, fills: 82 }
/** He lies flat, and fills himself up in three gulps. */
const entering = (steps: number) => {
  const { lies, fills } = ENTRANCE
  const part = Math.max(0, Math.min(1, (steps - lies) / (fills - lies)))
  const gulp = Math.floor(part * 3) / 3 + easeOut((part * 3) % 1) / 3
  return part === 1
    ? Math.sin((steps - fills) * 0.4) * 0.08 * Math.exp(-(steps - fills) / 14)
    : -0.72 + 0.72 * gulp
}

/** How far he leans back before he goes for her, and then into her. */
const throws = (steps: number) => {
  const since = steps % BUMP_EVERY
  const before = BUMP_EVERY - 12
  return since < 6
    ? 0.22
    : since < before
      ? -0.1
      : -0.1 + (since - before) * 0.03
}

/** All his air goes out of him at once, and he has to fill himself up again. */
const flattened = (steps: number) => {
  const left = FLAT_STEPS - steps
  const { lies, fills } = ENTRANCE
  return steps < 7
    ? -0.72 * easeOut(steps / 7)
    : entering(Math.max(lies, fills - Math.max(0, left - 8)))
}

/** A fat old bellows with a weight for a hat, and a nozzle for a nose. */
export const huffkin: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  trick: ["nozzle"],
  guards: ["body", "leather"],
  parts: {
    pipe: { glass: pipe },
    backBoot: { at: [-46, 0], glass: boot },
    frontBoot: { at: [38, 0], glass: boot },
    body: { at: [0, -42] },
    brolly: { on: "body", at: [-70, -52], hops: 0.1, glass: brolly },
    backArm: { on: "body", at: [-82, -34], glass: arm },
    leather: { on: "body", at: [0, -8], glass: leather },
    lid: { on: "body", at: [0, -8 - LEATHER], glass: board },
    weight: { on: "lid", at: [-6, -9], hops: 0.15, glass: weight },
    tiara: { on: "lid", at: [54, -14], hops: 0.2, glass: tiara },
    base: { on: "body", at: [0, 2], glass: board },
    // It is too large for his folds, and lies over the board above it.
    face: { on: "body", at: [25, -58] },
    mouth: {
      on: "face",
      at: [4, 50],
      looks: {
        idle: mouth(15, 5),
        windup: mouth(11, 7),
        strike: mouth(24, 13),
        rest: mouth(17, 10),
        "rest quarrel": mouth(24, 14),
      },
    },
    eyes: {
      on: "face",
      at: [0, -16],
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        "idle encore": eyes(EYES, "shut"),
        "idle grief": eyes({ ...EYES, isHarmless: true }, "wide"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "tired"),
        "rest barge": eyes(EYES, "dazed"),
        "rest quarrel": eyes({ ...EYES, isHarmless: true }, "angry"),
        "rest flat": eyes(EYES, "dazed"),
        "rest knot": eyes(EYES, "dazed"),
        "strike tangle": eyes({ ...EYES, isHarmless: true }, "wide"),
        "strike umbrella": eyes({ ...EYES, isHarmless: true }, "calm"),
      },
    },
    backBrow: { on: "face", at: [-19, -41], glass: brow(1) },
    frontBrow: { on: "face", at: [43, -41], glass: brow(-1) },
    backWhisker: { on: "face", at: [10, 41], late: 0.2, glass: whisker(-1) },
    nozzle: { on: "face", at: [12, 23], glass: nozzle },
    frontWhisker: { on: "face", at: [12, 41], late: 0.2, glass: whisker(1) },
    coil: { on: "body", at: [-72, -66], hops: 0.15, glass: coil },
    frontArm: { on: "body", at: [62, -24], glass: arm },
  },
  poses: {
    idle: { pose: {}, steps: 18 },
    // He draws his head in, and scrapes the floor.
    "windup barge": {
      pose: {
        all: { x: -6, turn: -0.05 },
        nozzle: { wide: -0.25 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
        backArm: { turn: 0.9 },
        frontArm: { turn: -0.9 },
        frontWhisker: { turn: -0.3 },
      },
      steps: 18,
      ease: overshoot,
    },
    "strike barge": {
      pose: {
        all: { turn: 0.05, x: -4 },
        nozzle: { wide: 0.05 },
        backBrow: { turn: 0.35, y: 6 },
        frontBrow: { turn: -0.35, y: 6 },
        backArm: { turn: 1.5 },
        frontArm: { turn: 0.7 },
        backWhisker: { turn: 0.4 },
        frontWhisker: { turn: -2.4 },
      },
      steps: 4,
    },
    "rest barge": {
      pose: {
        all: { turn: -0.05 },
        nozzle: { wide: -0.5, tall: 0.2 },
        backBrow: { turn: -0.3, y: -6 },
        frontBrow: { turn: 0.3, y: -6 },
        backArm: { turn: 0.2 },
        frontArm: { turn: -0.2 },
      },
      steps: 9,
      ease: overshoot,
    },
    "windup puffs": {
      pose: {
        nozzle: { turn: -0.3, wide: -0.1, tall: 0.25 },
        mouth: { wide: -0.3 },
        backBrow: { y: -7 },
        frontBrow: { y: -7 },
        backArm: { turn: 1 },
        frontArm: { turn: -1.3 },
      },
      steps: 34,
    },
    "strike puffs": {
      pose: {
        nozzle: { wide: 0.1 },
        backBrow: { turn: 0.3, y: 4 },
        frontBrow: { turn: -0.3, y: 4 },
        frontWhisker: { turn: -0.7 },
        backWhisker: { turn: 0.7 },
        frontArm: { turn: 0.4 },
      },
      steps: 4,
    },
    "windup chord": {
      pose: {
        nozzle: { turn: -0.35 },
        backArm: { turn: 2 },
        frontArm: { turn: -2 },
        backBrow: { y: -7 },
        frontBrow: { y: -7 },
      },
      steps: 26,
    },
    "strike chord": {
      pose: {
        nozzle: { turn: -0.1 },
        backArm: { turn: 0.6 },
        frontArm: { turn: -0.6 },
        frontWhisker: { turn: -0.5 },
        backWhisker: { turn: 0.5 },
        backBrow: { turn: 0.3, y: 3 },
        frontBrow: { turn: -0.3, y: 3 },
      },
      steps: 4,
    },
    // He holds on to his end of the rope, and it takes all of him.
    "windup rope": {
      pose: {
        all: { turn: -0.05 },
        nozzle: { turn: -0.2 },
        backArm: { turn: 0.7 },
        frontArm: { turn: -1.5 },
        backBrow: { y: -7 },
        frontBrow: { y: -7 },
      },
      steps: 16,
      ease: overshoot,
    },
    "strike rope": {
      pose: {
        nozzle: { turn: -0.12 },
        backArm: { turn: 0.7 },
        frontArm: { turn: -1.5 },
        backBrow: { turn: 0.3, y: 2 },
        frontBrow: { turn: -0.3, y: 2 },
      },
      steps: 4,
    },
    "strike tangle": {
      pose: {
        all: { turn: 0.16 },
        backArm: { turn: 1.9 },
        frontArm: { turn: -1.9 },
        backBrow: { turn: -0.4, y: -8 },
        frontBrow: { turn: 0.4, y: -8 },
      },
      steps: 4,
    },
    "windup umbrella": {
      pose: {
        nozzle: { turn: -0.35 },
        backArm: { turn: 0.5 },
        frontArm: { turn: -2.4, x: -22 },
        backBrow: { y: -7 },
        frontBrow: { y: -7 },
      },
      steps: 12,
      ease: overshoot,
    },
    // As if it weren't raining at all.
    "strike umbrella": {
      pose: {
        nozzle: { turn: -0.2 },
        backArm: { turn: 0.35 },
        frontArm: { turn: -2.6, x: -26 },
        backBrow: { turn: -0.15, y: -4 },
        frontBrow: { turn: 0.15, y: -4 },
      },
      steps: 6,
    },
    "windup skylark": {
      pose: {
        nozzle: { turn: 0.15, wide: -0.2 },
        backArm: { turn: 1.4 },
        frontArm: { turn: -1.4 },
        backBrow: { turn: 0.35, y: 5 },
        frontBrow: { turn: -0.35, y: 5 },
      },
      steps: 20,
    },
    "strike skylark": {
      pose: {
        nozzle: { turn: -0.5 },
        backArm: { turn: 2 },
        frontArm: { turn: -2 },
      },
      steps: 2,
    },
    // Down on his haunches with his arms back, and up he goes, belly first.
    "windup flop": {
      pose: {
        all: { turn: -0.07 },
        nozzle: { turn: -0.55 },
        backArm: { turn: 1.9 },
        frontArm: { turn: 1.2 },
        backBrow: { turn: 0.35, y: -4 },
        frontBrow: { turn: -0.35, y: -4 },
      },
      steps: 20,
    },
    "strike flop": {
      pose: {
        all: { turn: 0.14 },
        nozzle: { turn: -0.3 },
        backArm: { turn: 2.3 },
        frontArm: { turn: -2.3 },
        backBrow: { turn: 0.35, y: 5 },
        frontBrow: { turn: -0.35, y: 5 },
        backWhisker: { turn: 0.6 },
        frontWhisker: { turn: -0.6 },
      },
      steps: 7,
    },
    "windup pogo": {
      pose: {
        nozzle: { turn: -0.2 },
        backArm: { turn: 0.5 },
        frontArm: { turn: 0.5 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
      },
      steps: 14,
    },
    "strike pogo": {
      pose: {
        backArm: { turn: 0.5 },
        frontArm: { turn: 0.5 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        nozzle: { turn: 0.45, wide: -0.12 },
        backArm: { turn: 0.15 },
        frontArm: { turn: -0.1 },
        backBrow: { turn: -0.35, y: 3 },
        frontBrow: { turn: 0.35, y: 3 },
      },
      steps: 16,
    },
    // Up on his toes, as she is so much taller.
    "rest quarrel": {
      pose: {
        nozzle: { turn: -0.55 },
        backBrow: { turn: 0.35, y: 4 },
        frontBrow: { turn: -0.35, y: 4 },
        backArm: { turn: 1.1 },
        frontArm: { turn: -1.6 },
      },
      steps: 8,
      ease: overshoot,
    },
    // It is over, and at last they are in tune.
    "idle encore": {
      pose: {
        nozzle: { turn: -0.2 },
        backBrow: { y: -5 },
        frontBrow: { y: -5 },
      },
      steps: 10,
    },
    "idle grief": {
      pose: {
        nozzle: { turn: 0.5 },
        backBrow: { turn: -0.5, y: -8 },
        frontBrow: { turn: 0.5, y: -8 },
      },
      steps: 14,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, attack, moodSteps, isAlone } = foe
    const look = `${mood} ${attack}`
    const isUp = isOnPipe(foe)
    const feet = isUp ? -HOP_FEET : 0
    const pace = walked / (mood === "strike" ? 24 : 9)
    const isWalking =
      mood === "idle" ||
      ["strike barge", "strike umbrella", "strike tangle"].includes(look)
    const shout = Math.sin(time * 0.7)
    const breath = (() => {
      switch (look) {
        case "idle entrance":
          return entering(moodSteps)
        case "idle encore":
          return Math.sin(moodSteps * 0.1) * 0.13
        case "idle grief":
          // One long sigh, and then he pulls himself together.
          return moodSteps < 76
            ? -0.4 * Math.min(1, moodSteps / 40)
            : -0.4 + 0.44 * easeOut(Math.min(1, (moodSteps - 76) / 18))
        case "windup puffs":
        case "windup chord":
          return 0.09 * Math.min(1, moodSteps / 34)
        case "strike puffs":
          return moodSteps < PUFFS * PUFFS_APART
            ? pumping(moodSteps, PUFFS_APART, 0.3)
            : -0.2
        case "strike chord":
          return pumping(moodSteps, PUMPS_APART, 0.42)
        case "windup skylark":
          return (foe.height - STANDING) / SCALE / LEATHER
        case "strike skylark":
          return 0.12
        case "strike pogo":
          return foe.isGrounded ? -0.2 : 0.06
        case "rest quarrel":
          // Pressed in as he meets her, and round again at once.
          return 0.06 - 0.34 * Math.exp(-(moodSteps % BUMP_EVERY) / 4)
        case "windup flop":
          return -0.42 * easeOut(Math.min(1, moodSteps / 40))
        case "strike flop":
          return 0.1
        case "windup barge":
          return -0.12
        case "strike barge":
          return Math.sin(pace * 2) * 0.05
      }
      if (look === "rest flat") return flattened(moodSteps)
      if (mood === "rest") return -0.28 + Math.sin(time * 0.16) * 0.08
      return Math.sin(time * 0.07) * 0.03
    })()
    const stretched = drawnOut(breath)
    const scrape = look === "windup barge" ? Math.sin(moodSteps * 0.45) : 0
    const isShouting = attack === "quarrel"
    const lift = (at: number) =>
      isWalking && !isUp ? Math.min(0, Math.sin(pace + at)) * 13 : 0
    const isFlat = look === "rest flat" && moodSteps < FLAT_STEPS - 40
    return {
      ...stretched,
      // He throws his belly at her.
      all: { turn: isShouting ? throws(moodSteps) : 0 },
      pipe: { wide: isUp ? 0 : -1, tall: isUp ? 0 : -1 },
      tiara: { wide: isAlone ? 0 : -1, tall: isAlone ? 0 : -1, turn: 0.18 },
      weight: { x: isAlone ? -26 : 0 },
      coil: hiddenUnless(foe.brings === "rope" && !isInUse(foe)),
      brolly: {
        ...hiddenUnless(foe.brings === "umbrella" && !isInUse(foe)),
        turn: -0.42,
      },
      body: {
        y: feet + (isWalking ? -Math.abs(Math.cos(pace)) * 3 : 0),
        turn: isWalking ? Math.sin(pace) * 0.03 : 0,
      },
      backBoot: {
        x: isUp ? 24 : isWalking ? Math.cos(pace) * 10 : 0,
        y: feet + lift(0),
      },
      frontBoot: {
        x: isUp ? -26 : (isWalking ? -Math.cos(pace) * 10 : 0) - scrape * 13,
        y: feet + lift(Math.PI) - Math.max(0, scrape) * 7,
      },
      frontArm: {
        turn: isFlat
          ? 1.2
          : isShouting
            ? shout * 0.5
            : look === "strike rope"
              ? Math.sin(((moodSteps * 2) / (foe.aimY || 1)) * Math.PI) * 0.45
              : Math.sin(time * 0.07) * 0.06,
      },
      backArm: { turn: isFlat ? -1.1 : isShouting ? -shout * 0.3 : 0 },
      nozzle: { turn: isShouting ? shout * 0.12 : 0 },
      mouth: { tall: isShouting ? shout * 0.4 : 0 },
    }
  },
  splinters: [PLUM, BRASS, OAK, "#ff9ed0", CREAM, TEAL],
}
