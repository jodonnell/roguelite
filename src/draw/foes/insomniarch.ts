import { isOpen } from "@/src/sim/foes/insomniarch"
import { isFlat } from "@/src/sim/foes/insomniarchAttacks"
import { vigilOf } from "@/src/sim/foes/insomniarchEars"
import {
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb, soften, starOf } from "../glass/shapes"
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
const VELVET = "#5a4ac8"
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
          4,
          (points) => line(points, 3, { strength: 0.4 }),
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

/** His mantle: of velvet as blue as the night, with the stars that he has counted. */
const mantle = (
  points: readonly number[],
  stars: readonly (readonly [number, number, number])[],
  folds: readonly (readonly number[])[],
): Shape => ({
  points: soften(points),
  colors: [VELVET],
  light: 1.3,
  ...LEAD,
  painted: {
    deep: "#1e1262",
    high: "#b8a8ff",
    round: 18,
    hatch: 0.08,
    strokes: [
      ...folds.map((fold) => line(fold, 3.4, { strength: 0.6 })),
      ...stars.map(([x, y, size]) =>
        spot(starOf(x, y, size, size * 0.42, 5), "#ffe08a"),
      ),
    ],
  },
})
/** Fur, as kings have it, with the tail of a moth here and there. */
const ermine = (
  points: readonly number[],
  tails: readonly number[],
): Shape => ({
  points: soften(points),
  colors: [BEARD],
  light: 1.3,
  outer: 5,
  painted: {
    deep: "#7a68c0",
    high: "#fffdf2",
    round: 8,
    strokes: Array.from({ length: tails.length / 2 }, (_, i) =>
      spot(round(tails[i * 2], tails[i * 2 + 1], 2.8, 5), "#2a1a5c"),
    ),
  },
})

/** All of him above his belt. He bends down there. */
const chest: Glass = [
  {
    points: soften([
      -40, 10, -44, -40, -34, -124, 0, -138, 34, -124, 44, -40, 40, 10, 0, 16,
    ]),
    colors: [GOWN],
    light: 1.25,
    ...LEAD,
    painted: flannel(
      [-64, -38, -12].map((y) => spot(round(17, y, 4.8), "#ffd878")),
      26,
    ),
  },
  mantle(
    [26, -134, 46, -116, 56, -70, 66, -14, 64, 18, 36, 24, 34, -30, 30, -90],
    [
      [47, -54, 6],
      [52, -8, 7],
    ],
    [],
  ),
  ermine([32, 14, 50, 15, 67, 9, 70, 25, 52, 33, 33, 31], [43, 24, 57, 22]),
  mantle(
    [
      -8, -142, -36, -130, -54, -98, -64, -50, -72, -12, -72, 18, -44, 26, -8,
      24, -4, -24, 2, -84,
    ],
    [
      [-46, -76, 6],
      [-24, -48, 8],
      [-54, -24, 7],
      [-20, 0, 5],
    ],
    [
      [-34, -116, -46, -60, -50, 14],
      [-14, -108, -20, -50, -22, 16],
    ],
  ),
  ermine(
    [-76, 9, -44, 17, -4, 14, -3, 32, -42, 36, -78, 27],
    [-62, 21, -42, 27, -21, 25],
  ),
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
      -38, -60, 0, -72, 38, -62, 46, -32, 66, -12, 64, 6, 46, 6, 36, 28, 0, 38,
      -34, 26, -46, -14,
    ]),
    colors: [SKIN],
    light: 1.32,
    ...LEAD,
    painted: {
      deep: SKIN_DEEP,
      high: GOWN_HIGH,
      round: 18,
      depth: 0.6,
      strokes: [
        // Bags under the mask, one for each hundred years.
        line([-26, -4, -11, 4, 5, -1], 3, { strength: 0.7 }),
        line([-23, 5, -10, 12, 4, 6], 2.8, { strength: 0.5 }),
        // His nose has a cold, from all the drafts that he hears.
        wash([60, -6, 64, 2], 10, 0.5, "#f08aa0"),
        line([54, 4, 61, 0, 62, -7], 2.8),
      ],
    },
  },
]

