import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { HOUR_STEPS, STILL, STILL_COIN } from "@/src/sim/furniture/lastingHour"
import { line, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { GILT, MILK, PLINTH, STEEL } from "../secrets/paint"
import type { FurnitureLook } from "./figure"

const HOURS = 13
const R = 330
const at = (turn: number, far: number) => [
  Math.cos(turn - Math.PI / 2) * far,
  Math.sin(turn - Math.PI / 2) * far,
]
/** One of thirteen panes of a great dial, seen from behind. */
const wedge = (colors: readonly string[], light: number): Glass => {
  const half = Math.PI / HOURS - 0.022
  return [
    {
      points: [
        ...at(-half * 0.72, 120),
        ...at(-half, R - 20),
        ...at(-half * 0.5, R + 6),
        ...at(0, R + 16),
        ...at(half * 0.5, R + 6),
        ...at(half, R - 20),
        ...at(half * 0.72, 120),
      ],
      colors,
      isSharp: true,
      light,
      outer: 6,
      inner: 2.6,
      cut: (_, y) => Math.floor(y / 74),
      painted: {
        ...PLINTH,
        round: 10,
        strokes: [line([0, -R + 62, 0, -R + 26], 7)],
      },
    },
  ]
}
const lit = wedge(["#7fb4d8", "#93c4e4", "#a4b0e8"], 0.86)
const spent = wedge(["#3a4478", "#434e86"], 0.46)
const hub: Glass = [
  {
    points: ellipse(0, 0, 104, 104, 40),
    colors: ["#4c4a8c", "#585698"],
    light: 0.56,
    outer: 6,
    inner: 2.6,
    cut: fan(0, 0, HOURS, [40]),
    painted: PLINTH,
  },
]
const hand: Glass = [
  {
    points: [-9, 40, -7, -200, -22, -216, 0, -286, 22, -216, 7, -200, 9, 40],
    colors: ["#ffdf90", "#ffe9b0"],
    isSharp: true,
    light: 1.05,
    outer: 5,
    inner: 2.2,
    cut: (_, y) => Math.floor(y / 60),
    painted: GILT,
  },
]

export const lastingHour: FurnitureLook = {
  glasses: [lit, spent, hub, hand],
  create(piece) {
    const panes = Array.from({ length: HOURS }, (_, i) => {
      const turn = ((i + 0.5) / HOURS) * Math.PI * 2
      const [on, off] = [createPart(lit).view, createPart(spent).view]
      const pane = new Container({ children: [off, on] })
      pane.rotation = turn
      return { on, pane }
    })
    const pointer = createPart(hand).view
    const view = new Container({
      children: [
        ...panes.map(({ pane }) => pane),
        createPart(hub).view,
        pointer,
      ],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw(_, alpha) {
        const steps = Math.min(HOUR_STEPS, piece.steps + alpha)
        const now = (steps / HOUR_STEPS) * HOURS
        panes.forEach(({ on }, i) => {
          // Each goes out as the hand has passed it.
          on.alpha = Math.max(0, Math.min(1, (i + 1 - now) * 3))
        })
        // It ticks on by whole seconds, with a little shake.
        const part = now % 1
        const tick = part < 0.12 ? Math.sin((part / 0.12) * Math.PI) * 0.02 : 0
        const by = Math.min(HOURS, Math.floor(now) + Math.min(1, part * 12))
        pointer.rotation = ((by - 1) / HOURS) * Math.PI * 2 + tick
        pointer.rotation = Math.max(0, pointer.rotation)
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y,
          reach: 900,
          strength: 0.7 * (1 - piece.steps / HOUR_STEPS) + 0.2,
          color: [0.66, 0.84, 1] as const,
        },
      ],
    }
  },
}

const W = STILL.width / 2
/** The top of each is what one stands on: it is level, whatever the rest does. */
const sill = (colors: readonly string[]): Glass[number] => ({
  points: box(-W, 0, STILL.width, 13),
  colors,
  isSharp: true,
  light: 0.98,
  outer: 5,
  inner: 2.2,
  cut: (x) => Math.floor((x + W) / 38),
  painted: GILT,
})
/** A tray, with tea that is on its way out of the pot. */
const tray: Glass = [
  sill(["#b8c0dc", "#ccd4ec"]),
  {
    points: [-W + 8, 12, W - 8, 12, W - 26, 26, -W + 26, 26],
    colors: ["#8c94bc", "#9ca4cc"],
    light: 0.8,
    outer: 4.4,
    painted: STEEL,
  },
  {
    points: [-34, 40, -44, 60, -34, 82, -6, 86, 14, 74, 16, 52, 2, 38],
    colors: ["#e8e4f8", "#c8d4f4"],
    light: 0.96,
    outer: 4.4,
    inner: 2,
    cut: fan(-14, 60, 6),
    painted: MILK,
  },
  {
    points: limb([14, 60, 34, 54, 44, 70, 42, 96], [7, 6, 5, 3]),
    colors: ["#d8985c", "#e8ac70"],
    light: 1,
    outer: 3.4,
    painted: MILK,
  },
]
/** A shelf that has let go of its wall, and three books that have let go of it. */
const book = (
  x: number,
  y: number,
  turn: number,
  color: string,
): Glass[number] => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  return {
    points: [
      [-20, -14],
      [20, -14],
      [20, 14],
      [-20, 14],
    ].flatMap(([a, b]) => [x + a * c - b * s, y + a * s + b * c]),
    colors: [color, "#f0e6d0"],
    isSharp: true,
    light: 0.9,
    outer: 4,
    inner: 2,
    cut: (px, py) => (-(px - x) * s + (py - y) * c > 6 ? 1 : 0),
    painted: PLINTH,
  }
}
const shelf: Glass = [
  sill(["#a87858", "#b88a68"]),
  book(-44, 44, 0.5, "#c86478"),
  book(4, 66, -0.7, "#5c90c8"),
  book(48, 42, 1.3, "#68a888"),
]
/** The lid of a trunk, with socks. */
const trunk: Glass = [
  sill(["#8c6a9c", "#9c7aac"]),
  {
    points: [-W + 6, 12, W - 6, 12, W - 12, 52, -W + 12, 52],
    colors: ["#7c5a8c", "#8a689a", "#6e4e7e"],
    isSharp: true,
    light: 0.84,
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor((x + W) / 34),
    painted: { ...PLINTH, strokes: [wash([-50, 44, 50, 44], 10, 0.4)] },
  },
  {
    points: [-30, 62, -14, 62, -12, 82, 6, 90, 4, 102, -22, 98, -30, 84],
    colors: ["#e8a85c", "#f4ecd8"],
    light: 0.98,
    outer: 3.6,
    cut: (_, y) => Math.floor(y / 11),
    painted: MILK,
  },
]
const things = [tray, shelf, trunk]

