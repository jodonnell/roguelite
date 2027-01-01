import { alongLines, line, ring, wash } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** What it has been stamped with: a clock without numbers. */
const clock = (color: string, light: number) => [
  pane(ring(4, 14, 27).slice(0, 24), color, {
    light,
    outer: 5,
    painted: {
      deep: "#5a68b0",
      high: "#ffffff",
      round: 12,
      strokes: [
        line([4, 14, 4, -4], 5, { width: [5] }),
        line([4, 14, 16, 20], 5, { width: [5] }),
      ],
    },
  }),
]

const parcelWith = (
  paper: string,
  high: string,
  face: string,
  light: number,
): Glass => [
  pane(limb([-6, -44, -30, -70, -44, -52, -10, -42], [5, 6, 6, 4]), "#8a78e8", {
    outer: 5,
  }),
  pane(limb([2, -44, 24, -74, 44, -56, 8, -42], [5, 6, 6, 4]), "#a494ff", {
    outer: 5,
  }),
  pane([-62, -40, 58, -46, 64, 56, -58, 62], [paper], {
    isSharp: true,
    light,
    painted: {
      deep: "#5a3068",
      high,
      round: 20,
      hatch: 0.12,
      strokes: [
        line([-60, -22, -20, -26, 0, -24], 3, { strength: 0.6 }),
        line([30, 58, 40, 40, 62, 34], 3, { strength: 0.6 }),
        wash([-50, 52, 0, 54, 54, 48], 14, 0.35),
      ],
    },
  }),
  pane([-12, -44, 6, -44, 10, 60, -8, 61], "#8a78e8", {
    isSharp: true,
    outer: 4,
    painted: { deep: "#3a2080", high: "#dcd4ff", round: 5 },
  }),
  ...clock(face, light + 0.2),
]

/** Within 65 of 0, 0. */
export const parcel = parcelWith("#c88a54", "#ffe0a4", "#e8f0ff", 1.15)
/** It is about to burst, and that hurts. */
export const hotParcel = parcelWith("#ff4a38", "#ffd890", "#fff4c8", 1.5)

/**
 * A crest of the wave that runs to the right along the floor. Its foot is at 0, 0, and
 * it is 100 high. It curls over, so that nobody takes it for spikes.
 */
export const crest: Glass = [
  pane(
    [
      -34, 0, -28, -36, -12, -74, 16, -98, 42, -88, 48, -66, 34, -56, 28, -70,
      14, -66, 8, -40, 16, -14, 34, 0,
    ],
    ["#ffe08a", "#ffc65a", "#fff2bc"],
    {
      light: 1.45,
      outer: 6,
      cut: alongLines([-24, 10, -10, -44, 22, -96]),
      painted: {
        deep: "#b8607c",
        high: "#ffffff",
        round: 14,
        strokes: [line([-2, -8, -6, -40, 12, -78], 4, { strength: 0.6 })],
      },
    },
  ),
]

export const tickingParcel: FindLook = {
  colors: ["#ffd46a", "#fff2bc", "#a494ff"],
  emblem: parcel.map((shape) => ({
    ...shape,
    points: shape.points.map((at) => at * 1.18),
  })),
}
