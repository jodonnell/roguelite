import type { Glass } from "@/src/draw/glass/paintPart"

type Place = Readonly<{ size?: number; tilt?: number; x?: number; y?: number }>

/** The same glass, larger or smaller, turned, and put somewhere else. */
export const placed = (
  glass: Glass,
  { size = 1, tilt = 0, x = 0, y = 0 }: Place,
): Glass => {
  const right = Math.cos(tilt) * size
  const down = Math.sin(tilt) * size
  const move = (points: readonly number[]) =>
    points.map((value, i) =>
      i % 2
        ? points[i - 1] * down + value * right + y
        : value * right - points[i + 1] * down + x,
    )
  return glass.map(({ cut, ...shape }) => ({
    ...shape,
    points: move(shape.points),
    ...(cut && {
      cut: (atX: number, atY: number) => {
        const [wide, high] = [atX - x, atY - y]
        const far = size ** 2
        return cut(
          (wide * right + high * down) / far,
          (high * right - wide * down) / far,
        )
      },
    }),
    ...(shape.painted && {
      painted: {
        ...shape.painted,
        strokes: shape.painted.strokes?.map((stroke) => ({
          ...stroke,
          points: move(stroke.points),
        })),
      },
    }),
  }))
}
