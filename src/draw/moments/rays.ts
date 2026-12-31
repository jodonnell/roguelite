import { Container, Graphics } from "pixi.js"

/** So many rays, and every second one is short. */
const RAYS = 14
const WIDE = 0.24
const ROOT = 0.42
/** Each ray is laid over itself, so that it is brightest near the middle. */
const LAYERS = [
  { far: 1, alpha: 0.1 },
  { far: 0.74, alpha: 0.12 },
  { far: 0.48, alpha: 0.16 },
]
const TURNS = 0.006

/**
 * A wheel of light that turns behind something great. It reaches 100 from its
 * middle. It is steady, so it needs no calm version.
 */
export const createRays = (color: string) => {
  const wheel = new Graphics()
  for (const { far, alpha } of LAYERS) {
    for (let i = 0; i < RAYS; i += 1) {
      const way = (i / RAYS) * Math.PI * 2
      const long = 100 * far * (i % 2 ? 0.68 : 1)
      const wide = WIDE * (i % 2 ? 0.7 : 1)
      const [x, y] = [Math.cos(way), Math.sin(way)]
      // Widest near its root, and pointed at its end, as a sliver is.
      const [atX, atY] = [x * long * ROOT, y * long * ROOT]
      const half = wide * long * ROOT
      wheel.poly([
        0,
        0,
        atX - y * half,
        atY + x * half,
        x * long,
        y * long,
        atX + y * half,
        atY - x * half,
      ])
    }
    wheel.fill({ color, alpha })
  }
  for (const reach of [54, 40, 27]) {
    wheel.circle(0, 0, reach).fill({ color, alpha: 0.1 })
  }
  wheel.blendMode = "add"
  const view = new Container({ children: [wheel] })
  return {
    view,
    draw(time: number, size: number, alpha: number) {
      wheel.rotation = time * TURNS
      view.scale.set(size / 100)
      view.alpha = alpha
    },
  }
}
