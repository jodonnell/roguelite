import { isListening, isOpen } from "@/src/sim/foes/insomniarch"
import { vigilOf } from "@/src/sim/foes/insomniarchEars"
import {
  alongLines,
  between,
  line,
  ring,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

/** Flannel that was washed three hundred times, in moonlight. */
const GOWN = "#b9cdf2"
const GOWN_DEEP = "#4a3c9a"
const GOWN_HIGH = "#fff8e2"
const BRASS = "#f0b040"
const BRASS_DEEP = "#8a3a5c"
const BRASS_HIGH = "#fff4b8"
const SKIN = "#e8cfe0"
const SKIN_DEEP = "#7a55b0"
const MASK = "#3c2a86"
const BEARD = "#f6efe4"
const CAP = "#7c62cc"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 7 }

const flannel = (strokes: readonly Stroke[] = [], round = 24) => ({
  deep: GOWN_DEEP,
  high: GOWN_HIGH,
  round,
  hatch: 0.1,
  strokes,
})
const brass = (strokes: readonly Stroke[] = [], round = 12) => ({
  deep: BRASS_DEEP,
  high: BRASS_HIGH,
  round,
  strokes,
})

/** One great bell of a nightshirt. Little moons are sewn on at its hem. */
const skirt: Glass = [
  {
    points: soften([
      -44, -200, 0, -210, 44, -200, 62, -150, 82, -90, 104, -32, 96, -14, 60,
      -22, 30, -10, -4, -20, -38, -9, -70, -21, -102, -14, -106, -34, -84, -96,
      -62, -152,
    ]),
    colors: [GOWN, "#a6bdea"],
    light: 1.22,
    cut: alongLines(
      [-20, -214, -34, -110, -50, 0],
      [20, -214, 36, -100, 46, 0],
    ),
    inner: 3.4,
    ...LEAD,
    painted: flannel(
      [
        ...between(
          [-30, -196, -52, -100, -76, -30],
          [30, -196, 54, -100, 78, -30],
          6,
          (points) => line(points, 3, { strength: 0.5 }),
        ),
        wash([-96, -30, -40, -22, 20, -24, 92, -28], 16, 0.35),
        ...[-78, -40, 0, 42, 80].map((x, i) =>
          line(ring(x, -46 + (i % 2) * 6, 7, 7, 0.9, 4.6), 3.6, {
            paint: "#ffd878",
            width: [1.5, 4.5, 1.5],
          }),
        ),
      ],
      34,
    ),
  },
]

const foot: Glass = [
  {
    points: soften([-16, -24, 8, -25, 22, -14, 46, -9, 52, -1, -18, 0]),
    colors: [SKIN],
    light: 1.25,
    outer: 6,
    painted: {
      deep: SKIN_DEEP,
      high: GOWN_HIGH,
      round: 9,
      strokes: [
        line([36, -10, 34, -2], 2.4),
        line([44, -8, 43, -1], 2.4),
        line([27, -11, 26, -3], 2.2),
      ],
    },
  },
]

/** All of him above his belt. He bends down there. */
const chest: Glass = [
  {
    points: soften([
      -44, 8, -50, -30, -46, -84, -34, -128, 0, -140, 34, -128, 46, -84, 50,
      -30, 44, 8, 0, 14,
    ]),
    colors: [GOWN, "#a6bdea"],
    light: 1.25,
    cut: alongLines([4, -144, 8, -60, 4, 16]),
    inner: 3.4,
    ...LEAD,
    painted: flannel(
      [
        line([4, -126, 8, -60, 5, 8], 3),
        ...[-104, -74, -44, -14].map((y) =>
          spot(ring(15, y, 4.4).slice(0, 24), "#ffd878"),
        ),
        line([-30, -100, -34, -50, -28, 0], 3, { strength: 0.5 }),
        line([-44, 2, 0, 8, 44, 2], 5, { paint: "#ffd878", width: [5] }),
      ],
      26,
    ),
  },
]

