import { type Parts, coverOf } from "@/src/draw/glass/cover"

const WIDTH = 320
const HEIGHT = 180

/** Glass that is as much there as this says for each pixel, from 0 to 255. */
const glassOf = (thereAt: (x: number, y: number) => number) => {
  const glass = new Uint8Array(WIDTH * HEIGHT * 4)
  for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
    glass[i * 4 + 3] = thereAt(i % WIDTH, Math.floor(i / WIDTH))
  }
  return glass
}
const isIn = (parts: Parts, x: number, y: number) => {
  for (let i = 0; i < parts.length; i += 4) {
    const [left, top, right, bottom] = parts.subarray(i, i + 4)
    const [across, down] = [(x + 0.5) / WIDTH, (y + 0.5) / HEIGHT]
    if (across > left && across < right && down > top && down < bottom) {
      return true
    }
  }
  return false
}
const sizeOf = (parts: Parts) => {
  let size = 0
  for (let i = 0; i < parts.length; i += 4) {
    size += (parts[i + 2] - parts[i]) * (parts[i + 3] - parts[i + 1])
  }
  return size
}

test("what has no hole hides all, and what is empty nothing", () => {
  const full = coverOf(
    glassOf(() => 200),
    WIDTH,
    HEIGHT,
  )
  expect([sizeOf(full.there), sizeOf(full.open)]).toEqual([1, 0])
  const empty = coverOf(
    glassOf(() => 0),
    WIDTH,
    HEIGHT,
  )
  expect([sizeOf(empty.there), sizeOf(empty.open)]).toEqual([0, 1])
})

test("every pixel of a round window is known, and little besides", () => {
  const inWindow = (x: number, y: number) => Math.hypot(x - 200, y - 70) < 41.5
  const { there, open } = coverOf(
    glassOf((x, y) => (inWindow(x, y) ? 0 : 255)),
    WIDTH,
    HEIGHT,
  )
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      if (!isIn(inWindow(x, y) ? open : there, x, y)) {
        throw new Error(`Nothing is painted at ${x}, ${y}`)
      }
    }
  }
  const window = (Math.PI * 41.5 ** 2) / WIDTH / HEIGHT
  expect(sizeOf(open)).toBeLessThan(window * 1.6)
  expect(sizeOf(there)).toBeLessThan(1)
})

test("what is half clear is there, and is seen through", () => {
  const { there, open } = coverOf(
    glassOf(() => 60),
    WIDTH,
    HEIGHT,
  )
  expect([sizeOf(there), sizeOf(open)]).toEqual([1, 1])
})
