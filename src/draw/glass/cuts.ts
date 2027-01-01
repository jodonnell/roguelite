import { scatter } from "./noise"

/** Says which pane of a shape a point is in, by any whole number for each. */
export type Cut = (x: number, y: number) => number

export const whole: Cut = () => 0

/** Courses of stones, each course begun somewhere else. */
export const bricks =
  (width: number, height: number, seed = 1): Cut =>
  (x, y) => {
    const course = Math.floor(y / height)
    const from = scatter(course, seed) * width
    return (course + 64) * 97 + Math.floor((x + from) / width) + 8
  }

export const strips = (angle: number, width: number): Cut => {
  const right = Math.cos(angle)
  const down = Math.sin(angle)
  return (x, y) => Math.floor((x * right + y * down) / width) + 2000
}

/** Rays around a point, in rings that end at each of `radii`. */
export const fan =
  (x: number, y: number, rays: number, radii: readonly number[] = []): Cut =>
  (px, py) => {
    // `Math.hypot` takes several times as long, and this is asked for with every pixel.
    const far = Math.sqrt((px - x) ** 2 + (py - y) ** 2)
    let ring = 0
    while (ring < radii.length && far > radii[ring]) ring += 1
    const count = ring === 0 && radii.length > 0 ? 1 : rays * (ring > 2 ? 2 : 1)
    const turn = Math.atan2(py - y, px - x) / (Math.PI * 2) + 1
    const ray = Math.floor((turn + ((ring & 1) * 0.5) / count) * count) % count
    return ring * 131 + ray
  }

/** Pieces of all shapes, about `size` wide. */
export const shards = (size: number, seed = 1): Cut => {
  const near = new Float64Array(18)
  const keys = new Int32Array(9)
  let column = NaN
  let row = NaN
  return (x, y) => {
    const i = Math.floor(x / size)
    const j = Math.floor(y / size)
    if (i !== column || j !== row) {
      column = i
      row = j
      for (let n = 0; n < 9; n += 1) {
        const across = i + (n % 3) - 1
        const down = j + Math.floor(n / 3) - 1
        const key = (across + 90) * 211 + down + 90
        keys[n] = key
        near[n * 2] = (across + 0.15 + 0.7 * scatter(key, seed)) * size
        near[n * 2 + 1] = (down + 0.15 + 0.7 * scatter(key, seed + 9)) * size
      }
    }
    let best = Infinity
    let found = 0
    for (let n = 0; n < 9; n += 1) {
      const far = (x - near[n * 2]) ** 2 + (y - near[n * 2 + 1]) ** 2
      if (far < best) {
        best = far
        found = keys[n]
      }
    }
    return found
  }
}