/** A wide sleeve, and a hand that holds on. */
const arm: Glass = [
  {
    points: soften([-9, 62, 9, 62, 15, 74, 11, 90, -4, 94, -13, 82]),
    colors: [SKIN],
    light: 1.3,
    outer: 5,
    painted: {
      deep: SKIN_DEEP,
      high: GOWN_HIGH,
      strokes: [line([-3, 92, -3, 80], 2.4), line([4, 91, 4, 80], 2.4)],
    },
  },
  {
    points: soften([-15, -8, 14, -10, 20, 30, 24, 68, -24, 70, -19, 30]),
    colors: [GOWN],
    light: 1.38,
    ...LEAD,
    painted: flannel(
      [
        line([-6, 6, -9, 36, -12, 62], 2.8, { strength: 0.6 }),
        line([-22, 60, 0, 64, 22, 59], 3.4, { paint: "#ffd878", width: [3] }),
      ],
      10,
    ),
  },
]

/** A long face, which has been up all night, every night. */
const head: Glass = [
  {
    points: soften([
      -30, -50, 0, -60, 30, -50, 38, -24, 56, -8, 50, 6, 36, 4, 30, 24, 0, 34,
      -26, 22, -36, -12,
    ]),
    colors: [SKIN],
    light: 1.25,
    ...LEAD,
    painted: {
      deep: SKIN_DEEP,
      high: GOWN_HIGH,
      round: 18,
      strokes: [
        // Bags under the mask, one for each hundred years.
        line([-20, -2, -8, 4, 4, 0], 2.6, { strength: 0.7 }),
        line([-18, 5, -8, 10, 3, 6], 2.4, { strength: 0.5 }),
        line([44, 2, 50, -2, 50, -8], 2.4),
      ],
    },
  },
]

/** His beard hangs, as all of him would like to. */
const beard: Glass = [
  {
    points: soften([
      -30, -6, -8, 4, 12, 2, 40, -8, 34, 20, 24, 52, 10, 88, -2, 62, -12, 74,
      -18, 44, -30, 24,
    ]),
    colors: [BEARD],
    light: 1.3,
    ...LEAD,
    painted: {
      deep: "#7a68c0",
      high: "#fffdf2",
      round: 14,
      strokes: [
        line([-16, 6, -14, 34, -12, 62], 2.6, { strength: 0.6 }),
        line([4, 8, 8, 40, 9, 74], 2.6, { strength: 0.6 }),
        line([24, 4, 22, 28, 18, 50], 2.6, { strength: 0.6 }),
      ],
    },
  },
]

const mouth = (wide: number, high: number): Glass => [
  {
    points: ring(0, 0, wide, high).slice(0, 24),
    colors: [NIGHT],
    light: 0.5,
    outer: 3.4,
    painted: {},
  },
]

/** A mask against the light, with two eyes on it that sleep for him. */
const maskWith = (strokes: readonly Stroke[], more: Glass = []): Glass => [
  {
    points: soften([
      -38, -14, -12, -17, 4, -10, 20, -17, 44, -12, 42, 10, 24, 15, 6, 6, -14,
      15, -37, 9,
    ]),
    colors: [MASK],
    light: 1.15,
    outer: 5.5,
    painted: { deep: NIGHT, high: "#a894ff", round: 9, strokes },
  },
  ...more,
]
const lid = (x: number, bow: number): Stroke[] => [
  line([x - 12, -1, x, bow, x + 12, -1], 4.6, {
    paint: "#ffd878",
    width: [2.4, 5, 2.4],
  }),
  ...[-8, 0, 8].map((aside) =>
    line(
      [x + aside, bow * 0.7, x + aside * 1.35, bow * 0.7 + Math.sign(bow) * 6],
      2.6,
      { paint: "#ffd878", width: [2.6] },
    ),
  ),
]
const SLEEPS = maskWith([...lid(-15, 6), ...lid(23, 6)])
const CROSS = maskWith([
  line([-27, -7, -14, -1, -4, 5], 5.4, { paint: "#ff7a3a", width: [5] }),
  line([35, -7, 22, -1, 12, 5], 5.4, { paint: "#ff7a3a", width: [5] }),
])
const SMILES = maskWith([...lid(-15, -6), ...lid(23, -6)])
/** It has slipped, and there is somebody under it. */
const SLIPPED = maskWith(lid(-15, 6), [
  ...lampEye(
    {
      x: 24,
      y: -1,
      size: 11,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: -1,
      dark: NIGHT,
    },
    "dazed",
  ),
])

