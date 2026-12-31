import { Container } from "pixi.js"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart, preloadGlass } from "@/src/draw/glass/part"

/*
 * An arrow of gold that hangs over what is chosen, the same on every page: so one sees
 * from the sofa where one is, whatever color the thing itself has.
 */

/** Its tip is at 0, 0. */
const arrow: Glass = [
  {
    points: [0, 0, -30, -30, -13, -33, -13, -62, 13, -62, 13, -33, 30, -30],
    colors: ["#ffc83e", "#ffd45e"],
    light: 1.35,
    isSharp: true,
    outer: 7,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { deep: "#b0502c", high: "#fffbd8", round: 9 },
  },
]
/** It dips so far, and so often. */
const DIPS = 7
const PACE = 4.2

export const createPointer = () => {
  preloadGlass([arrow])
  const picture = createPart(arrow).view
  const view = new Container({ children: [picture], eventMode: "none" })
  let time = 0
  return {
    view,
    /** Its tip goes to this place. */
    draw(x: number, y: number, seconds: number, isShown = true) {
      time += seconds
      view.visible = isShown
      view.position.set(x, y)
      picture.y = -DIPS * (0.5 + 0.5 * Math.sin(time * PACE))
    },
  }
}
