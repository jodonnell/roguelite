import { Graphics, GraphicsContext } from "pixi.js"
import { INK } from "../look"
import { curveThrough, type Glass } from "./paintPart"

/** How thick the lead is where a shape says nothing else. */
const LEAD = 5

/** What is dim once it is painted isn't bright until then. */
const dimmed = (color: string, light = 1) => {
  const part = Math.min(1, light)
  const [red, green, blue] = [1, 3, 5].map((at) =>
    Math.round(parseInt(color.slice(at, at + 2), 16) * part),
  )
  return (red << 16) | (green << 8) | blue
}

const sketches = new Map<Glass, GraphicsContext>()

const drawSketch = (glass: Glass): GraphicsContext => {
  const context = new GraphicsContext()
  for (const { points, isSharp, colors, light, outer = LEAD } of glass) {
    context
      .poly(isSharp ? [...points] : curveThrough(points))
      .fill(dimmed(colors[0], light))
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
