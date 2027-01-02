import { DAZED, TRICK } from "@/src/sim/champions/champion"
import { FALLEN_STEPS, RUNS_FOR } from "@/src/sim/champions/slipsmith"
import type { Foe } from "@/src/sim/foes/foe"
import { smoothFrom } from "../between"
import type { FoeGlass } from "../foes/figure"
import { NO_LEAD } from "../foes/pieces"
import {
  brows,
  HANGS,
  plain as closed,
  reaches,
  slipsmith as oilcan,
  spout,
} from "../foes/slipsmith"
import { between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeIn, easeOut, overshoot, swingOver, thump } from "../pose"
import { coronet, dress, GOLD, hailedFor } from "./dress"

const BUTTER = "#ffdc6a"
const VIOLET = "#6a48d8"
const GLOVE = "#fff8ea"

/** A white glove with fat fingers that opens to the right, from its wrist. */
const glove: Glass = [
  {
    points: [
      -8, -9, 6, -13, 14, -24, 21, -21, 20, -12, 34, -15, 37, -8, 24, -3, 37, 2,
      34, 9, 21, 6, 24, 15, 16, 18, 6, 10, -8, 9,
    ],
    colors: [GLOVE],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#8a7ac8",
      high: "#ffffff",
      round: 10,
      strokes: [
        line([12, -8, 24, -10], 2.4, { strength: 0.7 }),
        line([12, 0, 24, 0], 2.4, { strength: 0.7 }),
        line([12, 6, 22, 5], 2.4, { strength: 0.7 }),
      ],
    },
  },
  {
    points: [-15, -11, -6, -12, -6, 12, -15, 11],
    colors: [VIOLET],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: { deep: "#241070", high: "#c8a8ff" },
  },
]

/** A cape that is much too short for a duke. */
const cape: Glass = [
  {
    points: [
      -4, -10, 14, -12, 34, -16, 52, -12, 58, 4, 44, 12, 30, 8, 14, 13, -4, 9,
    ],
    colors: [VIOLET],
    outer: 5,
    painted: {
      deep: "#241070",
      high: "#c8a8ff",
      round: 12,
      strokes: [
        ...between(
          [2, -8, 24, -10, 46, -10],
          [2, 7, 24, 5, 44, 7],
          3,
          (points) => line(points, 2.6, { strength: 0.6 }),
        ),
        wash([50, -8, 54, 6], 7, 0.8, GOLD),
      ],
    },
  },
]

const mustache: Glass = [1, -1].map((way) => ({
  points: limb([0, 0, way * 10, 6, way * 20, 3, way * 25, -7], [6, 7, 5, 2.5]),
  colors: ["#4a2a80"],
  light: 0.9,
  outer: 3.4,
  painted: { deep: "#180a40", high: "#b89aff" },
}))

/** What is left behind of it as it shoots off: butter, and its own violet. */
const streak = (y: number, long: number, high: number, color: string) => ({
  points: [
    -56,
    y - high,
    -long * 0.5,
    y - high * 0.8,
    -long,
    y,
    -long * 0.5,
    y + high * 0.7,
    -56,
    y + high,
  ],
  colors: [color],
  light: 1.35,
  outer: NO_LEAD,
  painted: { high: "#fffbd0", relief: 0.3 },
})
const wake: Glass = [
  streak(-98, 190, 13, BUTTER),
  streak(-64, 240, 22, BUTTER),
  streak(-36, 200, 13, VIOLET),
  streak(-10, 260, 9, "#c8a8ff"),
]
const WAKE_STEPS = 7

/** It takes fright, and then it runs on the spot. */
const STARTS = 8
/** So long before it is off, always, its feet stand still, and it ducks. */
const LAST = RUNS_FOR - 13
/** On its back it rocks to and fro, until it is on its feet. */
const ROCKS = FALLEN_STEPS - 38
const IS_UP = FALLEN_STEPS - 12

const isOwn = ({ attack }: Foe) => attack === TRICK

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moved = ReturnType<Stirs>

/** Its feet go round under it, so often and so far. */
const runs = (round: number, far: number): Moved => ({
  farFoot: {
    x: Math.cos(round) * 24 * far,
    y: -Math.max(0, Math.sin(round)) * 18 * far,
    turn: Math.sin(round) * 0.7 * far,
  },
  nearFoot: {
    x: -Math.cos(round) * 24 * far,
    y: -Math.max(0, -Math.sin(round)) * 24 * far,
    turn: -Math.sin(round) * 0.7 * far,
  },
})

