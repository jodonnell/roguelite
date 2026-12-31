import { Container } from "pixi.js"
import { line, wash } from "@/src/draw/glass/brush"
import { createHalo } from "@/src/draw/glass/halo"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { SPIN_STEPS } from "@/src/sim/heroes/knacks/door/revolving"
import { CREAK_STEPS, SLAM_REACH } from "@/src/sim/heroes/knacks/door/slam"
import { BRASS, FRAME, toneOf, WOOD } from "./colors"

/*
 * The revolving door: four wings around a pole, under a cap of brass. Seen from the
 * side a wing is as wide as it is turned to us, and only that wide does it hit.
 */

const HIGH = 122
/** Folded, its wings reach this far. */
const FOLDED = 50

const wing: Glass = [
  {
    points: [
      0,
      0,
      0,
      -HIGH,
      SLAM_REACH - 10,
      -HIGH + 6,
      SLAM_REACH,
      -HIGH + 18,
    ].concat([SLAM_REACH, -10, SLAM_REACH - 8, 0]),
    colors: [FRAME.color],
    isSharp: true,
    outer: 5,
    painted: toneOf(FRAME, 9),
  },
  {
    points: [11, -13, 11, -HIGH + 13, 132, -HIGH + 21, 133, -13],
    colors: ["#5fcfae", WOOD.color],
    isSharp: true,
    light: 1.25,
    outer: 3.6,
    inner: 2.4,
    cut: (x, y) => (y > -58 ? 1 : 0) + (x > 72 ? 2 : 0),
    painted: {
      ...toneOf(WOOD, 18),
      strokes: [
        wash([30, -96, 62, -26], 9, 0.45, "light"),
        wash([88, -92, 112, -34], 6, 0.35, "light"),
      ],
    },
  },
  {
    // One pushes here.
    points: [14, -52, 130, -52, 130, -64, 14, -64],
    colors: [BRASS.color],
    isSharp: true,
    light: 1.2,
    outer: 3.4,
    painted: toneOf(BRASS, 5),
  },
]
const pole: Glass = [
  {
    points: [-6, 0, -6, -HIGH - 4, 6, -HIGH - 4, 6, 0],
    colors: [BRASS.color],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: toneOf(BRASS, 5),
  },
]
const cap: Glass = [
  {
    points: [
      -60,
      -HIGH,
      -56,
      -HIGH - 13,
      -30,
      -HIGH - 22,
      0,
      -HIGH - 26,
      30,
      -HIGH - 22,
      56,
      -HIGH - 13,
      60,
      -HIGH,
    ],
    colors: [BRASS.color],
    light: 1.15,
    outer: 5,
    inner: 2.6,
    cut: (x) => Math.round(x / 36),
    painted: {
      ...toneOf(BRASS, 9),
      strokes: [
        line([-52, -HIGH - 6, 0, -HIGH - 9, 52, -HIGH - 6], 2, {
          strength: 0.7,
        }),
      ],
    },
  },
]
const step: Glass = [
  {
    points: [-60, 4, -54, -8, 54, -8, 60, 4],
    colors: [FRAME.color],
    isSharp: true,
    light: 1.1,
    outer: 4.5,
    painted: toneOf(FRAME, 5),
  },
]

export const revolvingPictures = [wing, pole, cap, step]

const WINGS = 4
const TURN = Math.PI * 2

/** How far it has turned after so many steps, and how wide its wings are out. */
const turnedAt = (steps: number, spins: number) => {
  const from = 0.5
  if (steps < 0) return { turn: from, wide: FOLDED }
  const creaks = Math.min(1, steps / CREAK_STEPS)
  const wide = FOLDED + (SLAM_REACH - FOLDED) * creaks ** 2
  // It gets going with a groan, and then each turn is half of a round.
  const begun = from - creaks ** 2 * 0.5
  if (steps < CREAK_STEPS) return { turn: begun, wide }
  const since = steps - CREAK_STEPS
  const turn = -(spins + Math.min(1, since / SPIN_STEPS)) * Math.PI
  // It is spent, and folds up again.
  const rests = Math.max(0, Math.min(1, (since - SPIN_STEPS + 4) / 9))
  return { turn, wide: SLAM_REACH - (SLAM_REACH - FOLDED) * rests }
}

export const createRevolving = () => {
  const halo = createHalo(cap, 26)
  halo.tint = "#8affdc"
  const wings = Array.from({ length: WINGS }, () => createPart(wing).view)
  const pin = createPart(pole).view
  const turning = new Container({ children: [...wings, pin] })
  turning.sortableChildren = true
  const view = new Container({
    children: [halo, createPart(step).view, turning, createPart(cap).view],
  })
  return {
    view,
    draw(steps: number, spins: number, wound: number) {
      const { turn, wide } = turnedAt(steps, spins)
      wings.forEach((one, i) => {
        const at = turn + (i / WINGS) * TURN
        const [across, near] = [Math.cos(at), Math.sin(at)]
        const size = (across * wide) / SLAM_REACH
        one.scale.x = Math.abs(size) < 0.03 ? 0.03 : size
        // What is behind is smaller, and in the shade.
        one.scale.y = 1 + near * 0.05
        one.zIndex = near
        one.tint = near < 0 ? "#8a86c8" : "#ffffff"
      })
      halo.alpha = 0.35 + wound * 0.5 + (steps >= CREAK_STEPS ? 0.3 : 0)
    },
  }
}
