import { Graphics, GraphicsContext } from "pixi.js"
import { INK } from "../look"
import { curveThrough, type Glass } from "./paintPart"

/** How thick the lead is where a shape says nothing else. */
const LEAD = 5

const sketches = new Map<Glass, GraphicsContext>()

const drawSketch = (glass: Glass): GraphicsContext => {
  const context = new GraphicsContext()
  for (const { points, isSharp, colors, outer = LEAD, flow } of glass) {
    // A glow has no edge, and would look solid.
    if (flow?.soft) continue
    context
      .poly(isSharp ? [...points] : curveThrough(points))
      .fill(colors[0])
      .stroke({ color: INK, width: outer, join: "round" })
  }
  return context
}

/** The shapes of a piece of glass in plain colors, to be seen until it is painted. */
export const createSketch = (glass: Glass): Graphics => {
  const known = sketches.get(glass) ?? drawSketch(glass)
  sketches.set(glass, known)
  return new Graphics(known)
}
