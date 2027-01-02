import { TRICK } from "@/src/sim/champions/champion"
import { tapesOf } from "@/src/sim/champions/tapewyrm"
import { TAPE_UP } from "@/src/sim/foes/tapewyrm"
import { piece, tapewyrm as plain } from "../foes/tapewyrm"
import { layTape, PIECES, unitsOf } from "../foes/tapewyrmStirs"
import { line, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { overshoot } from "../pose"
import { coronet, dress, GOLD, recolor } from "./dress"

const ROYAL = "#3a6af0"
const ROSE = "#f08ab8"
const STEEL = "#dfe8ff"

/** Tailor's shears, worn on the back like a pair of wings. */
const shears: Glass = [
  ...[-0.3, 0.36].map((way) => {
    const [a, b] = [Math.cos(way - 1.9), Math.sin(way - 1.9)]
    return {
      points: [
        -b * 9,
        a * 9,
        a * 40 - b * 7,
        b * 40 + a * 7,
        a * 62,
        b * 62,
        a * 38 + b * 5,
        b * 38 - a * 5,
        b * 8,
        -a * 8,
      ],
      colors: [STEEL],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: {
        deep: "#4a5ab0",
        high: "#ffffff",
        round: 6,
        strokes: [
          line([a * 10, b * 10, a * 52, b * 52], 2.4, { strength: 0.6 }),
        ],
      },
    }
  }),
  {
    points: round(0, 0, 8),
    colors: [GOLD],
    light: 1.3,
    outer: 4,
    painted: { deep: "#8a3a3c", high: "#fff2a8" },
  },
]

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

/** The tape of a court, with more pins on it than there are courtiers. */
export const tapewyrm = dress("tapewyrm", {
  crown: "thimble",
  colors: COLORS,
  parts: {
    ...behind,
    shears: {
      on: "roll3",
      at: [-4, -6],
      late: 0.3,
      isBehind: true,
      glass: shears,
    },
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
    // It bunches up, and its shears open wide.
    "windup trick": {
      pose: {
        shears: { wide: 0.3, turn: -0.95, y: 8 },
        thimble: { turn: -0.3 },
        curls: { turn: -0.6 },
      },
      steps: 24,
      ease: overshoot,
    },
    strike: {
      pose: {
        shears: { turn: -0.5 },
      },
      steps: 5,
    },
    "rest dazed": {
      pose: {
        rag: { wide: -0.35, tall: 0 },
        thimble: { x: -10, turn: -0.5, y: 4 },
        shears: { turn: -0.4, y: 10 },
        curls: { turn: 0.5 },
      },
      steps: 7,
      ease: overshoot,
    },
  },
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
