import { Container } from "pixi.js"
import { NEST } from "@/src/sim/furniture/jackdawNest"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const W = NEST.width / 2
const H = NEST.height
const TWIGS = ["#8a6a4c", "#775a42", "#9c7a56"]
const GOLD = ["#f2c864", "#e0ac48", "#ffe08c"]
const FEATHERS = ["#54507c", "#625e8c", "#48446c"]

/** 0, 0 is the middle of its foot. */
const nest = cutGlass((cut) => {
  // Twigs that stick out, to both sides
  for (const [x, y, u, v] of [
    [-W + 6, -18, -W - 20, -30],
    [-W + 10, -8, -W - 16, -6],
    [W - 6, -18, W + 22, -26],
    [W - 10, -8, W + 14, 0],
  ]) {
    cut([x, y - 4, u, v, x, y + 4], { colors: TWIGS, light: 0.7, lead: 3 })
  }
  cut([-W, -28, W, -28, W * 0.62, 0, -W * 0.62, 0], {
    colors: TWIGS,
    light: 0.74,
    cut: strips(0.5, 17),
    lead: 5,
  })
  cut([-W - 4, -34, W + 4, -34, W - 4, -20, -W + 4, -20], {
    colors: TWIGS,
    light: 0.88,
    cut: strips(-0.6, 21),
    lead: 5,
  })
})
const hoard = cutGlass((cut) => {
  for (const [x, y, r] of [
    [-22, -36, 13],
    [20, -37, 14],
    [0, -43, 16],
  ]) {
    cut(ellipse(x, y, r, r, 16), {
      colors: GOLD,
      light: 1,
      cut: fan(x, y, 5),
      lead: 4,
    })
  }
})
/** It has left one behind. */
const feather = cutGlass((cut) => {
  cut([0, 0, -9, -18, -3, -44, 10, -58, 12, -30, 6, -8], {
    colors: FEATHERS,
    light: 0.8,
    cut: strips(0.9, 13),
    lead: 4,
  })
})

export const jackdawNest: FurnitureLook = dimmed({
  glasses: [nest, hoard, feather],
  create(piece) {
    const twigs = createPart(nest).view
    const gold = createPart(hoard).view
    const quill = createPart(feather).view
    quill.position.set(W * 0.5, -H * 0.6)
    const view = new Container({ children: [quill, gold, twigs] })
    view.position.set(piece.homeX, piece.homeY)
    return {
      view,
      trembling: [twigs],
      draw({ step }) {
        gold.visible = piece.state === ""
        quill.rotation = 0.3 + Math.sin(step / 28) * 0.12
      },
      lights: () =>
        lightOf(piece, piece.homeX, piece.homeY - H, piece.state === ""),
    }
  },
})
