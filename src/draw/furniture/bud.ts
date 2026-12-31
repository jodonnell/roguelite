import { Container } from "pixi.js"
import { BRANCH_LONG, unfolded, wayOf } from "@/src/sim/furniture/bud"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { goldEdge } from "./gold"

const LEAF = ["#4a9a62", "#3c8a5c", "#5cac6c"]
const STEM = ["#3f7a54", "#356c4e"]
const PETAL = ["#a8d0f4", "#7ab0e6", "#c8e2f6"]

/** It stands on 0, and nods a little. */
const shut = cutGlass((cut) => {
  cut(limb([0, 24, -4, 2, 0, -16], [9, 8, 9]), { colors: STEM, light: 0.7 })
  cut([-30, -26, -22, -56, 0, -80, 22, -56, 30, -26, 14, -8, -14, -8], {
    colors: PETAL,
    light: 0.98,
    cut: strips(0.2, 17),
    lead: 6,
  })
  cut([-34, -34, -12, -22, 0, -36, 12, -22, 34, -34, 20, -2, -20, -2], {
    colors: LEAF,
    light: 0.8,
    cut: (x) => (x < 0 ? 0 : 1),
    lead: 5,
  })
})
/** What is left of it when it is open: a small flower. */
const flower = cutGlass((cut) => {
  for (let i = 0; i < 6; i += 1) {
    const turn = (i / 6) * Math.PI * 2
    const [x, y] = [Math.cos(turn), Math.sin(turn)]
    cut(limb([x * 6, y * 6, x * 24, y * 24, x * 38, y * 38], [8, 15, 6]), {
      colors: PETAL,
      light: 0.92,
      lead: 4,
    })
  }
  cut(limb([-9, 0, 9, 0], [11, 11]), {
    colors: ["#ffe08a", "#ffd060"],
    light: 1.1,
    cut: fan(0, 0, 3),
    lead: 4,
  })
})
/** From its root to the right, with its top at 0. */
const branch = cutGlass((cut) => {
  cut(
    limb(
      [0, 30, 90, 24, 190, 34, 280, 22, BRANCH_LONG - 8, 16],
      [19, 17, 14, 12, 7],
    ),
    { colors: STEM, light: 0.72, cut: strips(0.4, 44), lead: 6 },
  )
  for (let i = 0; i < 6; i += 1) {
    const x = 34 + i * 54
    cut([x, 34, x + 30, 44, x + 62, 78 - (i % 2) * 16, x + 12, 66], {
      colors: LEAF,
      light: 0.7,
      cut: (px, py) => (py - 34 > (px - x) * 0.7 ? 0 : 1),
      lead: 5,
    })
  }
})
const edge = goldEdge(0, BRANCH_LONG)

export const bud: FurnitureLook = {
  glasses: [shut, flower, branch, edge],
  create(piece, run) {
    const parts = {
      shut: createPart(shut).view,
      flower: createPart(flower).view,
      branch: createPart(branch).view,
      edge: createPart(edge).view,
    }
    parts.flower.y = -34
    const way = wayOf(piece, run)
    parts.branch.x = 0
    const view = new Container({
      x: piece.x,
      y: piece.y,
      children: [parts.branch, parts.edge, parts.flower, parts.shut],
    })
    let time = piece.id * 41
    return {
      view,
      step: () => {
        time += 1
      },
      draw() {
        const part = unfolded(piece)
        const over = part * (1 + 0.5 * Math.sin(part * Math.PI) * 0.3)
        parts.shut.visible = part < 0.25
        parts.shut.rotation = Math.sin(time / 28) * 0.07
        parts.shut.scale.set(1 + part * 1.4, 1 - part * 1.6)
        parts.branch.visible = part > 0
        parts.edge.visible = part >= 0.4
        parts.branch.scale.set(way * over, 0.4 + 0.6 * part)
        parts.edge.scale.x = way * over
        parts.flower.visible = part > 0.2
        parts.flower.scale.set(part * (1 + 0.03 * Math.sin(time / 30)))
        parts.flower.rotation = (1 - part) * 2
      },
      lights: () =>
        piece.state === ""
          ? [
              {
                x: piece.x,
                y: piece.y - 40,
                reach: 150,
                color: [0.5, 0.75, 1],
                strength: 0.34,
              },
            ]
          : [],
    }
  },
}
