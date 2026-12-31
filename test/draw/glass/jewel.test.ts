import {
  gem,
  GLINT_WAYS,
  isJewel,
  paintJewel,
  wayOf,
} from "@/src/draw/glass/jewel"
import { GLASS_RESOLUTION, type Glass } from "@/src/draw/glass/paintPart"
import { RAMPS } from "@/src/draw/glass/stones"

const SIDE = 40
const BEVEL = 10
const square = [-SIDE, -SIDE, SIDE, -SIDE, SIDE, SIDE, -SIDE, SIDE]
const glass: Glass = [
  gem(square, { ramp: RAMPS.topaz, bevel: BEVEL }, { isSharp: true }),
]

const paint = () => {
  const pieces = paintJewel(glass)
  for (;;) {
    const { done, value } = pieces.next()
    if (done) return value
  }
}
const jewel = paint()

/** How bright it is around a place in one of its pictures, and how solid. */
const lookAt = (x: number, y: number, picture: number) => {
  let [bright, alpha] = [0, 0]
  for (let down = -3; down <= 3; down += 1) {
    for (let right = -3; right <= 3; right += 1) {
      const column = Math.floor((x - jewel.left) * GLASS_RESOLUTION) + right
      const row = Math.floor((y - jewel.top) * GLASS_RESOLUTION) + down
      const at = ((picture * jewel.each + row) * jewel.width + column) * 4
      const [red, green, blue, solid] = jewel.sheet.subarray(at, at + 4)
      bright += (red + green + blue) / 49
      alpha += solid / 49
    }
  }
  return { bright, alpha }
}
const FIRST_GLINT = 2

describe("a painted stone", () => {
  it("is told from plain glass", () => {
    expect(isJewel(glass)).toBe(true)
    expect(isJewel([{ points: square, colors: ["#ffffff"] }])).toBe(false)
  })

  it("is solid inside, and nothing is outside of it", () => {
    expect(lookAt(0, 0, 0).alpha).toBeCloseTo(255)
    // The block looked at has to fit into the corner of the picture.
    expect(lookAt(jewel.left + 2, jewel.top + 2, 0).alpha).toBe(0)
  })

  it("glares when it is hit", () => {
    expect(lookAt(0, 0, 1).bright).toBeGreaterThan(lookAt(0, 0, 0).bright)
  })

  it("glints on the bevel that faces the light, and not on the other side", () => {
    const far = SIDE - BEVEL / 2 - 1
    for (let i = 0; i < GLINT_WAYS; i += 1) {
      const [x, y] = [Math.cos(wayOf(i)), Math.sin(wayOf(i))]
      // To the edge of the square, along the way that it is lit from.
      const by = far / Math.max(Math.abs(x), Math.abs(y))
      const picture = FIRST_GLINT + i
      const facing = lookAt(x * by, y * by, picture)
      expect(facing.bright).toBeGreaterThan(
        lookAt(-x * by, -y * by, picture).bright,
      )
      // It is added to the stone, rather than laid on it.
      expect(facing.alpha).toBe(0)
    }
  })
})
