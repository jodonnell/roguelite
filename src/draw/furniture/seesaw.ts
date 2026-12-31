import { Container } from "pixi.js"
import {
  PLANK_END,
  PLANK_HALF,
  sunkBy,
  TILT,
  TRUNK_HIGH,
} from "@/src/sim/furniture/seesaw"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const LEATHER = ["#a86a4c", "#985e44", "#b67856"]
const BRASS = ["#ffc64a", "#f0ac34", "#ffd878"]
const LINEN = ["#f2ead8", "#8cc4cc", "#e6dcc8", "#7ab6c0"]
const WOOD = ["#8a6aa8", "#7a5a98", "#9a7ab8"]
/** From its middle to where its ends begin. */
const HUB = PLANK_HALF - PLANK_END
const THICK = 24

/** A trunk that has been to sea. Its lid is as wide as the board leaves free. */
const trunk = cutGlass((cut) => {
  cut(box(-HUB, -TRUNK_HIGH, HUB * 2, TRUNK_HIGH - 4), {
    colors: LEATHER,
    light: 0.7,
    cut: strips(0, 57),
    lead: 6,
  })
  cut(box(-HUB, -TRUNK_HIGH, HUB * 2, 26), {
    colors: LEATHER,
    light: 0.85,
    cut: strips(0, 76),
    lead: 5,
  })
  for (const side of [-1, 1]) {
    cut(box(side * 72 - 9, -TRUNK_HIGH, 18, TRUNK_HIGH - 4), {
      colors: WOOD,
      light: 0.6,
      lead: 4,
    })
    cut([side * HUB, -4, side * HUB, -34, side * (HUB - 30), -4], {
      colors: BRASS,
      light: 0.85,
      lead: 4,
    })
  }
})
/** What joins both ends: it turns about 0, 0. */
const arm = cutGlass((cut) => {
  const long = Math.hypot(HUB + 10, TILT)
  cut(limb([-long, 0, 0, 0, long, 0], [8, 14, 8]), {
    colors: WOOD,
    light: 0.8,
    cut: strips(0, 48),
    lead: 5,
  })
  cut(ellipse(0, 0, 21, 21, 20), {
    colors: BRASS,
    light: 0.95,
    cut: fan(0, 0, 6),
    lead: 5,
  })
})
/** The right end of an ironing board, padded and pulled tight. 0, 0 is where it begins. */
const end = cutGlass((cut) => {
  cut([0, 0, PLANK_END, 0, PLANK_END, 9, PLANK_END - 26, THICK, 0, THICK], {
    colors: LINEN,
    light: 0.95,
    cut: strips(0.5, 27),
    lead: 6,
  })
  cut(box(8, THICK, PLANK_END - 60, 9), { colors: WOOD, light: 0.6, lead: 4 })
  // The strings of its cover
  for (const x of [54, 118, 172]) {
    cut(limb([x, THICK + 6, x - 7, THICK + 30], [2.5]), {
      colors: ["#f2ead8"],
      light: 0.8,
      lead: 2,
    })
  }
})

export const seesaw: FurnitureLook = dimmed({
  glasses: [trunk, arm, end],
  create(piece) {
    const { homeX, homeY } = piece
    const stand = createPart(trunk).view
    stand.position.set(homeX, homeY)
    const beam = createPart(arm).view
    beam.position.set(homeX, homeY - TRUNK_HIGH + 46)
    const [left, right] = [-1, 1].map((side) => {
      const { view } = createPart(end)
      view.x = homeX + side * HUB
      view.scale.x = side
      return view
    })
    let was = piece.turn
    let now = piece.turn
    let shake = 0
    return {
      view: new Container({ children: [stand, beam, left, right] }),
      trembling: [left, right],
      told({ what }) {
        if (what === "lands") shake = 1
      },
      step() {
        was = now
        now = piece.turn
        shake *= 0.86
      },
      draw(_, alpha) {
        const sunk = sunkBy(was + (now - was) * alpha)
        const y = homeY - TRUNK_HIGH
        left.y = y + sunk
        right.y = y - sunk
        beam.rotation = -Math.atan2(sunk, HUB + 10)
        stand.scale.y = 1 - Math.sin(shake * Math.PI) * 0.05
      },
      lights() {
        const side = piece.turn < 0.5 ? 1 : -1
        const x = homeX + side * (PLANK_HALF - PLANK_END / 2)
        return lightOf(piece, x, homeY - TRUNK_HIGH - TILT, false)
      },
    }
  },
})
