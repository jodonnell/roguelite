import { Container } from "pixi.js"
import {
  axisOf,
  outOf,
  REACH,
  SEAT_HALF,
  SEATS,
} from "@/src/sim/furniture/turnpole"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const WOOD = ["#b98252", "#a87248", "#c8925e"]
const BRASS = ["#f2c050", "#dca23c"]
/** Up to the beam under the roof, that holds it. */
const TALL = 800

/** Its foot is at 0, 0. */
const pole = cutGlass((cut) => {
  cut(box(-15, -TALL, 30, TALL - 26), {
    colors: WOOD,
    light: 0.72,
    cut: strips(1.35, 74),
    lead: 6,
  })
  cut([-62, 0, -46, -30, 46, -30, 62, 0], {
    colors: BRASS,
    light: 0.72,
    cut: fan(0, 0, 9),
  })
  for (const { high } of SEATS) {
    cut(box(-26, -high - 2, 52, 40), {
      colors: BRASS,
      light: 0.8,
      cut: strips(0, 20),
    })
  }
  cut(ellipse(0, -TALL + 6, 30, 20, 18), {
    colors: BRASS,
    light: 0.74,
    cut: fan(0, -TALL + 6, 6),
  })
})
/** An arm with the strut under it, from the pole outward. */
const arm = cutGlass((cut) => {
  cut(box(20, 12, REACH - 20, 15), {
    colors: WOOD,
    light: 0.7,
    cut: strips(0, 62),
  })
  cut([20, 100, 20, 82, REACH - 40, 27, REACH - 14, 27], {
    colors: WOOD,
    light: 0.6,
    cut: strips(0.35, 60),
  })
})
/** The top of the seat is at 0. */
const seat = cutGlass((cut) => {
  cut(box(-SEAT_HALF, 0, SEAT_HALF * 2, 20), {
    colors: ["#f0c878", "#e4b466", "#f7d68e"],
    light: 0.9,
    cut: strips(0, 39),
  })
  cut([-34, 20, 34, 20, 20, 40, -20, 40], { colors: BRASS, light: 0.72 })
})

export const turnpole: FurnitureLook = {
  glasses: [pole, arm, seat],
  create(piece) {
    const arms = SEATS.map(({ high }) => {
      const bar = createPart(arm).view
      const top = createPart(seat).view
      bar.y = -high
      top.y = -high
      return { bar, top }
    })
    const post = createPart(pole).view
    const view = new Container({
      x: axisOf(piece),
      y: piece.y,
      sortableChildren: true,
      children: [post, ...arms.flatMap(({ bar, top }) => [bar, top])],
    })
    return {
      view,
      draw() {
        const isTurning = piece.state === "turns"
        arms.forEach(({ bar, top }, i) => {
          const { side } = SEATS[i]
          const out = outOf(piece, side)
          /** How near it is to who looks, on its way round. */
          const near = isTurning ? Math.sin(piece.turn) * side : 0
          bar.scale.x = Math.abs(out) < 0.04 ? 0.04 : out
          top.x = out * REACH
          top.scale.y = 1 + near * 0.25
          bar.zIndex = near < 0 ? -2 : 1
          top.zIndex = near < 0 ? -1 : 2
        })
      },
    }
  },
}
