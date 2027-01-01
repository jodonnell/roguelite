import type { Stroke } from "@/src/draw/glass/brush"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { brushwork } from "./brushwork"

type Look = Omit<Shape, "points" | "isSharp" | "outer"> &
  Readonly<{
    /** Its outline goes softly through its points, instead of from one to the next. */
    isSoft?: boolean
    /** How wide the lead is around it. */
    lead?: number
    /** What the brush adds to its shadow and its gleam. */
    strokes?: readonly Stroke[]
  }>
/** What is seen small is lighter, as its lead and its shadows take more of it. */
const SMALL = 1.12
export type CutPiece = (points: readonly number[], look: Look) => void

/**
 * The picture of an upgrade, in the eye of its feather. It is cut from the back to
 * the front, within 50 of 0, 0 each way.
 */
export const emblem = (draw: (cut: CutPiece) => void): Glass => {
  const pieces: Shape[] = []
  draw((points, { isSoft = false, lead = 4, inner = 2, strokes, ...look }) => {
    pieces.push({
      points,
      isSharp: !isSoft,
      outer: lead,
      inner,
      painted: brushwork(points, isSoft, look.light, strokes),
      ...look,
      light: (look.light ?? 0.92) * SMALL,
    })
  })
  return pieces
}
