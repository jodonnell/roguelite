import { Container } from "pixi.js"
import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { box } from "../glass/shapes"

/*
 * The rooms of the large map as leaded glass. One pale pane is painted, and each screen of
 * a room is that one in the color of the room: so a castle costs no more than one picture.
 * It is painted larger than it is laid, as the map is seen from near. It is calm, as what
 * matters are the signs on it.
 */

const LARGER = 3
const LEAD = 1.1

const paneOf = (wide: number, high: number): Glass => [
  {
    points: box(0, 0, wide, high),
    colors: ["#ffffff"],
    isSharp: true,
    light: 1.3,
    outer: LEAD * LARGER,
    painted: {
      deep: "#8a6cb4",
      high: "#ffffff",
      round: 13,
      relief: 0.9,
      depth: 0.7,
      hatch: 0.08,
      grain: 0.5,
      strokes: [
        wash(
          [wide * 0.3, high * 0.95, wide * 0.95, high * 0.3],
          22,
          0.6,
          "#ffffff",
        ),
        line([wide * 0.6, 10, wide - 10, 9, wide - 9, high * 0.35], 4, {
          paint: "light",
        }),
      ],
    },
  },
]

type Pane = Readonly<{ x: number; y: number; width: number; height: number }>

/** Lays panes of about this size. */
export const createMapGlass = (size: Pick<Pane, "width" | "height">) => {
  const [wide, high] = [size.width * LARGER, size.height * LARGER]
  const glass = paneOf(wide, high)
  preloadGlass([glass])
  const view = new Container()
  return {
    view,
    clear() {
      for (const one of view.removeChildren()) one.destroy({ children: true })
    },
    lay({ x, y, width, height }: Pane, color: number) {
      const pane = createPart(glass).view
      pane.position.set(x, y)
      pane.scale.set(width / wide, height / high)
      pane.tint = color
      view.addChild(pane)
    },
  }
}