/** A nightcap as long as the night, and the tassel at its end. */
const cap: Glass = [
  {
    points: soften([
      -36, 4, -34, -26, -16, -50, -44, -62, -78, -48, -92, -22, -102, -30, -90,
      -66, -52, -90, -4, -84, 26, -50, 36, -22, 36, 4,
    ]),
    colors: [CAP, "#9a84e0"],
    light: 1.2,
    cut: alongLines(
      [-40, -24, 0, -32, 40, -22],
      [-30, -96, -22, -66, -16, -44],
      [-62, -96, -62, -40],
    ),
    inner: 3.2,
    ...LEAD,
    painted: {
      deep: "#2c1470",
      high: "#efe2ff",
      round: 14,
      strokes: [
        line([-34, -2, 0, -9, 34, -2], 4, { paint: "light" }),
        wash([-30, -20, 0, -30, 30, -18], 9, 0.35),
      ],
    },
  },
  {
    points: ring(-97, -20, 12).slice(0, 24),
    colors: ["#ffd878"],
    light: 1.35,
    outer: 5,
    painted: brass([], 8),
  },
]
const crown: Glass = [
  {
    points: [
      -32, 6, -38, -22, -20, -8, -12, -32, 2, -9, 16, -33, 22, -9, 40, -24, 34,
      6, 2, 11,
    ],
    colors: [BRASS],
    isSharp: true,
    light: 1.35,
    outer: 5.5,
    painted: brass(
      [
        line([-30, 1, 2, 6, 32, 1], 3),
        ...[-16, 2, 20].map((x) => spot(ring(x, -1, 3.4).slice(0, 24), CAP)),
      ],
      8,
    ),
  },
]

/** An ear of brass. What it hears goes in at the wide end, and never comes out. */
const horn = (isDented: boolean): Glass => [
  {
    points: limb(
      isDented
        ? [0, 4, 4, -26, -7, -52, 0, -84]
        : [0, 4, 3, -26, 2, -54, 0, -84],
      [8, 9, 13, 24],
    ),
    colors: [BRASS],
    light: 1.25,
    ...LEAD,
    painted: brass([
      line([-3, 2, -2, -28, -8, -74], 3.4, { paint: "light" }),
      line([-11, -40, 0, -36, 12, -40], 3),
      line([-16, -62, 0, -57, 17, -62], 3),
      ...(isDented ? [line([8, -50, -2, -46, 9, -40], 3.4)] : []),
    ]),
  },
  {
    points: ring(0, -90, 50, 27).slice(0, 24),
    colors: ["#ffc860"],
    light: 1.35,
    ...LEAD,
    painted: brass([], 10),
  },
  {
    points: ring(0, -92, 37, 17).slice(0, 24),
    colors: ["#4a2050"],
    light: 0.8,
    outer: 4,
    painted: {
      deep: NIGHT,
      high: "#c05a6a",
      round: 9,
      strokes: [line(ring(0, -89, 20, 8), 2.6, { strength: 0.8 })],
    },
  },
]
const WHOLE = horn(false)
const DENTED = horn(true)

/** So far he bends, and so far his ear turns with that: see `EAR_FAR` in the rules. */
const BENDS = 1.34
const HEAD_TURNS = -0.34
const EAR_TURNS = 1.16
const NO = { wide: -1, tall: -1 }

/**
 * The first king of the castle, who hasn't slept for three hundred years. The snuffer
 * that he holds is in `src/draw/snuffer.ts`, as it has a place of its own.
 */
