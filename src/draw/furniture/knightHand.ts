import { Container } from "pixi.js"
import { HAND_WIDTH } from "@/src/sim/furniture/knightHand"
import { placeOf } from "../between"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const STEEL = ["#7f95b4", "#6f86a8", "#8fa4c0", "#647a9c"]
const TRIM = ["#c9963a", "#b8852e"]
const W = HAND_WIDTH / 2
/** His shoulder, from where his hand lies on his knee. */
const SHOULDER = { x: -262, y: -470 }
const UPPER = 330
const FORE = 330

/** The palm, held flat, with its fingers out, away from him, and curled up at the tips. */
const palm: Glass = [
  ...[0, 1, 2].map((i) => ({
    points: [
      -W + 4 + i * 44,
      8,
      -W + 46 + i * 44,
      8,
      -W + 52 + i * 44,
      40,
      -W + 34 + i * 44,
      62,
      -W + 12 + i * 44,
      48,
    ],
    colors: STEEL,
    light: 0.6,
    outer: 5,
    cut: (_: number, y: number) => (y < 34 ? i : i + 4),
  })),
  {
    points: [-W + 118, 8, W - 6, 8, W, 40, W - 34, 74, -W + 140, 66],
    colors: STEEL,
    isSharp: true,
    light: 0.64,
    outer: 6,
    cut: (x, y) => Math.floor(x / 34) + (y > 38 ? 9 : 0),
  },
  lip(-W, W),
]
/** From 0 to the right, with a cuff at its end where the hand is. */
const bone = (long: number, thick: number, hasCuff: boolean): Glass => [
  {
    points: [
      0,
      -thick * 0.8,
      long * 0.5,
      -thick,
      long,
      -thick * 0.7,
      long,
      thick * 0.7,
      long * 0.5,
      thick,
      0,
      thick * 0.8,
    ],
    colors: STEEL,
    light: 0.5,
    outer: 6,
    cut: (x, y) => Math.floor(x / 58) + (y > 0 ? 11 : 0),
  },
  ...(hasCuff
    ? [
        {
          points: [
            long - 84,
            -thick * 1.2,
            long - 8,
            -thick * 1.5,
            long - 8,
            thick * 1.5,
            long - 84,
            thick * 1.2,
          ],
          colors: TRIM,
          isSharp: true,
          light: 0.6,
          outer: 6,
          cut: (_: number, y: number) => Math.floor((y + 90) / 30),
        },
      ]
    : []),
]
const upperArm = bone(UPPER, 52, false)
const foreArm = bone(FORE, 46, true)
const joint: Glass = [
  {
    points: oval(0, 0, 62, 62, 16),
    colors: STEEL,
    light: 0.56,
    outer: 6,
    cut: slices(8),
  },
  { points: oval(0, 0, 22), colors: TRIM, light: 0.75, outer: 5 },
]

export const knightHand: FurnitureLook = {
  glasses: [palm, upperArm, foreArm, joint],
  create(piece) {
    const upper = createPart(upperArm).view
    const fore = createPart(foreArm).view
    const elbow = createPart(joint).view
    const hand = createPart(palm).view
    hand.scale.x = -1
    const view = new Container({ children: [upper, fore, elbow, hand] })
    const shoulder = {
      x: piece.homeX + SHOULDER.x,
      y: piece.homeY + SHOULDER.y,
    }
    return {
      view,
      draw(_, alpha) {
        const at = placeOf(piece, alpha)
        const trembles = piece.state === "lifts" || piece.state === "sinks"
        const shake = trembles ? Math.sin(piece.steps * 1.7) * 1.2 : 0
        hand.position.set(at.x + shake, at.y)
        // Two bones from the shoulder to the wrist, with the elbow out behind.
        const wrist = { x: at.x - W + 20 + shake, y: at.y + 38 }
        const x = wrist.x - shoulder.x
        const y = wrist.y - shoulder.y
        const far = Math.min(UPPER + FORE - 1, Math.hypot(x, y))
        const way = Math.atan2(y, x)
        const bend = Math.acos(
          (UPPER ** 2 + far ** 2 - FORE ** 2) / (2 * UPPER * far),
        )
        const turn = way - bend
        const joined = {
          x: shoulder.x + Math.cos(turn) * UPPER,
          y: shoulder.y + Math.sin(turn) * UPPER,
        }
        upper.position.copyFrom(shoulder)
        upper.rotation = turn
        elbow.position.copyFrom(joined)
        fore.position.copyFrom(joined)
        fore.rotation = Math.atan2(wrist.y - joined.y, wrist.x - joined.x)
      },
    }
  },
}
