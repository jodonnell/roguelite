import type { Foe } from "@/src/sim/foes/foe"
import { clerkOf } from "@/src/sim/foes/stenotaphMind"
import { line, ring } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * What is to be seen on the Stenotaph himself if he has thought of something: the empty
 * plate on his chest has a sign for it, and a full stop hangs ready at his pen.
 */

const INKY = "#3d4fc4"
const INK_HIGH = "#b8c8ff"
const LEVEL = -Math.PI

const blot = (size: number): Glass => [
  {
    points: ring(0, 0, size, size).slice(0, 24),
    colors: [INKY],
    light: 1.35,
    outer: 4,
    painted: {
      deep: "#1a1050",
      high: INK_HIGH,
      round: size * 0.7,
      strokes: [
        line([size * 0.1, -size * 0.55, size * 0.5, -size * 0.3], 4, {
          paint: "light",
        }),
      ],
    },
  },
]

/** A page of ink, with one column in it that is clean. */
const column: Glass = [-1, 1].flatMap((side) => [
  {
    points: [side * 12, -17, side * 36, -17, side * 36, 17, side * 12, 17],
    colors: [INKY],
    light: 1.25,
    outer: 3,
    isSharp: true,
    painted: {
      deep: "#1a1050",
      high: INK_HIGH,
      round: 6,
      strokes: [-8, 0, 8].map((y) =>
        line([side * 15, y, side * 33, y], 2.4, { paint: "light" }),
      ),
    },
  },
])

const ON_PLATE = { isLost: true, on: "slab", at: [4, -90] } as const

export const signs = {
  signStop: { ...ON_PLATE, glass: blot(15) },
  signStays: { ...ON_PLATE, glass: column },
} satisfies FoeGlass["parts"]

/** At the nib of his pen, and too large for it. */
export const drop = {
  isLost: true,
  on: "quill",
  at: [-24, 6],
  glass: blot(13),
} satisfies FoeGlass["parts"][string]

/** What isn't there has no width. */
export const signsOf = (foe: Foe) => {
  const { idea } = clerkOf(foe)
  const isStop = idea === "stop"
  const hasStopped = foe.attack === "stop" && foe.mood !== "windup"
  return {
    signStop: { wide: isStop ? 0 : -1 },
    signStays: { wide: idea === "stays" ? 0 : -1 },
    // It swells as he lifts it, and then it has fallen.
    drop: {
      wide: isStop && !hasStopped ? swells(foe) : -1,
      tall: isStop ? swells(foe) : 0,
    },
  }
}
const swells = ({ attack, mood, moodSteps }: Foe) =>
  attack === "stop" && mood === "windup" ? Math.min(0.7, moodSteps / 60) : 0

export const ideaPoses: FoeGlass["poses"] = {
  // His pen goes straight up, with all that it has to say hanging from it.
  "windup stop": {
    pose: {
      nearArm: { turn: 3.55 },
      nearFore: { turn: -0.55 },
      farArm: { turn: 0.5 },
      farFore: { turn: -1.3 },
      quill: { turn: LEVEL - 3 },
      all: { tall: 0.07, turn: -0.07 },
    },
    steps: 22,
    ease: creep,
  },
  "strike stop": {
    pose: {
      nearArm: { turn: -0.6 },
      nearFore: { turn: 0.5 },
      farArm: { turn: 0.3 },
      farFore: { turn: 0.2 },
      quill: { turn: -1.6 },
      all: { tall: -0.12, wide: 0.05, turn: 0.08 },
    },
    steps: 4,
  },
  // Both arms go wide, over the whole page.
  "windup stays": {
    pose: {
      nearArm: { turn: 3.2 },
      nearFore: { turn: 0.1 },
      farArm: { turn: -3.2 },
      farFore: { turn: 0.1 },
      quill: { turn: LEVEL - 3.2 },
      all: { tall: 0.05 },
    },
    steps: 26,
    ease: creep,
  },
  "strike stays": {
    pose: {
      nearArm: { turn: -0.7 },
      nearFore: { turn: 0.4 },
      farArm: { turn: 0.7 },
      farFore: { turn: -0.4 },
      quill: { turn: LEVEL },
      all: { tall: -0.07, wide: 0.05 },
    },
    steps: 5,
  },
}
