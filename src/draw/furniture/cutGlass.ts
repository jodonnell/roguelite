import type { Glass as Pane } from "../glass/sheet"
import type { Glass, Shape } from "../glass/paintPart"
import type { Points } from "../glass/shapes"

type Cut = (points: Points, pane: Pane) => void

/**
 * Makes a piece of furniture out of what is drawn as the walls of rooms are, so
 * that the same shapes can be used for both.
 */
export const cutGlass = (draw: (cut: Cut) => void): Glass => {
  const shapes: Shape[] = []
  draw((points, { colors, light, cut, lead, inner, isSoft }) =>
    shapes.push({
      points,
      colors,
      light: typeof light === "number" ? light : 0.8,
      cut,
      outer: lead ?? 5,
      inner: inner ?? 2.6,
      isSharp: !isSoft,
    }),
  )
  return shapes
}
