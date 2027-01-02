import { expect, it } from "vitest"
import { soften } from "@/src/draw/glass/soften"

const WIDTH = 24
const HEIGHT = 16
const REACH = 2
/** How far two rounds of it can carry anything. */
const FARTHEST = REACH * 2

it("softens what has an edge, to all sides alike, and leaves the rest alone", () => {
  const pixels = new Uint8Array(WIDTH * HEIGHT * 4)
  const [x, y] = [10, 8]
  const alphaAt = (right: number, down: number) =>
    pixels[((y + down) * WIDTH + x + right) * 4 + 3]
  pixels[(y * WIDTH + x) * 4 + 3] = 255
  soften(pixels, WIDTH, HEIGHT, REACH)

  expect(alphaAt(0, 0)).toBeGreaterThan(alphaAt(2, 0))
  expect(alphaAt(2, 0)).toBeGreaterThan(0)
  expect(alphaAt(2, 0)).toBe(alphaAt(-2, 0))
  expect(alphaAt(2, 0)).toBe(alphaAt(0, 2))
  expect(alphaAt(FARTHEST + 1, 0)).toBe(0)
  expect(alphaAt(0, FARTHEST + 1)).toBe(0)
})

it("leaves a plain color as it is, up to the edge", () => {
  const pixels = new Uint8Array(WIDTH * HEIGHT * 4).fill(90)
  soften(pixels, WIDTH, HEIGHT, REACH)
  expect(new Set(pixels)).toEqual(new Set([90]))
})
