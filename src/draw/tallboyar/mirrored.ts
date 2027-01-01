import type { Glass } from "../glass/paintPart"

const turned = (points: readonly number[]) =>
  points.map((value, i) => (i % 2 ? value : -value))

/** The same glass, seen from its other side. */
export const mirrored = (glass: Glass): Glass =>
  glass.map((shape) => {
    const { points, cut, painted } = shape
    return {
      ...shape,
      points: turned(points),
      ...(cut && { cut: (x: number, y: number) => cut(-x, y) }),
      ...(painted?.strokes && {
        painted: {
          ...painted,
          strokes: painted.strokes.map((stroke) => ({
            ...stroke,
            points: turned(stroke.points),
          })),
        },
      }),
    }
  })