export const insomniarch: FoeGlass = {
  scale: 0.8,
  scatters: 2,
  gives: 0.35,
  glow: { color: "#cfdcff", floor: "#a9b8ff" },
  acts: (foe) =>
    isListening(foe) && vigilOf(foe).doubt > 0 ? "doubts" : foe.attack,
  guards: ["skirt", "torso"],
  parts: {
    farFoot: { isLost: true, at: [-34, 0], glass: foot },
    nearFoot: { isLost: true, at: [22, 0], glass: foot },
    farArm: {
      isLost: true,
      at: [26, -296],
      late: 0.08,
      points: Math.PI / 2,
      glass: arm,
    },
    skirt: { isLost: true, glass: skirt },
    torso: { isLost: true, at: [0, -186], glass: chest },
    farHorn: {
      isLost: true,
      on: "torso",
      at: [-22, -176],
      late: 0.1,
      looks: { idle: WHOLE },
    },
    head: { isLost: true, on: "torso", at: [4, -158], late: 0.05, glass: head },
    beard: {
      isLost: true,
      on: "head",
      at: [8, 12],
      late: 0.3,
      points: Math.PI / 2,
      glass: beard,
    },
    mouth: {
      isLost: true,
      on: "head",
      at: [22, 16],
      looks: {
        idle: mouth(7, 4),
        windup: mouth(11, 7),
        "windup sheep": mouth(7, 8),
        "strike sheep": mouth(8, 9),
        strike: mouth(14, 11),
        "rest deaf": mouth(12, 15),
        "rest doze": mouth(13, 12),
      },
    },
    mask: {
      isLost: true,
      on: "head",
      at: [2, -20],
      looks: {
        idle: SLEEPS,
        windup: CROSS,
        "windup sheep": SMILES,
        "strike sheep": SMILES,
        strike: CROSS,
        "rest deaf": SLIPPED,
        "rest crack": SLIPPED,
        "rest doze": SMILES,
      },
    },
    cap: { isLost: true, on: "head", at: [0, -44], late: 0.12, glass: cap },
    crown: { isLost: true, on: "head", at: [6, -46], hops: 0.3, glass: crown },
    nearHorn: {
      isLost: true,
      on: "head",
      at: [0, -26],
      late: 0.06,
      looks: { idle: WHOLE, dented: DENTED },
      wears: ({ cracks }) => (cracks > 1 ? "dented" : "idle"),
    },
    nearArm: {
      isLost: true,
      on: "torso",
      at: [-10, -112],
      late: 0.08,
      points: Math.PI / 2,
      glass: arm,
    },
  },
  poses: {
    idle: {
      pose: { nearArm: { turn: -0.5 }, farArm: { turn: -0.7 } },
      steps: 12,
    },
    // He stands with his back bent, and both ears down. Then somebody opens the door.
    "idle wake": {
      pose: {
        torso: { turn: 0.24 },
        head: { turn: 0.3 },
        nearArm: { turn: -0.7 },
        farArm: { turn: -0.8 },
      },
      steps: 20,
    },
    // A hand behind nothing, as he has no other ear.
    "idle listen": {
      pose: {
        nearArm: { turn: 0.5 },
        farArm: { turn: -0.2 },
      },
      steps: 16,
    },
    "idle doubts": {
      pose: { nearArm: { turn: 0.9 }, head: { turn: -0.16 } },
      steps: 4,
    },
    "windup snuff": {
      pose: {
        all: { turn: -0.06 },
        torso: { turn: -0.2 },
        nearArm: { turn: -2.5 },
        farArm: { turn: -2.3 },
      },
      steps: 20,
      ease: creep,
    },
    "strike snuff": {
      pose: {
        torso: { turn: 0.42 },
        nearArm: { turn: -1.25 },
        farArm: { turn: -1.1 },
      },
      steps: 5,
    },
    // He hangs on his pole, as it won't come loose.
    "rest snuff": {
      pose: {
        torso: { turn: 0.5 },
        head: { turn: 0.24 },
        nearArm: { turn: -1.3 },
        farArm: { turn: -1.15 },
      },
      steps: 9,
      ease: easeOut,
    },
    "windup crook": {
      pose: {
        torso: { turn: -0.34 },
        nearArm: { turn: 1 },
        farArm: { turn: 0.5 },
        all: { x: -10 },
      },
      steps: 20,
      ease: creep,
    },
    "strike crook": {
      pose: {
        torso: { turn: 0.5 },
        nearArm: { turn: -0.9 },
        farArm: { turn: -0.8 },
      },
      steps: 10,
    },
    "rest crook": {
      pose: {
        torso: { turn: 0.4 },
        head: { turn: 0.3 },
        nearArm: { turn: -0.9 },
        farArm: { turn: -0.7 },
      },
      steps: 10,
    },
    // One finger up, as one counts.
    "windup sheep": {
      pose: {
        torso: { turn: -0.12 },
        head: { turn: -0.2 },
        nearArm: { turn: -2.2 },
        farArm: { turn: -0.5 },
      },
      steps: 18,
      ease: easeOut,
    },
    "strike sheep": {
      pose: {
        head: { turn: 0.08 },
        nearArm: { turn: -1.9 },
        farArm: { turn: -0.5 },
      },
      steps: 14,
    },
    "rest sheep": {
      pose: {
        torso: { turn: -0.2 },
        nearArm: { turn: -2.8 },
        farArm: { turn: -2.6 },
      },
      steps: 6,
    },
    "windup clocks": {
      pose: {
        torso: { turn: 0.2 },
        head: { turn: 0.24 },
        nearArm: { turn: 0.15 },
        farArm: { turn: 0.1 },
      },
      steps: 12,
    },
    "strike clocks": {
      pose: {
        torso: { turn: 0.14 },
        nearArm: { turn: -1.8 },
        farArm: { turn: -1.6 },
      },
      steps: 5,
    },
    rest: {
      pose: { head: { turn: 0.2 }, nearArm: { turn: -0.3 } },
      steps: 10,
    },
    "rest shrug": {
      pose: {
        head: { turn: -0.1 },
        torso: { turn: -0.06 },
        nearArm: { turn: -1.1 },
        farArm: { turn: 0.9 },
      },
      steps: 9,
    },
    "rest crack": {
      pose: {
        torso: { turn: -0.3 },
        head: { turn: -0.24 },
        nearArm: { turn: -2.7 },
        farArm: { turn: -2.4 },
        mask: { y: 7, turn: 0.16 },
      },
      steps: 5,
    },
    // It rings in there, and nothing else gets in.
    "rest deaf": {
      pose: {
        torso: { turn: -0.34 },
        head: { turn: -0.2 },
        nearArm: { turn: -2.9 },
        farArm: { turn: -2.7 },
        mask: { y: 9, turn: 0.22 },
        crown: { y: -10, turn: 0.2 },
      },
      steps: 5,
    },
    // At last.
    "rest doze": {
      pose: {
        all: { y: 16 },
        torso: { turn: 0.62 },
        head: { turn: 0.5 },
        nearArm: { turn: -0.62 },
        farArm: { turn: -0.2 },
        nearHorn: { turn: 0.9 },
        farHorn: { turn: -0.9 },
        crown: { x: 9, y: 3, turn: 0.3 },
      },
      steps: 22,
      ease: easeOut,
    },
  },
  stirs({ foe, time, walked }) {
    const { lean, at, doubt, quiet, cone } = vigilOf(foe)
    const bent = lean ** 1.2
    const isGoing = Math.abs(foe.vx) > 0.6
    const stride = walked / 34
    const lift = (phase: number) =>
      isGoing ? Math.max(0, Math.sin(stride + phase)) : 0
    const step = (phase: number) => ({
      x: isGoing ? Math.cos(stride + phase) * 22 : 0,
      y: -lift(phase) * 17,
      turn: -lift(phase) * 0.3,
    })
    const isDeaf = foe.attack === "deaf" && isOpen(foe)
    const rings = isDeaf
      ? Math.sin(time * 1.9) * 0.16 * Math.max(0, 1 - foe.moodSteps / 110)
      : 0
    const snores = foe.attack === "doze" ? Math.sin(time / 17) : 0
    const hearkens = at > 0 && doubt === 0 ? Math.sin(time / 5) * 0.035 : 0
    const startled = doubt > 0 ? Math.sin(time * 1.7) * 0.07 : 0
    const breath = Math.sin(time / 34)
    // They turn about by themselves as long as it is quiet.
    const turns = quiet > 20 && lean === 0 ? Math.sin(time / 26) * 0.22 : 0
    const isHolding = cone !== null && foe.mood === "rest"
    return {
      all: { y: isGoing ? -Math.abs(Math.sin(stride)) * 5 : 0 },
      nearFoot: step(0),
      farFoot: step(Math.PI),
      skirt: {
        wide: breath * 0.012 + snores * 0.03,
        turn: isGoing ? Math.sin(stride) * 0.03 : 0,
      },
      torso: {
        turn: bent * BENDS + snores * 0.04,
        tall: breath * 0.012 + snores * 0.03,
      },
      head: { turn: bent * HEAD_TURNS + snores * 0.05 },
      beard: { turn: -bent * 0.9 },
      nearHorn: {
        turn: 0.56 + bent * EAR_TURNS + rings + hearkens + startled - turns,
        wide: (at > 0 ? 0.08 : 0) + startled,
      },
      farHorn: { turn: -0.56 - bent * 0.5 - rings - turns * 0.7 },
      farArm: bent > 0.4 ? { x: 60 * bent, y: 60 * bent } : {},
      crown: foe.cracks > 0 ? NO : {},
      cap: { turn: bent * -0.3 },
      nearArm: { turn: isHolding ? Math.sin(time / 7) * 0.06 : 0 },
    }
  },
  splinters: [GOWN, BRASS, CAP, BEARD, "#ffd878"],
}
