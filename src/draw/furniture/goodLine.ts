import { Container } from "pixi.js"
import { LINES, PAGE } from "@/src/sim/furniture/goodLine"
import { mix, smooth } from "../between"
import { createPart } from "../glass/part"
import { words } from "../words"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const POEM: readonly string[] = [
  "The night was long, the ink was wet,",
  "and nobody had eaten yet.",
  "Then someone came and hit the pen,",
  "and so it all went well again.",
]
const { wide, high } = PAGE
const half = wide / 2

/** It leans at the glass behind, with its foot on 0. One corner has rolled up. */
const sheet = cutGlass((cut) => {
  cut(
    [
      -half,
      -4,
      -half + 6,
      -high + 5,
      half - 34,
      -high - 4,
      half - 2,
      -high + 30,
      half,
      -2,
      60,
      -7,
      -70,
      0,
    ],
    {
      colors: ["#9c8fb4", "#a598ba", "#9488ae"],
      light: 0.62,
      lead: 4,
    },
  )
  cut([half - 34, -high - 4, half - 2, -high + 30, half - 36, -high + 26], {
    colors: ["#bdb0cc"],
    light: 0.7,
    lead: 3,
  })
})

export const goodLine: FurnitureLook = {
  glasses: [sheet],
  create(piece) {
    const page = createPart(sheet).view
    const lines = POEM.map((line, i) =>
      words(line, 0, -high + 44 + i * 40, {
        size: 24,
        color: "#1d1440",
        isFixed: true,
      }),
    )
    const view = new Container({ children: [page, ...lines] })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw(_, alpha) {
        const steps = piece.steps + alpha
        const isDone = piece.length >= LINES
        lines.forEach((line, i) => {
          // The newest runs out of its blot, and is read by then.
          const isNew = i > 0 && i === piece.length - 1
          line.visible = i < piece.length
          line.alpha = isNew ? smooth(steps / 40) : 1
          line.scale.x = isNew ? mix(0.2, 1, smooth(steps / 40)) : 1
        })
        // It is brighter than all around it once somebody has written it to its end.
        page.alpha = isDone ? 1 : 0.8
      },
    }
  },
}
