import { type Cuts, cutGlass, type Glass } from "@/src/draw/glass/paintPart"
import { paintCuts } from "@/src/draw/glass/window"

const square: Glass = [
  { points: [0, 0, 30, 0, 30, 21, 0, 21], colors: ["#40a0ff"], isSharp: true },
]
const cut = (glass: Glass): Cuts => {
  const pieces = cutGlass(glass)
  for (;;) {
    const { done, value } = pieces.next()
    if (done) return value as Cuts
  }
}

describe.each([
  ["plain", square],
  ["painted", square.map((shape) => ({ ...shape, painted: {} }))],
])("the glare of %s glass", (_, glass) => {
  const { normal, flash, width, height } = paintCuts(cut(glass))
  const wide = Math.ceil(width / 2)
  const high = Math.ceil(height / 2)
  const alphaAt = (
    picture: Uint8Array,
    row: number,
    column: number,
    columns: number,
  ) => picture[(row * columns + column) * 4 + 3]

  it("has a quarter of the pixels, as it is seen for a moment", () => {
    expect(normal).toHaveLength(width * height * 4)
    expect(flash).toHaveLength(wide * high * 4)
  })

  it("lies where the glass does", () => {
    const middle = alphaAt(flash, high >> 1, wide >> 1, wide)
    expect(middle).toBe(alphaAt(normal, height >> 1, width >> 1, width))
    expect(middle).toBeGreaterThan(200)
    expect(alphaAt(flash, 0, 0, wide)).toBe(0)
  })
})
