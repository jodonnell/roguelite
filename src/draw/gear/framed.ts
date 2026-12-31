import { Container } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
import type { Item } from "@/src/sim/gear"
import { frameOf, pictureOf } from "./index"

/** How far the points of the finest frame are from its middle. */
const REACH = 150

/** A piece in the frame of its tier, as large as this from side to side. */
export const createFramed = (item: Item, size: number): Container => {
  const picture = createPart(pictureOf(item)).view
  picture.scale.set(0.86)
  const view = new Container({
    children: [createPart(frameOf(item.tier)).view, picture],
  })
  view.scale.set(size / (REACH * 2))
  return view
}