/** It comes in far too fast, all but falls over, and bows as if that was meant. */
const slidesIn = (at: number): Moved => {
  const comes = 1 - smoothFrom(0, 15, at)
  const tips = smoothFrom(10, 17, at) * (1 - smoothFrom(20, 29, at))
  const bows = smoothFrom(28, 35, at) * (1 - smoothFrom(41, 48, at))
  const rows = Math.sin(at * 0.9) * (comes + tips)
  return {
    all: { x: -comes * 24 },
    can: {
      turn: -comes * 0.5 + tips * 0.42 + bows * 0.3 + rows * 0.03,
      y: -tips * 9,
      x: comes * -11 + tips * 12,
    },
    farFoot: { x: comes * 40 - tips * 8, turn: -comes * 0.8 + tips * 0.5 },
    nearFoot: { x: comes * 30, turn: -comes * 0.8 + tips * 0.5 },
    nose: { turn: -comes * 0.9 + tips * 0.5 + bows * 0.3 },
    nose2: { turn: -comes * 0.5 + tips * 0.2 },
    arm: { turn: rows * 1.1 + (comes + tips) * 1.6 - bows * 0.4 },
    farGlove: { y: -(comes + tips) * 22 + rows * 14, turn: rows * 0.6 - bows },
    crown: { y: -tips * 16 - bows * 3, turn: tips * 0.3 },
    browNear: { y: -8 * (comes + tips) },
    browFar: { y: -8 * (comes + tips) },
  }
}

/** Faster and faster, and on its own oil it stays where it is. */
const hurries = (at: number): Moved => {
  const runsNow =
    smoothFrom(STARTS, 16, at) * (1 - smoothFrom(LAST - 2, LAST, at))
  const round = (at - STARTS) ** 2 / 90 + (at - STARTS) * 0.25
  const jolt = Math.abs(Math.sin(round)) * runsNow
  const strains = smoothFrom(LAST, RUNS_FOR, at)
  const shivers = Math.sin(at * 1.9) * strains
  return {
    ...runs(round, runsNow),
    can: { y: -jolt * 7, turn: Math.sin(round) * 0.03 * runsNow },
    arm: { turn: Math.sin(round) * 0.75 * runsNow },
    farGlove: {
      x: Math.sin(round) * 16 * runsNow,
      y: -Math.cos(round) * 9 * runsNow,
    },
    nose2: { turn: Math.sin(round - 0.8) * 0.12 * runsNow + shivers * 0.02 },
    nose3: { turn: Math.sin(round - 1.6) * 0.2 * runsNow },
    crown: { y: -jolt * 5 + shivers },
    cape: { turn: Math.sin(round * 0.5) * 0.2 * runsNow },
  }
}

/** It can't stop, and rows with both arms. */
const skates: Stirs = ({ foe: { moodSteps: at } }) => {
  const rows = at * 0.55
  const sways = Math.sin(at * 0.36)
  return {
    can: { turn: sways * 0.1, y: -Math.abs(sways) * 5 },
    arm: { turn: -rows },
    rag: { turn: rows },
    farGlove: { x: Math.cos(rows) * 15, y: Math.sin(rows) * 20 },
    farFoot: { y: -Math.max(0, sways) * 18, turn: -Math.max(0, sways) * 0.4 },
    nearFoot: {
      y: -Math.max(0, -sways) * 18,
      turn: -Math.max(0, -sways) * 0.4,
    },
    nose: { turn: Math.sin(at * 0.36 - 0.7) * 0.14 },
    nose2: { turn: Math.sin(at * 0.36 - 1.4) * 0.2 },
    nose3: { turn: Math.sin(at * 0.36 - 2.1) * 0.25 },
    crown: { y: -5 - Math.abs(sways) * 5, turn: sways * 0.16 },
  }
}

/** On its back it kicks like a beetle, and then it rocks itself up. */
const lies: Stirs = ({ foe: { moodSteps: at } }) => {
  const kicks = smoothFrom(12, 24, at) * (1 - smoothFrom(ROCKS - 8, ROCKS, at))
  // It gives up now and then.
  const tries = kicks * (0.25 + 0.75 * Math.max(0, Math.sin(at * 0.085)))
  const kick = Math.sin(at * 0.5)
  const rocks =
    smoothFrom(ROCKS, ROCKS + 6, at) *
    (1 - smoothFrom(IS_UP - 8, IS_UP - 2, at))
  const rock = Math.sin((at - ROCKS) * 0.5) * rocks
  return {
    farFoot: { turn: kick * 0.6 * tries + rock * 0.3, y: kick * 8 * tries },
    nearFoot: { turn: -kick * 0.6 * tries + rock * 0.3, y: -kick * 8 * tries },
    can: { turn: Math.sin(at * 0.25) * 0.06 * kicks + rock * 0.26 },
    nose: { turn: Math.sin(at * 0.25 - 0.7) * 0.12 * kicks + rock * 0.3 },
    nose2: { turn: Math.sin(at * 0.25 - 1.4) * 0.16 * kicks },
    arm: { turn: kick * 0.5 * tries },
    farGlove: { turn: -kick * 0.5 * tries, y: kick * 7 * tries },
    mouth: { tall: Math.sin(at * 0.2) * 0.2 },
  }
}

