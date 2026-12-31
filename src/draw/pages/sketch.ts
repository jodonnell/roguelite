import { Texture } from "pixi.js"
import { type Points, soften, type Spans } from "@/src/draw/glass/shapes"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { type PlateName, plates } from "./plates"
import type { Plate } from "./plates/plate"

/** Pixels for each of the stage's. It is only seen for a moment. */
const SCALE = 0.5
const LEAD = "#120e24"
/** Glass that isn't lit is never quite black. */
const seenIn = (light: number) => Math.min(1, 0.22 + light * 0.5)
const PLAIN_LIGHT = 0.8
const PLAIN_UNLIT = 0.4
const ROW = 2

const dim = (color: string, light: number) => {
  const parts = [1, 3, 5].map((at) =>
    Math.round(parseInt(color.slice(at, at + 2), 16) * light),
  )
  return `rgb(${parts.join()})`
}

const outlineOf = (points: Points) => {
  const path = new Path2D()
  for (let i = 0; i < points.length; i += 2) {
    path.lineTo(points[i], points[i + 1])
  }
  path.closePath()
  return path
}

/** The inside of a window, row by row. */
const pathOf = ({ top, bottom, at }: Spans) => {
  const path = new Path2D()
  for (let y = top; y < bottom; y += ROW) {
    const spans = at(Math.min(bottom - 0.5, y + ROW / 2))
    for (let i = 0; i + 1 < spans.length; i += 2) {
      path.rect(spans[i], y, spans[i + 1] - spans[i], ROW + 0.5)
    }
  }
  return path
}

/**
 * The shapes of a page in flat colors, before any light falls on them. It is
 * there at once, and stands in for the glass until that is painted.
 */
export const sketchPlate = (name: PlateName): Texture => {
  const canvas = document.createElement("canvas")
  canvas.width = STAGE_WIDTH * SCALE
  canvas.height = STAGE_HEIGHT * SCALE
  const context = canvas.getContext("2d")
  if (!context) return Texture.EMPTY
  const { draw }: Plate = plates[name]
  draw((_, { x, y, scale, clip } = { x: 0, y: 0, scale: 1 }) => {
    const inside = clip && pathOf(clip)
    return (
      points,
      { colors, light, unlit = PLAIN_UNLIT, lead = 6, isSoft },
    ) => {
      const shown = typeof light === "number" ? light : PLAIN_LIGHT
      const path = outlineOf(isSoft ? soften(points) : points)
      context.save()
      context.scale(SCALE, SCALE)
      if (inside) context.clip(inside)
      context.translate(x, y)
      context.scale(scale, scale)
      context.fillStyle = dim(colors[0], seenIn(shown * unlit))
      context.fill(path)
      context.strokeStyle = LEAD
      context.lineWidth = lead
      context.lineJoin = "round"
      context.stroke(path)
      context.restore()
    }
  })
  return Texture.from(canvas)
}
