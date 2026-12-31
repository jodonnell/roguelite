import { melt } from "@/src/draw/glass/melt"
import {
  curveThrough,
  type Glass,
  GLASS_RESOLUTION,
  paintGlass,
} from "@/src/draw/glass/paintPart"

const SIDE = 40
const square = [-SIDE, -SIDE, SIDE, -SIDE, SIDE, SIDE, -SIDE, SIDE]

const paint = (glass: Glass) => {
  const pieces = paintGlass(glass)
  for (;;) {
    const { done, value } = pieces.next()
    if (!done) continue
    const { width, left, top, normal, runs = [] } = value
    const at = (x: number, y: number) => {
      const column = Math.floor((x - left) * GLASS_RESOLUTION)
      const row = Math.floor((y - top) * GLASS_RESOLUTION)
      const from = (row * width + column) * 4
      const [red, green, blue, alpha] = normal.subarray(from, from + 4)
      return { red, green, blue, alpha, bright: red + green + blue }
    }
    return { at, runs }
  }
}

describe("flowing glass", () => {
  it("has colors that run into each other, and lead where it is cut", () => {
    const { at } = paint([
      melt(
        square,
        [
          [0, -SIDE, "#ff2040"],
          [0, SIDE, "#2040ff"],
        ],
        { isSharp: true, seams: [{ points: [-50, 0, 50, 0], widths: [6, 6] }] },
      ),
    ])
    const top = at(0, -SIDE * 0.6)
    const bottom = at(0, SIDE * 0.6)
    expect(top.red).toBeGreaterThan(top.blue)
    expect(bottom.blue).toBeGreaterThan(bottom.red)
    expect(at(0, 0).bright).toBeLessThan(top.bright / 3)
    expect(at(-SIDE - 5, -SIDE - 5).alpha).toBe(0)
  })

  it("fades away where it is told to", () => {
    const { at } = paint([
      melt(square, [[0, 0, "#40c0ff"]], {
        isSharp: true,
        fades: [0, 0, SIDE, 0],
      }),
    ])
    expect(at(-SIDE / 2, 0).alpha).toBe(255)
    expect(at(SIDE - 4, 0).alpha).toBeLessThan(30)
  })

  it("has light running through it, that only adds to what is there", () => {
    const { runs } = paint([melt(square, [[0, 0, "#40c0ff"]])])
    expect(runs.length).toBeGreaterThan(1)
    for (const run of runs) {
      expect(run.some((value) => value > 0)).toBe(true)
      expect(run.every((value, i) => i % 4 !== 3 || value === 0)).toBe(true)
    }
  })
})

describe("a curve", () => {
  it("has a corner where a point is there twice", () => {
    const curve = curveThrough([0, 0, 0, 0, 30, 20, 30, -20])
    const left = curve.filter((_, i) => i % 2 === 0)
    expect(Math.min(...left)).toBeGreaterThanOrEqual(0)
  })
})
