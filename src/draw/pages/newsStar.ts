import { Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import { starOf } from "@/src/draw/glass/shapes"

const FAR = 17
const NEAR = 7.5

/** Stands where there is something that the family hasn't seen yet, and beckons. */
export const createNewsStar = () => {
  const points = starOf(0, 0, FAR, NEAR, 5)
  const view = new Graphics().poly(points).fill("#ffe27a")
  view.stroke({ color: INK, width: 5, join: "round", alignment: 0 })
  view.visible = false
  return {
    view,
    draw(isNew: boolean, time: number) {
      view.visible = isNew
      view.rotation = Math.sin(time * 2.2) * 0.25
      view.scale.set(1 + Math.sin(time * 4.4) * 0.12)
    },
  }
}
