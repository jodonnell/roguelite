import { Container, Graphics } from "pixi.js"
import type { Trap } from "@/src/sim/traps/trap"
import { clamp01 } from "../between"
import { eyes, NIGHT } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { INK } from "../look"
import { drawDanger, redHalo, type TrapLook, warningOf } from "./figure"

/** Half of it as it flies. It is drawn so, with the nib to the right. */
const HALF = 78
const DANGER = "#ff3a1e"
const EYES = {
  at: [
    [4, -9],
    [27, -9],
  ],
  size: 8.5,
} as const

const quill = (mood: "calm" | "angry" | "dazed"): Glass => [
  // The feather, in barbs.
  {
    points: [
      -80, -4, -72, -16, -46, -22, -10, -20, 16, -12, 30, -4, 30, 4, 12, 13,
      -14, 20, -50, 20, -74, 12,
    ],
    colors: ["#f4ecff", "#d8c8ff", "#fff8ff", "#c4b0f4"],
    light: 1.15,
    outer: 5,
    inner: 2.4,
    cut: (x, y) =>
      Math.floor((x + Math.abs(y) * 0.8 + 120) / 20) + (y < 0 ? 0 : 20),
  },
  {
    points: [-78, -1.5, 34, -4, 34, 4, -78, 1.5],
    colors: ["#ffcf4a"],
    isSharp: true,
    light: 1.2,
    outer: 2.4,
  },
  {
    points: [30, -10, 50, -9, 80, 1, 50, 9, 30, 10],
    colors: ["#ffcf4a", "#e39a35"],
    isSharp: true,
    light: 1.2,
    outer: 4.5,
    cut: (_, y) => (y < 0 ? 0 : 1),
  },
  {
    points: [60, -5, 80, 1, 60, 5],
    colors: ["#ff3a1e"],
    isSharp: true,
    light: 1.4,
    outer: 2.6,
  },
  // Spectacles, as it is very exact.
  ...[4, 27].map((x) => ({
    points: ellipse(x, -9, 12.5, 12.5, 14),
    colors: ["#8a5ab0"],
    light: 0.8,
    outer: 3.4,
  })),
  ...eyes({ ...EYES, pupil: NIGHT }, mood),
]
const looks = {
  calm: quill("calm"),
  angry: quill("angry"),
  dazed: quill("dazed"),
}

const placeOf = ({ box, way }: Trap, at: number) => {
  const home = way > 0 ? box.left + HALF : box.right - HALF
  return home + way * at * (box.right - box.left - 2 * HALF)
}

export const proofreader: TrapLook = {
  glasses: Object.values(looks),
  splinters: ["#f4ecff", "#c4b0f4", "#ff5a4a"],
  create({ box }) {
    const line = new Graphics()
    const pictures = Object.entries(looks).map(([mood, glass]) => {
      const halo = redHalo(glass)
      const view = new Container({ children: [halo, createPart(glass).view] })
      return { mood, view, halo }
    })
    const pen = new Container({ children: pictures.map(({ view }) => view) })
    /** Where the last line was struck, which dries slowly. */
    let dries = { y: 0, from: 0, to: 0, wet: 0 }
    let turn = Math.PI / 2
    let before = 0
    return {
      view: new Container({ children: [line] }),
      front: pen,
      draw(trap, at, time) {
        const { mood, moodSteps, way, count } = trap
        const passed = Math.max(0, Math.min(3, time - before))
        before = time
        const warned = warningOf(trap)
        const isStriking = mood === "strike"
        const isDazed = mood === "rest" && count > 100 && moodSteps > 0
        const x = placeOf(trap, at)
        // It hangs with its nib down, and lies down along the line to strike it.
        const lies = isStriking ? 1 : clamp01(warned * 2.2)
        const spin = isDazed
          ? moodSteps * 0.24 * Math.max(0, 1 - moodSteps / 90)
          : 0
        const wanted = Math.PI / 2 - lies * (Math.PI / 2) + spin
        turn += (wanted - turn) * (1 - 0.72 ** passed)
        const bob = lies < 1 ? Math.sin(time / 15) * 7 : 0
        const back = warned ** 2 * 16 + Math.sin(time * 2) * warned * 2
        const y = trap.goal || (box.top + box.bottom) / 2
        pen.position.set(x - way * back, y + bob + (isDazed ? 14 : 0))
        pen.scale.set(way, 1)
        pen.rotation = turn * way
        const shown = isDazed ? "dazed" : lies > 0 ? "angry" : "calm"
        for (const one of pictures) {
          one.view.visible = one.mood === shown
          one.halo.alpha = isStriking ? 1 : warned
        }
        line.clear()
        if (warned > 0) {
          // It underlines whoever it has found, with a wavy line that grows across.
          const from = way > 0 ? box.left + 2 * HALF : box.right - 2 * HALF
          const end = way > 0 ? box.right : box.left
          const long = Math.abs(end - from)
          const grown = clamp01(warned * 1.8)
          const dashes = Math.floor(long / 62)
          const panes = Array.from({ length: dashes }, (_, i) => {
            const a = from + way * i * 62
            const b = a + way * 54
            return [
              a,
              y - 20,
              b,
              y - 20,
              b - way * 6,
              y + 20,
              a - way * 6,
              y + 20,
            ]
          })
          drawDanger(line, panes.slice(0, Math.ceil(dashes * grown)), warned)
        }
        if (isStriking) {
          const from = placeOf(trap, 0)
          dries = { y, from, to: x, wet: 1 }
        } else dries.wet = Math.max(0, dries.wet - passed / 46)
        if (dries.wet > 0) {
          const { from, to } = dries
          const thick = 9 * dries.wet
          const points = Array.from({ length: 25 }, (_, i) => {
            const part = i / 24
            return [
              from + (to - from) * part,
              dries.y + Math.sin(part * 21) * 3,
            ]
          }).flat()
          line
            .poly(points, false)
            .stroke({ color: INK, width: thick + 7, alpha: dries.wet })
          line
            .poly(points, false)
            .stroke({ color: DANGER, width: thick, alpha: dries.wet })
        }
      },
    }
  },
}
