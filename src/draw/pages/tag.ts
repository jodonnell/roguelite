import { Container, Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import type { Offer } from "@/src/sim/gear/wardrobe"
import { drawCoin, say } from "./text"

/** The tag with what it costs, at the foot of its place. */
const TAG = { y: 48, width: 108, height: 31 }

/**
 * What it costs: in gold letters if there is enough for it, and pale if it has to wait.
 * The plate is dark in any case, as only what is worn shines with gold all over.
 */
export const createTag = (
  { gold }: Pick<Offer, "gold">,
  isReady: boolean,
  isFiner: boolean,
) => {
  const { y, width, height } = TAG
  const plate = new Graphics()
    .roundRect(-width / 2, -height / 2, width, height, 9)
    .fill(isReady ? "#2b1c52" : "#1f1e4c")
    .stroke({ color: INK, width: 5, alignment: 0 })
  if (isReady) {
    plate
      .roundRect(-width / 2, -height / 2, width, height, 9)
      .stroke({ color: "#d9a02e", width: 2.5 })
  }
  const color = isReady ? "#ffe08a" : "#9a97c8"
  const price = say(gold.toLocaleString("en"), 14, 0, {
    size: 25,
    color,
    isBare: true,
  })
  const view = new Container({ y, children: [plate, price] })
  const sign = new Graphics({ x: -width / 2 + 21 })
  if (isFiner) {
    // An arrow: the family has it, and it can get finer.
    sign.poly([-11, 1, 0, -12, 11, 1, 5, 1, 5, 11, -5, 11, -5, 1]).fill(color)
  } else drawCoin(sign, 0, 0, 12)
  sign.alpha = isReady ? 1 : 0.5
  view.addChild(sign)
  return view
}

/** The light behind what is worn. */
export const createHalo = (wide: number, high: number) => {
  const halo = new Graphics()
  for (let part = 1; part > 0.3; part -= 0.1) {
    halo.ellipse(0, -6, wide * part, high * part)
    halo.fill({ color: "#ffe9a0", alpha: 0.075 })
  }
  halo.blendMode = "add"
  return halo
}
