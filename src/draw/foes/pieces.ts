import type { Glass, Shape } from "../glass/paintPart"
import { lampEye } from "../glass/gaze"
import { round } from "../glass/brush"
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

/** A dark mouth with its middle here, which opens as wide and as tall as it is told to. */
export const mouthAt =
  (x: number, y: number, outer = 2.6) =>
  (a: number, b: number): Glass => [
    {
      points: round(x, y, a, b),
      colors: [NIGHT],
      light: 0.4,
      outer,
      painted: {},
    },
  ]

/** What a pair of eyes says. */
type Stare = "calm" | "wide" | "angry" | "tired" | "shut" | "dazed"

type Eyes = Readonly<{
  /** The middle of each, from left to right. */
  at: readonly (readonly [number, number])[]
  size: number
  pupil?: string
  /** It means no harm, also with eyes that are wide or angry. */
  isHarmless?: boolean
}>

/** Shut in peace: a lid that hangs, with no light under it. */
const asleep = (x: number, y: number, r: number, lid: string): Shape => ({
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
  colors: [lid],
  light: 0.4,
  outer: 1,
})

/**
 * A look of its own for each mood is one of these, on the same pair of eyes. They
 * are small lamps, as those of all others are, and red ones when it strikes.
 */
export const eyes = (
  { at, size, pupil = NIGHT, isHarmless = false }: Eyes,
  stare: Stare,
): Glass =>
  at.flatMap(([x, y], i): Glass => {
    if (stare === "shut") return [asleep(x, y, size, pupil)]
    const strikes = !isHarmless && (stare === "wide" || stare === "angry")
    return lampEye(
      {
        x,
        y,
        size,
        color: strikes ? "#ff4a24" : "#ffc23a",
        high: strikes ? "#ffc070" : "#fff8c0",
        inward: i === 0 ? 1 : -1,
        dark: NIGHT,
        pupil,
      },
      stare,
    )
  })
