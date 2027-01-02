import { type Look, lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"

type Eyes = Readonly<{
  /** From the middle of each to the middle between them, and how high they are. */
  apart: number
  y: number
  size: number
  color: string
  high: string
  hasLash?: boolean
}>

/** Two eyes, each with a look of its own: the far one and the near one. */
export const twoEyes = (
  { apart, y, size, color, high, hasLash }: Eyes,
  far: Look,
  near: Look,
): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * apart,
        y,
        size,
        color,
        high,
        inward: side < 0 ? 1 : -1,
        hasLash,
      },
      side < 0 ? far : near,
    ),
  )

/** Two eyes that laugh: nothing is left of them but two arches of light. */
export const gladEyes = ({ apart, y, size: r, color, high }: Eyes): Glass =>
  [-1, 1].map((side) => ({
    points: [
      -1.25, 0.55, -0.8, -0.45, 0, -0.95, 0.8, -0.45, 1.25, 0.55, 0.7, 0.45, 0,
      -0.2, -0.7, 0.45,
    ].map((by, i) => (i % 2 ? y + by * r : side * apart + by * r)),
    colors: [color],
    light: 1.7,
    outer: 1.8,
    painted: { deep: color, high, relief: 0.5 },
  }))
