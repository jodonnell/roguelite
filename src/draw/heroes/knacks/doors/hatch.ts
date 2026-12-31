import { Container } from "pixi.js"
import { line, ring, spot, wash } from "@/src/draw/glass/brush"
import { createHalo } from "@/src/draw/glass/halo"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { HATCH_HALF } from "@/src/sim/heroes/knacks/door/hatch"
import { BANG_STEPS, CREAK_STEPS } from "@/src/sim/heroes/knacks/door/slam"
import { BRASS, FRAME, toneOf, WOOD } from "./colors"

/*
 * The cellar hatch lies on the floor: two leaves in a low frame, and somebody has left
 * the light on down there.
 */

const LEAF = HATCH_HALF - 4
const THICK = 15

/** One leaf, from its hinge at 0, 0 to the middle. Its face is seen a little. */
const leaf: Glass = [
  {
    points: [0, 1, 0, -THICK + 2, LEAF - 3, -THICK - 5, LEAF, -3, LEAF, 1],
    colors: [WOOD.color],
    isSharp: true,
    light: 1.2,
    outer: 4.5,
    inner: 2.4,
    cut: (x) => Math.floor(x / 31),
    painted: {
      ...toneOf(WOOD, 7),
      strokes: [
        line([4, -5, LEAF - 6, -9], 1.8, { paint: "#143a58", strength: 0.7 }),
        wash([6, -11, LEAF - 8, -16], 3, 0.5, "light"),
      ],
    },
  },
  ...[14, 58].map((x) => ({
    points: [x - 6, 2, x - 5, -THICK - 1, x + 6, -THICK - 3, x + 7, 2],
    colors: [BRASS.color],
    isSharp: true,
    outer: 3.4,
    painted: {
      ...toneOf(BRASS, 4),
      strokes: [spot(ring(x + 0.5, -7, 2.2).slice(0, 24), "ink")],
    },
  })),
  {
    // A ring to pull it up by.
    points: ring(LEAF - 13, -THICK - 7, 7).slice(0, 24),
    colors: [BRASS.color],
    light: 1.25,
    outer: 3.2,
    painted: toneOf(BRASS, 3),
  },
]
const frame: Glass = [
  {
    points: [
      -HATCH_HALF - 10,
      5,
      -HATCH_HALF - 4,
      -9,
      HATCH_HALF + 4,
      -9,
      HATCH_HALF + 10,
      5,
    ],
    colors: [FRAME.color],
    isSharp: true,
    light: 1.15,
    outer: 4.5,
    inner: 2.6,
    cut: (x) => Math.round(x / 48),
    painted: toneOf(FRAME, 6),
  },
]
/** What is down there: warm, and on its way up in rays of its own. */
const RAYS = [
  [-74, -94, -112],
  [-44, -52, -138],
  [-15, -16, -152],
  [15, 16, -144],
  [44, 54, -126],
  [74, 94, -146],
] as const
const glare: Glass = RAYS.map(([foot, tip, high], i) => ({
  points: [foot - 14, 0, tip - 15, high + 10, tip + 13, high, foot + 14, 0],
  colors: [i % 2 ? "#ffb23e" : "#ffcf5a"],
  isSharp: true,
  light: 1.15,
  outer: 2.4,
  painted: {
    deep: "#e0703a",
    high: "#fff0a0",
    round: 10,
    strokes: [wash([foot, -8, tip, high + 40], 7, 0.5, "light")],
  },
}))
/** Shut, there is light in the crack between them. */
const crack: Glass = [
  {
    points: [-5, -4, -3, -26, 3, -26, 5, -4],
    colors: ["#ffd45a"],
    light: 1.7,
    outer: 2.6,
    painted: { deep: "#ffae4a", high: "#fffbe0", round: 3 },
  },
]

export const hatchPictures = [leaf, frame, glare, crack]

/** How far its leaves are up, in turns: 0 is shut, and a little over 1 upright. */
const upAt = (steps: number) => {
  if (steps < 0) return 0
  if (steps < CREAK_STEPS) {
    const part = steps / CREAK_STEPS
    // They tremble, as something down there pushes.
    return part * 0.1 + Math.abs(Math.sin(steps * 1.9)) * 0.07 * part
  }
  const since = steps - CREAK_STEPS
  if (since < BANG_STEPS) return Math.min(1.14, 0.8 + since * 0.14)
  const back = Math.min(1, (since - BANG_STEPS) / 15)
  return 1.14 * (1 - back ** 2.2)
}

export const createHatch = () => {
  const halo = createHalo(frame, 26)
  halo.tint = "#ffd45a"
  const light = createPart(glare).view
  const leaves = ([-1, 1] as const).map((side) => {
    const one = createPart(leaf).view
    one.position.set(side * (HATCH_HALF - 1), -4)
    one.scale.x = -side
    return { side, one }
  })
  const gap = createPart(crack).view
  const view = new Container({
    children: [
      halo,
      light,
      gap,
      ...leaves.map(({ one }) => one),
      createPart(frame).view,
    ],
  })
  return {
    view,
    /** `steps` since he has called it, or -1. */
    draw(steps: number, wound: number) {
      const up = upAt(steps)
      for (const { side, one } of leaves) one.rotation = side * up * 1.57
      const open = Math.min(1, Math.max(0, up - 0.12) * 1.3)
      light.alpha = open ** 2 * 0.5
      gap.visible = open < 0.2
      light.scale.set(0.86 + open * 0.14, Math.max(0.05, open))
      halo.alpha = 0.35 + wound * 0.4 + open * 0.5
    },
  }
}
