import { Container, Point } from "pixi.js"
import { PAGE_LONG, sideOf, spineOf, turnedOf } from "@/src/sim/furniture/diary"
import { strips } from "../glass/cuts"
import { createPart, createRibbon } from "../glass/part"
import { box, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const PAPER = ["#f6ead0", "#eeddb8", "#fff4e0"]
const THICK = 26
const JOINTS = 22

/** The page from its side, with a gilded edge above, and what is written below. */
const leaf = cutGlass((cut) => {
  cut(box(0, 0, PAGE_LONG, THICK), {
    colors: PAPER,
    light: 0.9,
    cut: strips(0, 70),
  })
  cut(box(0, 0, PAGE_LONG, 11), {
    colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
    light: 1,
    cut: strips(0, 70),
    lead: 4,
  })
})
/** Where it curls up from the spine, so that one can hit it. It leans to the right. */
const curl = cutGlass((cut) => {
  cut(
    limb(
      [-30, 0, -26, -90, 4, -150, 44, -168, 64, -142, 48, -122],
      [26, 23, 20, 17, 13, 7],
    ),
    { colors: PAPER, light: 0.95, cut: strips(1.2, 40), lead: 6 },
  )
  // The ribbon that marks where she stopped to write
  cut([-6, -20, 26, -20, 30, 6, 14, -6, -2, 6], {
    colors: ["#5a8fd0", "#4a7fc4"],
    light: 0.85,
    cut: strips(0, 16),
  })
})

export const diary: FurnitureLook = {
  glasses: [leaf, curl],
  create(piece) {
    const points = Array.from({ length: JOINTS }, () => new Point())
    const page = createRibbon(leaf, points).view
    const stub = createPart(curl).view
    stub.position.set(spineOf(piece), piece.y)
    let time = 0
    return {
      view: new Container({ children: [page, stub] }),
      step: () => {
        time += 1
      },
      draw() {
        const side = sideOf(piece)
        const turned = turnedOf(piece)
        // Its free end is behind its root on the way over, as paper bends.
        const bent = Math.sin(turned * Math.PI) * 1.15
        let x = spineOf(piece)
        let y = piece.y + THICK / 2
        const step = PAGE_LONG / (JOINTS - 1)
        points.forEach((point, i) => {
          point.set(x, y)
          const part = i / (JOINTS - 1)
          const over = turned * Math.PI - bent * part
          x += side * Math.cos(over) * step
          y -= Math.sin(over) * step
        })
        stub.scale.x = -side * Math.cos(turned * Math.PI) || 0.01
        stub.rotation = Math.sin(time / 34) * 0.03
      },
    }
  },
}
