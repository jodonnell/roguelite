/*
 * What is nearest to the eye is out of focus, so nobody takes it for something to stand
 * on. That is done once, as it is painted, and costs nothing while it is shown.
 */

/** Blurs all four parts of each pixel along its row, by so many pixels to both sides. */
const alongRows = (
  from: Uint8Array,
  to: Uint8Array,
  width: number,
  height: number,
  reach: number,
) => {
  const count = reach * 2 + 1
  for (let y = 0; y < height; y += 1) {
    for (let part = 0; part < 4; part += 1) {
      const row = y * width * 4 + part
      const at = (x: number) =>
        from[row + Math.max(0, Math.min(width - 1, x)) * 4]
      let sum = 0
      for (let x = -reach; x <= reach; x += 1) sum += at(x)
      for (let x = 0; x < width; x += 1) {
        // Turned on its side, so that the next pass goes along the columns
        to[(x * height + y) * 4 + part] = Math.round(sum / count)
        sum += at(x + reach + 1) - at(x - reach)
      }
    }
  }
}

/** Two rounds of it look like a lens, and one like a shaken hand. */
export const soften = (
  pixels: Uint8Array,
  width: number,
  height: number,
  reach: number,
): void => {
  const turned = new Uint8Array(pixels.length)
  for (let round = 0; round < 2; round += 1) {
    alongRows(pixels, turned, width, height, reach)
    alongRows(turned, pixels, height, width, reach)
  }
}
