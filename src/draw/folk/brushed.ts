import { pane } from "../finds/look"
import { line, type Painted, type Stroke } from "../glass/brush"
import type { Shape } from "../glass/paintPart"
import type { Points } from "../glass/shapes"

type Brushed = Omit<Partial<Shape>, "points" | "colors" | "painted"> &
  Readonly<{ painted?: Painted }>

/** Smaller than this, a brush would only make it dirty. */
const LEAST = 15

const sizeOf = (points: Points) => {
  const across = points.filter((_, i) => i % 2 === 0)
  const down = points.filter((_, i) => i % 2 === 1)
  return Math.min(
    Math.max(...across) - Math.min(...across),
    Math.max(...down) - Math.min(...down),
  )
}

/** A pane of one of the folk: round, and with a brush over it. */
export const brushed = (
  points: Points,
  colors: string | readonly string[],
  { painted, ...more }: Brushed = {},
): Shape => {
  const isSmall = !painted && sizeOf(points) < LEAST
  return pane(points, colors, {
    outer: 4.4,
    ...more,
    ...(isSmall ? {} : { painted: { hatch: 0.12, ...painted } }),
  })
}

/** Short strokes that all lie the same way, each beside the last: fur, or hair. */
export const furOf = (
  places: readonly (readonly [number, number])[],
  [across, down]: readonly [number, number],
  more: Partial<Omit<Stroke, "points">> = {},
): Stroke[] =>
  places.map(([x, y], i) => {
    const long = 0.8 + ((i * 7) % 5) * 0.12
    return line(
      [
        x,
        y,
        x + across * 0.5 * long + down * 0.12,
        y + down * 0.5 * long,
        x + across * long,
        y + down * long,
      ],
      2.2,
      { strength: 0.55, ...more },
    )
  })
