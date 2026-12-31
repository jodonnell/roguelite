import { line, ring, spot, type Stroke, wash } from "./brush"
import type { Glass, Shape } from "./paintPart"

/** The light of eyes whose pupils move, or are too small for more than this. */
export const EYE_LIGHT = "#ffc84a"

/** What an eye says. */
export type Look =
  "calm" | "sly" | "tired" | "angry" | "wide" | "dazed" | "shut"

type Eye = Readonly<{
  x: number
  y: number
  size: number
  /** It glows in this color, and is this bright in its middle. */
  color: string
  high: string
  /** 1 if the other eye is to the right of it, and -1 if to the left. */
  inward: 1 | -1
  /** What it looks out of. Without one there is no hollow around it. */
  dark?: string
  pupil?: string
  hasLash?: boolean
}>

/**
 * An eye that is a small lamp in the dark: no white in it, but a deep rim, a
 * glowing iris, a pupil that looks ahead, and one point of light.
 */
export const lampEye = (
  {
    x,
    y,
    size: r,
    color,
    high,
    inward,
    dark,
    pupil = "#1c0a24",
    hasLash = false,
  }: Eye,
  look: Look,
): Glass => {
  /** Places in it, where 1 is its edge and towards the other eye is ahead. */
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? y + value * r : x + value * r * inward))
  const oval = (a: number, b: number, cx = 0, cy = 0) =>
    ring(x + cx * r, y + cy * r, a * r, b * r).slice(0, 24)

  const hollow: Shape[] = dark
    ? [
        {
          points: oval(1.45, 1.5),
          colors: [dark],
          light: 0.5,
          outer: 0,
          painted: {},
        },
      ]
    : []
  const lamp = (
    points: readonly number[],
    strokes: readonly Stroke[],
    light = 1.62,
  ): Shape => ({
    points,
    colors: [color],
    light,
    outer: Math.max(1.6, r * 0.2),
    painted: { deep: color, high, relief: 0.5, strokes },
  })
  const pupilAt = (cx: number, cy: number, a = 0.34, b = 0.56) => [
    spot(oval(a, b, cx, cy), pupil as `#${string}`),
    spot(oval(0.15, 0.17, cx - 0.2, cy - 0.32), "#ffffff"),
  ]
  const lash = (points: readonly number[]): Shape[] =>
    hasLash
      ? [
          {
            points: at(points),
            colors: [pupil],
            light: 0.4,
            outer: 0,
            isSharp: false,
            painted: {},
          },
        ]
      : []

  switch (look) {
    case "calm":
      return [
        ...hollow,
        lamp(
          at([
            -1.05, 0, -0.5, -0.8, 0.4, -0.95, 1, -0.25, 0.7, 0.8, -0.2, 1.05,
          ]),
          [
            wash(at([-0.5, 0.7, 0.5, 0.65]), r * 0.6, 0.4, "light"),
            ...pupilAt(0.24, 0.05, 0.36, 0.6),
          ],
        ),
        // A heavy lid says that it knows something.
        ...lash([
          -1.9, -0.85, -1.15, -0.95, -0.4, -1.35, 0.5, -1.4, 1.25, -0.45, 0.9,
          -0.45, 0.4, -0.72, -0.5, -0.55, -1.1, -0.1,
        ]),
      ]
    case "sly":
      // The lid goes straight across, and it looks out from under it.
      return [
        ...hollow,
        lamp(
          at([
            -1.35, -0.35, -0.4, -0.5, 0.6, -0.4, 1.2, 0.05, 0.7, 0.75, -0.2,
            0.85, -1, 0.4,
          ]),
          pupilAt(0.3, 0.12, 0.3, 0.55),
        ),
      ]
    case "wide":
      return [
        ...hollow,
        lamp(oval(1.2, 1.3), pupilAt(0.15, 0, 0.26, 0.3), 1.75),
      ]
    case "tired":
      return [
        ...hollow,
        lamp(
          at([
            -1.05, 0.35, -0.2, 0, 0.95, -0.3, 0.8, 0.7, -0.1, 1.05, -0.8, 0.85,
          ]),
          pupilAt(0.24, 0.45, 0.32, 0.36),
          1.2,
        ),
        ...lash([
          -1.6, 0.35, -1, 0.1, -0.2, -0.3, 1.1, -0.6, 1, -0.2, -0.2, 0.15, -1,
          0.5,
        ]),
      ]
    case "angry":
      return [
        ...hollow,
        lamp(
          at([-1.2, -1, -0.2, -0.55, 1.1, 0.1, 0.8, 0.8, 0, 1, -0.9, 0.55]),
          pupilAt(0.24, 0.25, 0.28, 0.42),
          1.8,
        ),
        ...lash([
          -1.8, -1.55, -1.1, -1.35, -0.1, -0.95, 1.3, -0.1, 1, 0.1, -0.2, -0.5,
          -1.2, -0.85,
        ]),
      ]
    case "dazed":
      return [
        ...hollow,
        lamp(
          oval(1.1, 1.1),
          [
            line(
              Array.from({ length: 16 }, (_, i) => i * 0.75).flatMap((turn) => [
                x + Math.cos(turn) * r * (0.1 + turn * 0.075),
                y + Math.sin(turn) * r * (0.1 + turn * 0.075),
              ]),
              r * 0.24,
              { width: [r * 0.22], paint: pupil as `#${string}` },
            ),
          ],
          1.1,
        ),
      ]
    case "shut":
      return [
        ...hollow,
        lamp(
          at([
            -1.2, -1.15, 0.2, -0.6, 1.35, 0.05, 0.2, 0.7, -1.2, 1.2, -1.1, 0.45,
            -0.2, 0.05, -1.1, -0.4,
          ]),
          [],
          1.8,
        ),
      ]
  }
}