const stirsOwn: Stirs = (moment) => {
  const { foe } = moment
  const hailed = hailedFor(foe)
  if (hailed !== null) return slidesIn(hailed)
  if (foe.attack === DAZED && foe.mood === "rest") return lies(moment)
  if (!isOwn(foe)) return oilcan.stirs?.(moment) ?? {}
  if (foe.mood === "windup") return hurries(foe.moodSteps)
  return foe.mood === "strike" ? skates(moment) : {}
}

/** What its face says at its own trick, and after that. */
const wearsOwn = (
  part: string,
  says: Readonly<
    Record<"starts" | "runs" | "last" | "skates" | "lies" | "up", string>
  >,
): FoeGlass["parts"][string] => {
  const plain = oilcan.parts[part]
  return {
    ...plain,
    wears(foe) {
      const { mood, moodSteps, attack } = foe
      if (attack === DAZED) return moodSteps < ROCKS ? says.lies : says.up
      if (!isOwn(foe)) return plain.wears?.(foe)
      if (mood === "strike") return says.skates
      if (moodSteps < STARTS) return says.starts
      return moodSteps < LAST ? says.runs : says.last
    },
  }
}

const IDLE = oilcan.poses.idle.pose
/** With its feet ahead of it and its spout far behind it. */
const LEANS_BACK = {
  ...closed,
  ...spout(-1.15, -0.3, 0.1, 0.1),
  ...brows(4, 0.35),
  cape: { turn: 0.3 },
}
const ON_ITS_BACK = {
  ...closed,
  ...spout(0.5, 0.5, 0.5, 0.3),
  ...reaches(-0.7),
  ...brows(-6, -0.4),
  can: { turn: -1.42, x: 30, y: -34, tall: -0.06, wide: 0.06 },
  farFoot: { turn: -1.5, x: 86, y: -84 },
  nearFoot: { turn: -1.3, x: 46, y: -50 },
  lever: { turn: 0.5 },
  farGlove: { turn: -0.6, y: -18, x: 4 },
  cape: { turn: -0.5 },
  crown: { turn: -0.3, x: -6, y: -8 },
}

