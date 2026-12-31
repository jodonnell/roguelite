/** Points around an ellipse, for the outline of a pane. */
export const oval = (
  x: number,
  y: number,
  wide: number,
  high = wide,
  count = 10,
): number[] =>
  Array.from({ length: count }, (_, i) => {
    const way = (i / count) * Math.PI * 2
    return [x + Math.cos(way) * wide, y + Math.sin(way) * high]
  }).flat()

export const box = (x: number, y: number, width: number, height: number) => [
  x,
  y,
  x + width,
  y,
  x + width,
  y + height,
  x,
  y + height,
]

/** Cuts a disc into so many pieces of cake. */
export const slices = (count: number) => (x: number, y: number) =>
  Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1) * count) % count
