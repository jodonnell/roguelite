import { Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"

const FAR = 17
const NEAR = 7.5

/** Stands where there is something that the family hasn't seen yet, and beckons. */
export const createNewsStar = () => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const far = i % 2 ? NEAR : FAR
    const turn = (i / 10) * Math.PI * 2 - Math.PI / 2
    return [Math.cos(turn) * far, Math.sin(turn) * far]
  }).flat()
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
