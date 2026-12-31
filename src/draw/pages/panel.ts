import { Container, Graphics, Rectangle } from "pixi.js"
import type { Points } from "@/src/draw/glass/shapes"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { PlateName } from "./plates"
import { createSurface } from "./surface"

/**
 * A panel of glass that lies over whatever was there. A mouse closes it beside
 * the panel.
 */
export const createPanel = (
  name: PlateName,
  outline: Points,
  onOutside: () => void,
) => {
  const surface = createSurface(name)
  const shape = new Graphics().poly([...outline]).fill("#ffffff")
  surface.view.mask = shape
  const edge = new Graphics().poly([...outline])
  edge.stroke({ color: "#120e24", width: 10, join: "round" })
  const shade = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: INK, alpha: 0.72 })
  shade.eventMode = "static"
  shade.on("pointertap", onOutside)
  const wall = new Container({ eventMode: "static" })
  const { minX, minY, maxX, maxY } = shape.bounds
  wall.hitArea = new Rectangle(minX, minY, maxX - minX, maxY - minY)
  const content = new Container()
  const panel = new Container({
    children: [surface.view, shape, edge, wall, content],
  })
  const view = new Container({ children: [shade, panel] })
  return {
    view,
    /** For the words that lie on it. */
    content,
    surface,
    /** `sway` moves it to the side. */
    draw(seconds: number, shown: number, sway = { x: 0, y: 0 }) {
      const glow = surface.glow()
      glow?.turn("panel", 0.9)
      glow?.turn("frame", 0.8)
      view.alpha = shown
      panel.position.set(sway.x, sway.y - 46 * (1 - shown) ** 2)
      surface.draw(seconds, shown, [])
    },
  }
}
