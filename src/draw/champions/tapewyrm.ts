import { TRICK } from "@/src/sim/champions/champion"
import { MEASURES, tapesOf } from "@/src/sim/champions/tapewyrm"
import { TAPE_UP } from "@/src/sim/foes/tapewyrm"
import { piece, tapewyrm as plain } from "../foes/tapewyrm"
import { actOf, layTape, PIECES, unitsOf } from "../foes/tapewyrmStirs"
import { line, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import { coronet, dress, GOLD, recolor } from "./dress"

const ROYAL = "#3a6af0"
const ROSE = "#f08ab8"
const STEEL = "#dfe8ff"

/** One half of a tailor's shears, up from its screw, and its edge is on this side. */
const blade = (way: 1 | -1): Glass => [
  {
    points: [
      way * -9,
      6,
      way * -10,
      -40,
      way * 3,
      -96,
      way * 9,
      -44,
      way * 7,
      6,
    ],
    colors: [STEEL],
    isSharp: true,
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#4a5ab0",
      high: "#ffffff",
      round: 6,
      strokes: [
        line([way * 3, -4, way * 3, -46, way * 2, -82], 2.6, {
          strength: 0.6,
        }),
      ],
    },
  },
]
const screw: Glass = [
  {
    points: round(0, 0, 10),
    colors: [GOLD],
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#8a3a3c",
      high: "#fff2a8",
      strokes: [line([-5, 4, 5, -4], 2.6, { strength: 0.8 })],
    },
  },
]
/** So far each of the two is turned: back along its back, or out like a wing. */
const shears = (back: number, front: number) => ({
  bladeBack: { turn: back },
  bladeFront: { turn: front },
})

/** A moustache of measuring tape, waxed. */
const curls: Glass = [
  {
    points: limb([-10, 0, 12, 8, 30, 4, 38, -8, 30, -14], [6, 7, 6, 4, 3]),
    colors: ["#f6cc4a"],
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#a85a3a",
      high: "#fffbc8",
      round: 6,
      strokes: [4, 14, 24].map((x) =>
        spot([x, 0, x + 3, 0, x + 3, 9, x, 9], "ink", { strength: 0.7 }),
      ),
    },
  },
]

const COLORS = {
  "#f6cc4a": ROYAL,
  "#fffbc8": "#b8d8ff",
  "#a85a3a": "#1c1480",
  "#128a62": ROSE,
  "#b4f878": "#fff0e0",
  "#0c2c68": "#8a2a80",
}

/** Another tape, which runs out at its other end. */
const behind = Object.fromEntries(
  Array.from({ length: PIECES }, (_, i) => [
    `behind${i}`,
    { glass: recolor(piece, COLORS), isLost: true, isBehind: true },
  ]),
)

/** It has nothing of a torn tape on it. */
const WHOLE = {
  loops: { wide: -1, tall: -1 },
  rag: { wide: -1, tall: -1 },
}

/** The tape of a court, with more pins on it than there are courtiers. */
export const tapewyrm = dress("tapewyrm", {
  crown: "thimble",
  colors: COLORS,
  parts: {
    ...behind,
    bladeBack: {
      on: "roll3",
      at: [-4, -18],
      late: 0.25,
      isBehind: true,
      glass: blade(-1),
    },
    bladeFront: {
      on: "roll3",
      at: [-4, -18],
      late: 0.35,
      isBehind: true,
      glass: blade(1),
    },
    screw: { on: "roll3", at: [-4, -18], glass: screw },
    thimble: {
      on: "head",
      at: [6, -29],
      late: 0.12,
      hops: 0.5,
      glass: coronet(46, 38, 4, "#7affd0"),
    },
    curls: { on: "head", at: [-2, 7], late: 0.1, glass: curls },
  },
  poses: {
    idle: { pose: shears(-1.25, -0.85) },
    "idle hail": {
      pose: {
        thimble: { y: -30, turn: 0.35, x: 6 },
        curls: { turn: -0.35 },
        ...shears(-1.1, -0.35),
      },
      steps: 12,
      ease: overshoot,
    },
    windup: { pose: shears(-0.9, -0.2) },
    // Both its ends go up, and between them its shears open like a pair of wings.
    "windup trick": {
      pose: {
        ...WHOLE,
        ...shears(-0.2, 0.2),
        thimble: { turn: -0.2 },
        curls: { turn: -0.3 },
      },
      steps: 10,
      next: [
        {
          after: 12,
          steps: 20,
          ease: overshoot,
          pose: {
            ...WHOLE,
            ...shears(-0.38, 0.38),
            thimble: { turn: -0.12 },
            curls: { turn: -0.5 },
          },
        },
        {
          // The last sign: all that it has goes back, and its crown hops.
          after: MEASURES.tells,
          steps: 6,
          ease: easeOut,
          pose: {
            ...WHOLE,
            ...shears(-0.75, 0.75),
            thimble: { y: -12, turn: -0.5 },
            curls: { turn: -1 },
          },
        },
      ],
    },
    // Snip.
    "strike trick": {
      pose: { ...WHOLE, ...shears(-0.05, 0.05), thimble: { turn: 0.3 } },
      steps: 4,
    },
    "windup haul": {
      pose: { ...WHOLE, ...shears(-0.9, 0.2), curls: { turn: 0.3 } },
      steps: 14,
      ease: overshoot,
      next: [
        {
          after: MEASURES.tugs,
          steps: 6,
          ease: easeOut,
          pose: {
            ...WHOLE,
            ...shears(-1.2, 0.85),
            thimble: { y: -12, turn: -0.5 },
            curls: { turn: -1 },
          },
        },
      ],
    },
    strike: {
      pose: {
        ...shears(-1.5, -1.35),
        thimble: { turn: -0.45, x: -5 },
        curls: { turn: -0.7 },
      },
      steps: 5,
    },
    rest: { pose: { ...shears(-1.9, -0.4), thimble: { turn: 0.3, x: 6 } } },
    "rest dazed": {
      pose: {
        rag: { wide: -0.35, tall: 0 },
        thimble: { x: -10, turn: -0.5, y: 4 },
        ...shears(-1.9, 1.5),
        curls: { turn: 0.5 },
      },
      steps: 7,
      ease: overshoot,
    },
  },
  acts: actOf,
  stirs(scene) {
    const { foe } = scene
    const posed = plain.stirs?.(scene) ?? {}
    if (foe.attack !== TRICK) return { ...posed, ...layTape("behind", 0, 0, 0) }
    const units = unitsOf(foe)
    const { left, right } = tapesOf(foe)
    const [ahead, back] = foe.facing > 0 ? [right, left] : [left, right]
    const y = -TAPE_UP * units
    const hums = foe.mood === "windup" && ahead > 0 ? foe.moodSteps : 0
    const mouth = (posed.head?.x ?? 0) + 18
    const tip = ahead * units
    const hides = { wide: -1, tall: -1 }
    return {
      ...posed,
      ...(ahead > 0 && layTape("tape", mouth, tip, y, hums)),
      ...(ahead > 0 && { hook: tip > mouth ? { x: tip, y } : hides }),
      ...layTape("behind", 60, back * units, y, hums, -1),
    }
  },
  glow: { color: "#3a5ad0", floor: "#8ab8ff" },
  splinters: [ROYAL, ROSE, "#f6cc4a", GOLD, STEEL],
})