/** His beard has grown for three hundred nights and as many years. It hangs to his belt. */
const beard: Glass = [
  {
    points: soften([
      -40, -12, -22, 0, 4, 4, 28, 0, 48, -8, 46, 22, 36, 54, 40, 84, 22, 112,
      24, 134, 6, 148, -4, 130, -14, 112, -12, 92, -28, 70, -30, 36, -42, 16,
    ]),
    colors: [BEARD, "#dfe2ff"],
    light: 1.38,
    cut: alongLines([2, -6, -4, 50, 12, 96, 8, 156]),
    inner: 3,
    ...LEAD,
    painted: {
      deep: "#7a68c0",
      high: "#fffdf2",
      round: 14,
      depth: 0.6,
      strokes: [
        line([-24, 8, -18, 44, -8, 78, -4, 112], 3, { strength: 0.5 }),
        line([20, 8, 20, 44, 24, 76, 14, 120], 3, { strength: 0.5 }),
      ],
    },
  },
  // And his moustache lies over it, in two waves.
  ...([-1, 1] as const).map((side) => ({
    points: limb(
      [
        10, -4, 10 + side * 16, -4, 10 + side * 32, 6, 10 + side * 46, 2,
      ], // prettier-ignore
      [6, 9, 7, 2],
    ),
    colors: [BEARD],
    light: 1.45,
    outer: 4,
    painted: { deep: "#7a68c0", high: "#fffdf2", round: 6 },
  })),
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
      -48, -17, -16, -22, 5, -13, 24, -22, 54, -15, 52, 13, 31, 20, 8, 8, -17,
      20, -47, 12,
    ]),
    colors: [MASK],
    light: 1.15,
    outer: 5.5,
    painted: { deep: NIGHT, high: "#a894ff", round: 9, strokes },
  },
  ...more,
]
const lid = (x: number, bow: number): Stroke[] => [
  line([x - 15, -1, x, bow, x + 15, -1], 5.6, {
    paint: "#ffe08a",
    width: [3, 6, 3],
  }),
  ...[-10, 0, 10].map((aside) =>
    line(
      [x + aside, bow * 0.7, x + aside * 1.35, bow * 0.7 + Math.sign(bow) * 8],
      3,
      { paint: "#ffe08a", width: [3] },
    ),
  ),
]
const SLEEPS = maskWith([...lid(-19, 7), ...lid(29, 7)])
const CROSS = maskWith([
  line([-36, -9, -18, -1, -4, 7], 7, { paint: "#ff7a3a", width: [6.5] }),
  line([45, -9, 28, -1, 14, 7], 7, { paint: "#ff7a3a", width: [6.5] }),
])
const SMILES = maskWith([...lid(-19, -7), ...lid(29, -7)])
/** It has slipped, and there is somebody under it. */
const SLIPPED = maskWith(lid(-19, 7), [
  ...lampEye(
    {
      x: 30,
      y: -1,
      size: 14,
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
      -44, 8, -43, -22, -30, -48, -52, -52, -76, -38, -86, -8, -98, -14, -94,
      -50, -64, -78, -20, -80, 22, -60, 42, -26, 46, 6, 0, 0,
    ]),
    colors: [CAP, "#9a84e0"],
    light: 1.25,
    cut: alongLines([-34, -90, -32, -66, -28, -44]),
    inner: 3.2,
    ...LEAD,
    painted: {
      deep: "#2c1470",
      high: "#efe2ff",
      round: 15,
      strokes: [
        line([-18, -66, 10, -56, 28, -32], 6, { paint: "light" }),
        line([-36, -30, -26, -18, -24, -4], 3, { strength: 0.6 }),
      ],
    },
  },
  {
    points: round(-93, -4, 14),
    colors: ["#ffd878"],
    light: 1.45,
    outer: 5,
    painted: brass([], 8),
  },
]
const crown: Glass = [
  {
    points: [
      -42, 8, -50, -28, -27, -10, -16, -41, 2, -12, 21, -42, 29, -12, 51, -30,
      44, 8, 2, 14,
    ],
    colors: [BRASS],
    isSharp: true,
    light: 1.45,
    outer: 5.5,
    painted: brass([line([-38, 1, 2, 8, 41, 1], 3)], 9),
  },
  ...[-22, 2, 26].map((x) => ({
    points: round(x, -2, 5, 6),
    colors: ["#7ab8ff"],
    light: 1.6,
    outer: 2.6,
    painted: { deep: "#3a4ad0", high: "#f0fbff" },
  })),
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

/** So far his head hangs for each sheep that he has counted. */
const NODS = 0.2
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
    foe.attack === "topple" && foe.mood === "rest" && !isFlat(foe)
      ? "rises"
      : foe.attack,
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
    head: { isLost: true, on: "torso", at: [6, -146], late: 0.05, glass: head },
    beard: {
      isLost: true,
      on: "head",
      at: [8, 18],
      late: 0.3,
      points: Math.PI / 2,
      glass: beard,
    },
    mouth: {
      isLost: true,
      on: "head",
      at: [20, 28],
      looks: {
        idle: mouth(7, 4),
        windup: mouth(11, 7),
        "windup sheep": mouth(7, 8),
        "strike sheep": mouth(8, 9),
        strike: mouth(14, 11),
        "windup topple": mouth(13, 14),
        "rest topple": mouth(7, 4),
        "rest tired": mouth(14, 16),
        "rest deaf": mouth(12, 15),
        "rest doze": mouth(13, 12),
      },
    },
    mask: {
      isLost: true,
      on: "head",
      at: [4, -25],
      looks: {
        idle: SLEEPS,
        windup: CROSS,
        "windup sheep": SMILES,
        "strike sheep": SMILES,
        strike: CROSS,
        "windup topple": SLEEPS,
        "strike topple": SLEEPS,
        "rest topple": SLIPPED,
        "rest tired": SLEEPS,
        "rest deaf": SLIPPED,
        "rest crack": SLIPPED,
        "rest doze": SMILES,
      },
    },
    cap: { isLost: true, on: "head", at: [0, -52], late: 0.12, glass: cap },
    crown: { isLost: true, on: "head", at: [4, -56], hops: 0.3, glass: crown },
    nearHorn: {
      isLost: true,
      on: "head",
      at: [-5, -37],
      isBehind: true,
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
    // He hangs on his pole, and yawns.
    "rest tired": {
      pose: {
        torso: { turn: 0.34 },
        head: { turn: 0.1 },
        nearArm: { turn: -1.1 },
        farArm: { turn: -2.1 },
      },
      steps: 16,
      ease: easeOut,
    },
    // He is asleep on his feet, and leans back before he comes down.
    "windup topple": {
      pose: {
        all: { turn: -0.16 },
        torso: { turn: -0.24 },
        head: { turn: -0.34 },
        nearArm: { turn: -2.9 },
        farArm: { turn: -2.6 },
      },
      steps: 26,
      ease: creep,
    },
    "strike topple": {
      pose: {
        all: { turn: 1.5, y: -46 },
        torso: { turn: 0.06 },
        nearArm: { turn: -2.9 },
        farArm: { turn: -2.7 },
      },
      steps: 15,
      ease: (part) => part ** 2,
    },
    "rest rises": {
      pose: { nearArm: { turn: -0.5 }, farArm: { turn: -0.7 } },
      steps: 15,
    },
    "rest topple": {
      pose: {
        all: { turn: 1.5, y: -46 },
        torso: { turn: 0.04 },
        head: { turn: -0.16 },
        nearArm: { turn: -2.9 },
        farArm: { turn: -2.7 },
        crown: { y: -10, turn: 0.2 },
        nearHorn: { turn: 0.5 },
        farHorn: { turn: 1.1 },
        cap: { turn: 0.5 },
      },
      steps: 4,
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
    const { counted, cone } = vigilOf(foe)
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
    const breath = Math.sin(time / 34)
    // His ears turn about by themselves.
    const turns = foe.mood === "idle" ? Math.sin(time / 26) * 0.22 : 0
    const sways =
      foe.attack === "topple" && foe.mood === "windup"
        ? Math.sin(foe.moodSteps / 7) * 0.07
        : 0
    const nods = foe.attack === "doze" ? 0 : counted * NODS
    const isHolding = cone !== null && foe.mood === "rest"
    return {
      all: { y: isGoing ? -Math.abs(Math.sin(stride)) * 5 : 0, turn: sways },
      nearFoot: step(0),
      farFoot: step(Math.PI),
      skirt: {
        wide: breath * 0.012 + snores * 0.03,
        turn: isGoing ? Math.sin(stride) * 0.03 : 0,
      },
      torso: {
        turn: nods * 0.5 + snores * 0.04,
        tall: breath * 0.012 + snores * 0.03,
      },
      head: { turn: nods + snores * 0.05 },
      nearHorn: {
        turn: 0.56 + rings - turns,
      },
      farHorn: { turn: -0.56 - rings - turns * 0.7 },
      crown: foe.cracks > 0 ? NO : {},
      nearArm: { turn: isHolding ? Math.sin(time / 7) * 0.06 : 0 },
    }
  },
  splinters: [GOWN, BRASS, CAP, BEARD, "#ffd878"],
}
