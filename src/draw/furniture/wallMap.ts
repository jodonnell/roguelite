import { Container } from "pixi.js"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const PAPER = ["#fff0c0", "#f8e2a4", "#fff6d4", "#f4d890"]
const HIGH = 100

/** The board it hangs on. Its middle is at 0, 0. */
const board = cutGlass((cut) => {
  cut(box(-92, -66, 184, 132), {
    colors: ["#6a4a9a", "#5c408c", "#7856a8"],
    light: 0.6,
    cut: strips(0, 46),
    lead: 7,
  })
  cut(box(-72, -48, 144, 96), {
    colors: ["#3a2c70"],
    light: 0.5,
    cut: strips(Math.PI / 2, 48),
    lead: 4,
  })
})
/** The castle on paper: its rooms, a way through them and a cross at the end. */
const paper = cutGlass((cut) => {
  cut([-74, -44, 70, -50, 78, 42, -68, 50], {
    colors: PAPER,
    light: 1.05,
    cut: strips(0.1, 48),
    lead: 6,
  })
  const rooms = [
    [-54, -22],
    [-26, -22],
    [2, -22],
    [2, 4],
    [30, 4],
  ]
  rooms.forEach(([x, y], i) =>
    cut(box(x, y, 24, 20), {
      colors: [i === 0 ? "#3fa89c" : "#6a86d0"],
      light: 0.9,
      lead: 4,
    }),
  )
  cut(limb([62, 20, 44, 34], [3]), { colors: ["#e8963a"], lead: 3 })
  cut(limb([44, 20, 62, 34], [3]), { colors: ["#e8963a"], lead: 3 })
  for (const [x, y] of [
    [-66, -38],
    [64, -42],
  ]) {
    cut(ellipse(x, y, 7, 7, 12), {
      colors: ["#ffc23e"],
      light: 1.1,
      cut: fan(x, y, 3),
      lead: 3,
    })
  }
})
const FLIES_STEPS = 34

/** The map flies to whoever finds it, and from there to its place on the screen. */
export const wallMap: FurnitureLook = {
  glasses: [board, paper],
  create(piece) {
    const back = createPart(board).view
    const sheet = createPart(paper).view
    const view = new Container({ children: [back, sheet] })
    const y = piece.y - HIGH - 46
    back.position.set(piece.x, y)
    let time = 0
    return {
      view,
      step() {
        time += 1
      },
      draw({ hero }, alpha) {
        const age = piece.state === "taken" ? piece.steps + alpha : 0
        const part = Math.min(1, age / FLIES_STEPS)
        sheet.visible = part < 1
        const ease = part * part * (3 - 2 * part)
        sheet.position.set(
          piece.x + (hero.x - piece.x) * ease,
          y +
            (hero.y - 90 - y) * ease -
            Math.sin(part * Math.PI) * 90 +
            Math.sin(time / 24) * 3,
        )
        sheet.rotation = Math.sin(time / 31) * 0.03 + ease * 0.6
        sheet.scale.set(1 - ease * 0.8)
      },
      lights: () =>
        piece.state === "taken"
          ? []
          : [
              {
                x: piece.x,
                y,
                reach: 420,
                color: [1, 0.86, 0.5],
                strength: 0.8,
              },
            ],
    }
  },
}
