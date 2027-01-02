import { champions } from "@/src/sim/champions"
import { TRICK } from "@/src/sim/champions/champion"
import { tapesOf } from "@/src/sim/champions/tapewyrm"
import { tapeOf } from "@/src/sim/foes/tapewyrm"
import {
  MOUTH,
  PIECE,
  piece,
  PIECES,
  tapewyrm as plain,
} from "../foes/tapewyrm"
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
        a * 46 - b * 7,
        b * 46 + a * 7,
        a * 74,
        b * 74,
        a * 44 + b * 5,
        b * 44 - a * 5,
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
          line([a * 10, b * 10, a * 62, b * 62], 2.4, { strength: 0.6 }),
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

/** How long a piece of its tape is in the room, and in its glass. */
const LONG = PIECE * (champions.tapewyrm?.size ?? 1)
const inGlass = PIECE / (plain.scale ?? 1)

/** Another tape, which runs out at its other end. */
const behind = Object.fromEntries(
  Array.from({ length: PIECES }, (_, i) => [
    `behind${i}`,
    {
      at: [MOUTH[0] - (i + 1) * inGlass, MOUTH[1]] as const,
      glass: recolor(piece, COLORS),
      isLost: true,
      isBehind: true,
    },
  ]),
)

/** As much of a tape as is out, piece by piece. It hums while it is taut. */
const drawnOut = (name: string, out: number, hums: number, isBack: boolean) =>
  Object.fromEntries(
    Array.from({ length: PIECES }, (_, i) => {
      const part = Math.max(0, Math.min(1, out / LONG - i))
      const y = Math.sin(hums * 2.4 + i * 0.6) * (hums ? 2.5 : 0)
      // It grows out of the worm, also where it runs to the left.
      const x = isBack ? (1 - part) * inGlass : 0
      return [`${name}${i}`, { wide: part - 1, tall: part ? 0 : -1, x, y }]
    }),
  )

/** The tape of a court, with more pins on it than there are courtiers. */
export const tapewyrm = dress("tapewyrm", {
  crown: "thimble",
  colors: COLORS,
  parts: {
    ...behind,
    shears: {
      on: "body",
      at: [-40, -24],
      late: 0.3,
      isBehind: true,
      glass: shears,
    },
    thimble: {
      on: "head",
      at: [4, -24],
      late: 0.12,
      hops: 0.5,
      glass: coronet(46, 38, 4, "#7affd0"),
    },
    curls: { on: "head", at: [22, 6], late: 0.25, glass: curls },
  },
  poses: {
    // It bunches up, and its shears open wide. Its mouth stays where the tape is.
    "windup trick": {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { wide: -0.12, tall: 0.07 },
        tail: { x: 26, turn: -0.7 },
        lowerFoot: { x: 16 },
        jaw: { turn: 0.5, y: 8 },
        shears: { wide: 0.3, turn: -0.95, y: 8 },
        thimble: { turn: -0.3 },
        curls: { turn: -0.6 },
      },
      steps: 24,
      ease: overshoot,
    },
    strike: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: 4, tall: -0.06 },
        head: { x: 6 },
        jaw: { turn: 0.36, y: 7 },
        shears: { turn: -0.5 },
      },
      steps: 5,
    },
    "rest dazed": {
      pose: {
        rag: { wide: 0, tall: 0 },
        body: { tall: -0.24, wide: 0.03 },
        head: { y: 8, turn: 0.15 },
        jaw: { turn: 0.3, y: 5 },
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
    const { left, right } = tapesOf(foe)
    const isOwn = foe.attack === TRICK
    const [ahead, back] = foe.facing > 0 ? [right, left] : [left, right]
    const isTaut = foe.mood === "windup" && (isOwn || foe.attack === "reel")
    const hums = isTaut ? foe.moodSteps : 0
    return {
      ...plain.stirs?.(scene),
      ...drawnOut("tape", isOwn ? ahead : tapeOf(foe), hums, false),
      ...drawnOut("behind", isOwn ? back : 0, hums, true),
    }
  },
  glow: { color: "#3a5ad0", floor: "#8ab8ff" },
  splinters: [ROYAL, ROSE, "#f6cc4a", GOLD, STEEL],
})
