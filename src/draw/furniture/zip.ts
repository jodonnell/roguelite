import { Container } from "pixi.js"
import { SLIDER, ZIP_CELLS, zipCells } from "@/src/sim/furniture/zip"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box } from "../glass/shapes"
import { oval, slices } from "../things/shapes"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const BRASS = ["#d0a048", "#c0903c", "#dcae58"]
const TAPE = ["#4c4a78", "#565484"]

/** A tooth that comes from above or below, with a knob on its end. */
const tooth = (x: number, isUpper: boolean, light: number): Shape => {
  const [root, end] = isUpper ? [10, 42] : [54, 22]
  const way = isUpper ? 1 : -1
  return {
    points: [
      x - 5,
      root,
      x + 5,
      root,
      x + 5,
      end - way * 12,
      x + 9,
      end - way * 5,
      x + 6,
      end,
      x - 6,
      end,
      x - 9,
      end - way * 5,
      x - 5,
      end - way * 12,
    ],
    colors: BRASS,
    isSharp: true,
    light,
    outer: 4,
  }
}
/** One cell of the floor, from its upper left. */
const shut: Glass = [
  {
    points: box(-1, 8, CELL + 2, CELL - 10),
    colors: TAPE,
    isSharp: true,
    light: 0.44,
    outer: 5,
    cut: (_, y) => (y < 32 ? 0 : 1),
  },
  ...[0, 1].flatMap((i) => [
    tooth(9 + i * 30, true, 0.7),
    tooth(24 + i * 30, false, 0.62),
  ]),
  lip(0, CELL, 1),
]
/** Both edges of it, drawn aside. They are behind the hero, and hold nothing. */
const open: Glass = [
  ...[-9, 57].map((y): Shape => ({
    points: box(-1, y, CELL + 2, 12),
    colors: TAPE,
    isSharp: true,
    light: 0.24,
    outer: 3,
  })),
  ...[9, 29, 49].flatMap((x) =>
    [3, 50].map((y): Shape => ({
      points: box(x - 4, y, 8, 9),
      colors: BRASS,
      isSharp: true,
      light: 0.26,
      outer: 2,
    })),
  ),
]

const { half: W, high: H } = SLIDER
const slider: Glass = [
  {
    points: [
      -W + 2,
      0,
      -W + 2,
      -H + 16,
      -W + 14,
      -H + 5,
      W - 14,
      -H + 5,
      W - 2,
      -H + 16,
      W - 2,
      0,
      W - 22,
      26,
      18,
      44,
      -18,
      44,
      -W + 22,
      26,
    ],
    colors: BRASS,
    light: 0.76,
    outer: 7,
    cut: strips(Math.PI / 2, 36),
  },
  {
    points: box(-24, -30, 48, 24),
    colors: ["#8a6428"],
    isSharp: true,
    light: 0.5,
    outer: 5,
  },
  lip(-W, W, -H + 1),
]
/** It is hinged at 0, and stands up. */
const tag: Glass = [
  {
    points: [
      -13, 4, -19, -34, -21, -84, -12, -100, 12, -100, 21, -84, 19, -34, 13, 4,
    ],
    colors: BRASS,
    light: 0.8,
    outer: 6.5,
    cut: strips(0, 34),
  },
  {
    points: oval(0, -76, 10, 11),
    colors: ["#2a2648"],
    light: 0.24,
    outer: 4,
  },
  {
    points: oval(0, -34, 9, 12),
    colors: ["#5f9aa0"],
    light: 0.76,
    outer: 4,
    cut: slices(4),
  },
]

export const zip: FurnitureLook = dimmed({
  glasses: [shut, open, slider, tag],
  create(piece) {
    const [{ row, from }] = zipCells(piece)
    const lay = (glass: Glass) =>
      Array.from({ length: ZIP_CELLS }, (_, i) => {
        const part = createPart(glass).view
        part.position.set((from + i) * CELL, row * CELL)
        return part
      })
    const [opened, closed] = [lay(open), lay(shut)]
    const pull = createPart(tag).view
    pull.y = -H + 8
    const runner = new Container({
      children: [pull, createPart(slider).view],
    })
    const view = new Container({ children: [...opened, ...closed, runner] })
    let swing = 0
    let speed = 0
    return {
      view,
      trembling: [runner],
      told({ what }) {
        if (what === "stops")
          speed += Math.sign(piece.x - piece.homeX || -1) * 0.1
        if (what === "sticks") speed += 0.05
        if (what === "catches") speed -= 0.12
      },
      step() {
        // The tag hangs back while the slider runs.
        const rest = -Math.sign(piece.vx) * 0.34
        speed += (rest - swing) * 0.09
        speed *= 0.86
        swing += speed
      },
      draw(run, alpha) {
        const { grid } = run.rooms[run.at]
        const x = mix(piece.wasX, piece.x, alpha)
        const rattle =
          piece.vx === 0 ? 0 : Math.sin((run.step + alpha) * 2.2) * 1.6
        runner.position.set(x, piece.y + rattle)
        pull.rotation = swing
        closed.forEach((part, i) => {
          part.visible = grid[row][from + i] === "solid"
          opened[i].visible = !part.visible
        })
      },
    }
  },
})
