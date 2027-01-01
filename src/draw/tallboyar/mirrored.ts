import type { Glass } from "../glass/paintPart"
import { flipped } from "../glass/shapes"

/** The same glass, seen from its other side. */
export const mirrored = (glass: Glass): Glass =>
  glass.map((shape) => {
    const { points, cut, painted } = shape
    return {
      ...shape,
      points: flipped(points),
      ...(cut && { cut: (x: number, y: number) => cut(-x, y) }),
      ...(painted?.strokes && {
        painted: {
          ...painted,
          strokes: painted.strokes.map((stroke) => ({
            ...stroke,
            points: flipped(stroke.points),
          })),
        },
      }),
    }
  })
