import { Container, Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import type { Offer } from "@/src/sim/gear/wardrobe"
import { drawCoin, say } from "./text"

/** The tag with what it costs, at the foot of its place. */
const TAG = { y: 48, width: 108, height: 31 }

/** What it costs: gold for what there is enough for, and dark for what has to wait. */
export const createTag = (
  { gold }: Pick<Offer, "gold">,
  isReady: boolean,
  isFiner: boolean,
) => {
  const { y, width, height } = TAG
  const plate = new Graphics()
    .roundRect(-width / 2, -height / 2, width, height, 9)
    .fill(isReady ? "#ffd24a" : "#25245a")
    .stroke({ color: INK, width: 5, alignment: 0 })
  const price = say(gold.toLocaleString("en"), 14, 0, {
    size: 25,
    color: isReady ? "#2a1740" : "#c9c6ee",
    isBare: true,
  })
  const view = new Container({ y, children: [plate, price] })
  const sign = new Graphics({ x: -width / 2 + 21 })
  if (isFiner) {
    // An arrow: the family has it, and it can get finer.
    sign
      .poly([-11, 1, 0, -12, 11, 1, 5, 1, 5, 11, -5, 11, -5, 1])
      .fill(isReady ? "#2a1740" : "#c9c6ee")
  } else drawCoin(sign, 0, 0, 12)
  view.addChild(sign)
  return view
}