/** Things that were falling when it struck. Not one of them moves by a hair. */
export const stillThing: FurnitureLook = {
  glasses: things,
  create(piece) {
    const view = new Container({
      children: [createPart(things[piece.id % things.length]).view],
    })
    view.position.set(piece.x, piece.y)
    return { view, draw() {} }
  },
}

const coin: Glass = [
  {
    points: ellipse(0, 0, STILL_COIN, STILL_COIN, 24),
    colors: ["#ffd050", "#ffdc78", "#f8c040"],
    light: 1.2,
    outer: 4,
    inner: 1.8,
    cut: fan(0, 0, 6, [11]),
    painted: GILT,
  },
]

export const stillCoin: FurnitureLook = {
  glasses: [coin],
  create(piece) {
    const face = createPart(coin).view
    const shine = createHalo(coin, 24)
    shine.blendMode = "add"
    shine.tint = 0xffd070
    const view = new Container({ children: [shine, face] })
    view.position.set(piece.x, piece.y - CELL / 2)
    // Each has stopped in the middle of a turn of its own.
    face.scale.x = 0.45 + 0.55 * Math.abs(Math.sin(piece.id * 1.9))
    face.rotation = Math.sin(piece.id * 2.3) * 0.5
    return {
      view,
      draw({ step }, alpha) {
        const isTaken = piece.state === "taken"
        const age = isTaken ? (piece.steps + alpha) / 12 : 0
        view.visible = age < 1
        view.scale.set(1 + age * 0.7)
        view.alpha = 1 - age
        shine.alpha = 0.3 + 0.12 * Math.sin((step + alpha) / 24 + piece.id)
      },
    }
  },
}