/** It was a common oilcan once. Now it is a duke, by its own account. */
export const slipsmith = dress("slipsmith", {
  crown: "crown",
  colors: {
    "#8a52d8": BUTTER,
    "#dcb8ff": "#fffbd0",
    "#321a7a": "#b0562c",
    "#5a34b0": VIOLET,
    "#142a6a": "#241070",
    "#7af0e0": "#c8a8ff",
    "#e8b440": "#e8b44a",
    "#fff6b0": "#fff6b8",
    "#8a4a3a": "#8a3a3c",
    "#40408a": "#5a3ab0",
    "#ff8ae0": "#ffe27a",
    "#a03ad0": "#d0802c",
    "#6a38e0": "#e8a83a",
    "#1e0c66": "#8a3a2c",
    "#dcb4ff": "#fff2b0",
    "#b07af0": "#ffe89a",
    "#7a2a4a": "#d89a3a",
  },
  parts: {
    cape: {
      on: "can",
      at: [-30, -64],
      late: 0.3,
      bends: [1.95, 1.7, 1.6],
      isBehind: true,
      glass: cape,
    },
    crown: {
      on: "can",
      // Its spout comes out of it.
      at: [1, -99],
      late: 0.15,
      hops: 0.6,
      glass: coronet(62, 31, 4, "#7ae0ff"),
    },
    mustache: { on: "face", at: [13, 20], late: 0.3, glass: mustache },
    farGlove: {
      on: "can",
      at: [50, -40],
      isBehind: true,
      late: 0.12,
      glass: glove,
    },
    nearGlove: { on: "arm", at: [48, 0], glass: glove },
    wake: {
      at: [4, 0],
      light: BUTTER,
      shine: 0.5,
      isLost: true,
      looks: { idle: wake },
      wears: (foe) =>
        isOwn(foe) && foe.mood === "strike" && foe.moodSteps < WAKE_STEPS
          ? "idle"
          : undefined,
    },
    eyes: wearsOwn("eyes", {
      starts: "starts",
      runs: "strains",
      last: "last",
      skates: "starts",
      lies: "dazed",
      up: "tired",
    }),
    mouth: wearsOwn("mouth", {
      starts: "starts",
      runs: "strains",
      last: "holds",
      skates: "lets",
      lies: "spent",
      up: "strains",
    }),
  },
  poses: {
    idle: { pose: { farGlove: { turn: 0.7 } } },
    // All of it is in `slidesIn`, as it has its own time.
    "idle hail": {
      pose: { ...IDLE, farGlove: { turn: 0.7 } },
      steps: 6,
    },
    // That hand stays out of the way while the other one pumps.
    windup: { pose: { farGlove: { turn: 0.5 } } },
    strike: { pose: { farGlove: { turn: -0.3 } } },
    rest: { pose: { farGlove: { turn: 0.8 } } },
  },
  own: {
    "windup trick": {
      // So late already! All of it jumps.
      pose: {
        ...closed,
        ...spout(-0.1, 0.05, 0.1, 0.1),
        ...reaches(4.2),
        ...brows(-12, 0.1),
        can: { tall: 0.14, wide: -0.08, y: -14 },
        farFoot: { turn: 0.3, y: -6 },
        nearFoot: { turn: 0.3, y: -6 },
        farGlove: { y: -26, turn: -1 },
        crown: { y: -16 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          // How it runs is in `hurries`: all but its feet stays behind.
          after: STARTS,
          pose: {
            ...LEANS_BACK,
            ...spout(-0.5, -0.4, -0.2, 0),
            ...reaches(2.5),
            can: { turn: 0.2, x: 4, y: -8 },
            farGlove: { turn: 0.2, y: -6 },
          },
          steps: 8,
          ease: easeOut,
        },
        {
          after: 20,
          pose: {
            ...LEANS_BACK,
            ...reaches(3),
            can: { turn: -0.3, x: -16, y: -8, tall: 0.06 },
            farFoot: { x: 14 },
            nearFoot: { x: 12 },
            farGlove: { turn: -0.3, y: -14, x: 8 },
          },
          steps: LAST - 20,
          ease: creep,
        },
        {
          // The last sign: it ducks like a skater, and its feet stand still.
          after: LAST,
          pose: {
            ...LEANS_BACK,
            ...spout(-1.35, -0.25, -0.1, 0),
            ...reaches(3.5),
            ...brows(7, 0.5),
            can: { turn: -0.34, x: -38, y: 4, tall: -0.24, wide: 0.24 },
            farFoot: { x: 36, turn: -0.3 },
            nearFoot: { x: -34, turn: 0.2 },
            farGlove: { turn: -0.2, y: 2, x: 10 },
            crown: { y: 3 },
          },
          steps: 7,
          ease: easeOut,
        },
      ],
    },
    "strike trick": {
      // On its heels, with its spout behind it like a flag. How it rows is in `skates`.
      pose: {
        ...LEANS_BACK,
        ...spout(-1, -0.45, -0.25, -0.1),
        ...reaches(3.4),
        ...brows(-12, -0.3),
        can: { turn: -0.4, x: -6, y: -4, tall: 0.06, wide: 0.04 },
        farFoot: { turn: -0.55, x: 50, y: -3 },
        nearFoot: { turn: -0.55, x: 34, y: -3 },
        farGlove: { turn: -0.3, y: -14, x: 8 },
        cape: { turn: 0.9 },
      },
      steps: 4,
      ease: easeIn,
      next: [],
    },
    "rest dazed": {
      // Its feet go on without it.
      pose: {
        ...ON_ITS_BACK,
        ...spout(-0.6, -0.4, -0.3, 0),
        can: { turn: -1.1, x: 20, y: -74 },
        crown: { y: -44, turn: -0.8 },
      },
      steps: 6,
      ease: easeOut,
      next: [
        { after: 7, pose: ON_ITS_BACK, steps: 8, ease: thump },
        {
          after: IS_UP - 8,
          pose: {
            ...IDLE,
            ...brows(-3, 0),
            can: { turn: 0.14, x: 4, y: 4, tall: -0.12, wide: 0.07 },
            farGlove: { turn: 0.7 },
          },
          steps: 11,
          ease: swingOver,
        },
        {
          after: IS_UP + 4,
          pose: { ...IDLE, ...reaches(HANGS), farGlove: { turn: 0.7 } },
          steps: 8,
          ease: overshoot,
        },
      ],
    },
  },
  stirs: stirsOwn,
  fits: 0.94,
  glow: { color: "#c08a2a", floor: "#ffe27a" },
  splinters: [BUTTER, VIOLET, GLOVE, GOLD, "#fffbd0"],
})
