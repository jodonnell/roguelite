import {
  type Glass,
  GLASS_RESOLUTION,
  paintGlass,
  type Painting,
  sizeOf,
} from "@/src/draw/glass/paintPart"

/** Two panes side by side, that meet at x = 0. */
const SIDE = 60
const glass: Glass = [
  {
    points: [-SIDE, -SIDE, SIDE, -SIDE, SIDE, SIDE, -SIDE, SIDE],
    colors: ["#ffb52e"],
    isSharp: true,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]

const paint = () => {
  const pieces = paintGlass(glass)
  let count = 0
  for (;;) {
    const { done, value } = pieces.next()
    if (done) return { painting: value, count }
    count += 1
  }
}

const { painting, count } = paint()

const pixelAt = (
  x: number,
  y: number,
  which: "normal" | "flash" = "normal",
) => {
  const { width, left, top }: Painting = painting
  const column = Math.floor((x - left) * GLASS_RESOLUTION)
  const row = Math.floor((y - top) * GLASS_RESOLUTION)
  const at = (row * width + column) * 4
  const [red, green, blue, alpha] = painting[which].subarray(at, at + 4)
  return { bright: red + green + blue, alpha }
}

describe("a painted picture", () => {
  it("has light in its panes, dark lead between them, and nothing outside", () => {
    const pane = pixelAt(SIDE / 2, 0)
    const lead = pixelAt(0, 0)
    expect(pane.alpha).toBe(255)
    expect(lead.alpha).toBe(255)
    expect(lead.bright).toBeLessThan(pane.bright / 3)
    expect(pixelAt(-SIDE - 5, -SIDE - 5).alpha).toBe(0)
  })

  it("glares when it is hit", () => {
    const { bright } = pixelAt(SIDE / 2, 0, "flash")
    expect(bright).toBeGreaterThan(pixelAt(SIDE / 2, 0).bright)
  })

  it("is as large as was said before", () => {
    const { width, height } = sizeOf(glass)
    expect(painting.width).toBe(width * GLASS_RESOLUTION)
    expect(painting.height).toBe(height * GLASS_RESOLUTION)
  })

  it("is painted in at least as many pieces as it has rows", () => {
    expect(count).toBeGreaterThan(painting.height)
  })
})
