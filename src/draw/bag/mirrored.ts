/** The same outline on the other side of the middle, and still clockwise. */
export const mirrored = (points: readonly number[]): number[] =>
  Array.from({ length: points.length / 2 }, (_, i) => {
    const at = points.length - 2 - i * 2
    return [-points[at], points[at + 1]]
  }).flat()
