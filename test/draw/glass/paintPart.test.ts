import {
  cutGlass,
  type Glass,
  GLASS_RESOLUTION,
  type Painting,
  sizeOf,
} from "@/src/draw/glass/paintPart"
import { paintCuts } from "@/src/draw/glass/window"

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
  const pieces = cutGlass(glass)
  let count = 0
  for (;;) {
    const { done, value } = pieces.next()
    if (done) return { painting: paintCuts(value), count }
    count += 1
  }
}

const { painting, count } = paint()

const pixelAt = (
  x: number,
  y: number,
  which: "normal" | "flash" = "normal",
) => {
  const { width: whole, left, top }: Painting = painting
  // The glare has a quarter of the pixels.
  const part = which === "flash" ? 0.5 : 1
  const width = Math.ceil(whole * part)
  const column = Math.floor((x - left) * GLASS_RESOLUTION * part)
  const row = Math.floor((y - top) * GLASS_RESOLUTION * part)
  const at = (row * width + column) * 4
  const [red, green, blue, alpha] = painting[which].subarray(at, at + 4)
  return { bright: red + green + blue, alpha }
}

describe("a picture that says nothing of paint", () => {
  it("is still painted round, and lit from the upper right", () => {
    const pieces = cutGlass([{ ...glass[0], cut: undefined }])
    let last = pieces.next()
    while (!last.done) last = pieces.next()
    const { normal, width, height } = paintCuts(last.value)
    const EDGE = 0.09
    const brightAt = (across: number, down: number) => {
      const row = Math.round(down * height)
      const at = (row * width + Math.round(across * width)) * 4
      return normal[at] + normal[at + 1] + normal[at + 2]
    }
    expect(brightAt(1 - EDGE, EDGE)).toBeGreaterThan(
      brightAt(EDGE, 1 - EDGE) * 1.2,
    )
  })
})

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

  it("is cut in as many pieces as it has rows", () => {
    expect(count).toBe(painting.height)
  })
})
