import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"

/*
 * Bits that more than one foe has.
 */

export const NIGHT = "#1a1030"

type More = Omit<Shape, "points" | "colors">

/** Flames and sounds have no lead around them. */
export const NO_LEAD = 0

export const disc = (
  x: number,
  y: number,
  a: number,
  b: number,
  color: string,
  more: More = {},
): Shape => ({ points: ellipse(x, y, a, b, 14), colors: [color], ...more })

/** What a pair of eyes says. */
type Stare = "calm" | "wide" | "angry" | "tired" | "shut" | "dazed"

type Eyes = Readonly<{
  /** The middle of each, from left to right. */
  at: readonly (readonly [number, number])[]
  size: number
  white?: string
  pupil?: string
  /** What the pupils are when it is about to strike. */
  rage?: string
}>

const cross = (x: number, y: number, r: number): Shape["points"] => {
  const thin = r * 0.34
  const points: number[] = []
  for (let i = 0; i < 4; i += 1) {
    const way = Math.PI / 4 + (i * Math.PI) / 2
    const [right, down] = [Math.cos(way), Math.sin(way)]
    points.push(
      x + right * r + down * thin,
      y + down * r - right * thin,
      x + right * r - down * thin,
      y + down * r + right * thin,
      x + (right - down) * thin * 1.1,
      y + (down + right) * thin * 1.1,
    )
  }
  return points
}

/** A look of its own for each mood is one of these, on the same pair of eyes. */
export const eyes = (
  { at, size: r, white = "#fff8e0", pupil = NIGHT, rage = "#ff3a1e" }: Eyes,
  stare: Stare,
): Glass =>
  at.flatMap(([x, y], i): Shape[] => {
    /** Towards the other eye. */
    const inward = i === 0 ? 1 : -1
    const lead = { outer: Math.max(2.6, r * 0.3) }
    const dark = { light: 0.35, outer: 0.8 }
    switch (stare) {
      case "calm":
        return [
          disc(x, y, r, r * 1.1, white, { light: 1.3, ...lead }),
          disc(x + r * 0.28, y + r * 0.1, r * 0.42, r * 0.52, pupil, dark),
        ]
      case "wide":
        return [
          disc(x, y, r * 1.22, r * 1.34, white, { light: 1.5, ...lead }),
          disc(x + r * 0.2, y, r * 0.36, r * 0.4, rage, {
            light: 1,
            outer: 1.6,
          }),
        ]
      case "angry":
        return [
          {
            points: [
              x - inward * r * 1.15,
              y - r * 0.95,
              x + inward * r * 1.1,
              y - r * 0.1,
              x + inward * r * 0.85,
              y + r * 0.8,
              x - inward * r * 0.1,
              y + r * 1.05,
              x - inward * r * 0.95,
              y + r * 0.6,
            ],
            colors: ["#ffd23a"],
            light: 1.7,
            isSharp: true,
            ...lead,
          },
          disc(x + r * 0.2, y + r * 0.3, r * 0.32, r * 0.36, rage, {
            light: 1,
            outer: 1.4,
          }),
        ]
      case "tired":
        return [
          disc(x, y, r, r * 1.05, white, {
            light: 0.8,
            cut: (_, down) => (down < y + r * 0.1 ? 0 : 1),
            inner: 3,
            ...lead,
          }),
          disc(x + r * 0.2, y + r * 0.55, r * 0.34, r * 0.3, pupil, dark),
        ]
      case "shut":
        return [
          {
            points: [
              x - r,
              y - r * 0.35,
              x,
              y + r * 0.25,
              x + r,
              y - r * 0.35,
              x + r,
              y + r * 0.1,
              x,
              y + r * 0.75,
              x - r,
              y + r * 0.1,
            ],
            colors: [pupil],
            light: 0.4,
            outer: 1,
          },
        ]
      case "dazed":
        return [
          disc(x, y, r * 1.1, r * 1.1, white, { light: 0.95, ...lead }),
          {
            points: cross(x, y, r * 0.8),
            colors: [pupil],
            isSharp: true,
            ...dark,
          },
        ]
    }
  })
