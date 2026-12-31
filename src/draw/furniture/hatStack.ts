import { Container } from "pixi.js"
import { boxesLeft } from "@/src/sim/furniture/hatStack"
import { CELL } from "@/src/sim/grid"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { createSpring } from "../spring"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import type { Glass } from "../glass/paintPart"

const W = CELL
const H = CELL
type Paper = Readonly<{ sides: string[]; lid: string[]; ribbon: string[] }>
/** From the top to the bottom one. */
const PAPERS: readonly Paper[] = [
  {
    sides: ["#8fd0c4", "#7cc2b8", "#a4dccf"],
    lid: ["#e8f4d8", "#d8ecc8"],
    ribbon: ["#e8a23c"],
  },
  {
    sides: ["#f0c070", "#e8b05c", "#f6d088"],
    lid: ["#b88ae0", "#a878d4"],
    ribbon: ["#8a5cc0"],
  },
  {
    sides: ["#a58ae0", "#9478d4", "#b69cec"],
    lid: ["#ffe2a0", "#f4d088"],
    ribbon: ["#3f9a8c"],
  },
]

/** A round box, standing on 0, 0, with a ribbon around it. */
const boxOf = ({ sides, lid, ribbon }: Paper): Glass =>
  cutGlass((cut) => {
    cut(
      [
        -W + 7,
        -H + 14,
        W - 7,
        -H + 14,
        W - 9,
        -5,
        W * 0.5,
        0,
        -W * 0.5,
        0,
        -W + 9,
        -5,
      ],
      { colors: sides, light: 0.78, cut: strips(0, 22), lead: 5 },
    )
    cut(box(-11, -H + 14, 22, H - 15), {
      colors: ribbon,
      light: 0.8,
      lead: 4,
    })
    cut(
      [
        -W + 2,
        -H + 6,
        -W * 0.6,
        -H + 1,
        W * 0.6,
        -H + 1,
        W - 2,
        -H + 6,
        W - 2,
        -H + 22,
        -W + 2,
        -H + 22,
      ],
      { colors: lid, light: 0.92, cut: strips(0, 34), lead: 5 },
    )
    for (const side of [-1, 1]) {
      cut(ellipse(side * 15, -H + 13, 14, 9, 14), {
        colors: ribbon,
        light: 0.95,
        lead: 4,
      })
    }
  })
const boxes = PAPERS.map(boxOf)

/** What was in the last of them. */
const hat = cutGlass((cut) => {
  cut([-34, 0, -30, -34, -8, -48, 20, -44, 32, -26, 34, 0], {
    colors: ["#5a4ab0", "#6a58c0"],
    light: 0.8,
    isSoft: true,
    cut: fan(0, 0, 6),
  })
  cut(ellipse(0, 0, 58, 11, 20), {
    colors: ["#7a68d0", "#6a58c0"],
    light: 0.9,
    cut: strips(0, 30),
  })
  cut(limb([18, -30, 40, -58, 34, -84], [5, 9, 3]), {
    colors: ["#ffd564", "#ffe08a"],
    light: 1,
    cut: strips(1.2, 16),
    lead: 4,
  })
})

/** For how long one is seen to fly. */
const FLIES_STEPS = 70
const NOT_FLYING = 999

export const hatStack: FurnitureLook = {
  glasses: [...boxes, hat],
  create(piece) {
    const parts = boxes.map((glass) => createPart(glass).view)
    const crown = createPart(hat).view
    const view = new Container({ children: [...parts, crown] })
    const falls = parts.map(() =>
      createSpring(0, { stiffness: 0.14, damping: 0.78 }),
    )
    const flown = parts.map(() => NOT_FLYING)
    let sway = 0
    let away = NOT_FLYING
    return {
      view,
      step() {
        const gone = parts.length - boxesLeft(piece)
        falls.forEach((fall) => fall.step(gone * H))
        sway *= 0.88
        flown.forEach((_, i) => {
          flown[i] += 1
        })
        away += 1
      },
      told() {
        // The lowest is struck out from under the others.
        const which = boxesLeft(piece)
        flown[which] = 0
        sway = 1
        if (which === 0) away = 0
      },
      draw(_, alpha) {
        const left = boxesLeft(piece)
        const turn = Math.sin(piece.steps * 0.5) * sway * 0.05
        parts.forEach((part, i) => {
          if (i < left) {
            const up = (parts.length - 1 - i) * H
            const down = Math.min(up, falls[i].now())
            part.position.set(piece.x + turn * up, piece.y - up + down)
            part.rotation = turn
            return
          }
          const age = flown[i] + alpha
          part.visible = age < FLIES_STEPS
          part.position.set(
            piece.x + age * (9 + i * 2),
            piece.y - 20 - age * 11 + age * age * 0.34,
          )
          part.rotation = age * 0.16
          part.alpha = Math.min(1, (FLIES_STEPS - age) / 20)
        })
        crown.visible = left > 0 || away < FLIES_STEPS * 2
        if (left > 0) {
          const top = parts[0]
          crown.position.set(top.x, top.y - H + 6)
          crown.rotation = turn * 2 - 0.08
        } else {
          // It sails away slowly, as hats do.
          const age = away + alpha
          crown.position.set(
            piece.x + age * 3 + Math.sin(age * 0.09) * 30,
            piece.y - H - Math.sin(Math.min(1, age / 50) * 1.6) * 90 + age,
          )
          crown.rotation = Math.sin(age * 0.09) * 0.3
          crown.alpha = Math.min(1, (FLIES_STEPS * 2 - age) / 30)
        }
      },
    }
  },
}
