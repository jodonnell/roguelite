import { Container, Graphics } from "pixi.js"
import { middleOf } from "@/src/sim/traps/trap"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { drawDanger, redHalo, type TrapLook, warningOf } from "./figure"

/** Half of the book, lying to the right of its spine with the pages up. */
const REACH = 118
const half = (cover: readonly string[], page: readonly string[]): Glass => [
  {
    points: [-3, -9, REACH + 6, -9, REACH + 9, -2, REACH + 4, 4, -3, 4],
    colors: cover,
    isSharp: true,
    light: 1,
    outer: 5,
    cut: (x) => Math.floor((x + 6) / 31),
  },
  {
    points: [-2, -22, 14, -27, 44, -28, 80, -25, 108, -23, 113, -9, -2, -9],
    colors: page,
    light: 1.3,
    outer: 4,
    inner: 2,
    cut: (x, y) => Math.floor((x + 2) / 29) * 3 + (y < -16 ? 0 : 1),
  },
  // Brass corners, which are its teeth.
  ...[66, 88, 110].map((x) => ({
    points: [x - 9, -23, x, -41, x + 8, -23],
    colors: ["#ffcf4a", "#ffb93a"],
    isSharp: true,
    light: 1.35,
    outer: 3.6,
    cut: (px: number) => (px < x ? 0 : 1),
  })),
]
const right = half(["#8a4ad8", "#7440c4", "#9a5ae6"], ["#fff4d8", "#ffe9c0"])
const left = half(["#7440c4", "#9a5ae6", "#8a4ad8"], ["#ffefcf", "#fff8e6"])

/** The end of a ribbon that hangs out of it like a tongue. */
const ribbon: Glass = [
  {
    points: [-9, 0, 9, 0, 10, 26, 0, 18, -10, 26],
    colors: ["#38c8b0", "#2fb09c"],
    isSharp: true,
    light: 1.1,
    outer: 4,
    cut: (_, y) => (y < 11 ? 0 : 1),
  },
]
const spine: Glass = [
  disc(0, -8, 13, 12, "#ffcf4a", { light: 1.15, cut: (x) => (x < 0 ? 0 : 1) }),
]

export const snapfolio: TrapLook = {
  glasses: [right, left, ribbon, spine],
  splinters: ["#fff4d8", "#ffcf4a", "#9a5ae6"],
  create({ box }) {
    const danger = new Graphics()
    const halves = [left, right].map((glass) => {
      const halo = redHalo(glass)
      const view = new Container({
        children: [halo, createPart(glass).view],
      })
      return { view, halo }
    })
    halves[0].view.scale.x = -1
    const tongue = createPart(ribbon).view
    tongue.y = -4
    const book = new Container({
      children: [tongue, ...halves.map(({ view }) => view)],
      x: middleOf(box),
      y: box.bottom,
    })
    book.addChild(createPart(spine).view)
    const reach = (box.right - box.left) / 2
    return {
      view: new Container({ children: [danger, book] }),
      draw(trap, at, time) {
        const warned = warningOf(trap)
        const shiver = warned * Math.sin(time * 1.9) * 0.035
        // It breathes while it waits, and gapes before it snaps.
        const breath =
          trap.mood === "idle" ? 0.035 + 0.03 * Math.sin(time / 26) : 0
        const angle = at * (Math.PI / 2 - 0.09) + breath + warned * 0.3 + shiver
        halves[0].view.rotation = angle
        halves[1].view.rotation = -angle
        for (const { halo } of halves) {
          halo.alpha = trap.mood === "strike" ? 1 : warned * 0.9
        }
        tongue.scale.y = 1 + 0.12 * Math.sin(time / 11) + warned * 0.5
        tongue.rotation = Math.sin(time / 17) * 0.15
        danger.clear()
        if (warned === 0) return
        const x = middleOf(box)
        const ring = Array.from({ length: 13 }, (_, i) => {
          const turn = Math.PI + (i / 12) * Math.PI
          return [
            x + Math.cos(turn) * reach,
            box.bottom + Math.sin(turn) * reach,
          ]
        })
        const panes = ring
          .slice(1)
          .map((point, i) => [x, box.bottom, ...ring[i], ...point])
        drawDanger(danger, panes, warned, ring.flat())
      },
    }
  },
}
