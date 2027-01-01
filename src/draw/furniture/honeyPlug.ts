import { Container, Graphics } from "pixi.js"
import { PLUG } from "@/src/sim/furniture/honeyPlug"
import type { Piece } from "@/src/sim/furniture/piece"
import { cellAt, CELL } from "@/src/sim/grid"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { INK } from "../look"
import { oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"

const R = PLUG / 2
/** With a corner up, as nobody can stand on it. */
const hexagon = (size: number, y: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const way = ((i + 0.5) / 6) * Math.PI * 2
    return [Math.cos(way) * size, y + Math.sin(way) * size]
  }).flat()

/** A cell that is sealed, with a bulge. Its foot is at 0. */
const plug: Glass = [
  {
    points: hexagon(R * 1.2, -R),
    colors: ["#e8a83a", "#d8942c"],
    isSharp: true,
    light: 0.72,
    outer: 7,
    cut: slices(6),
  },
  {
    points: oval(0, -R, R * 0.72),
    colors: ["#fff0c0", "#ffe6a4"],
    light: 0.95,
    outer: 5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]
const crack: Glass = [
  {
    points: [
      -20,
      -R - 22,
      -4,
      -R - 6,
      -12,
      -R + 4,
      12,
      -R + 24,
      2,
      -R + 4,
      10,
      -R - 8,
    ],
    colors: ["#8a4a20"],
    isSharp: true,
    light: 0.4,
    outer: 3,
  },
]
const hole: Glass = [
  {
    points: hexagon(R * 1.2, -R),
    colors: ["#e8a83a", "#d8942c"],
    isSharp: true,
    light: 0.72,
    outer: 7,
    cut: slices(6),
  },
  {
    points: hexagon(R * 0.72, -R),
    colors: ["#ffb52e"],
    isSharp: true,
    light: 1.1,
    outer: 5,
  },
]

/** So long after one drop comes the next. Once it has cracks, more come. */
const DROP_EVERY = 110
const honey = (g: Graphics, x: number, y: number, r: number, long: number) => {
  for (const [grow, color] of [
    [4, INK],
    [0, "#ffb52e"],
  ] as const) {
    const half = r + grow
    g.roundRect(x - half, y - long - half, half * 2, long + half * 2, half)
    g.fill(color)
  }
  g.circle(x - r * 0.3, y - r * 0.2, r * 0.34).fill("#ffe9a8")
}
/** What gets out past the plug, and tells what is behind it. */
const seep = (
  g: Graphics,
  { x, y, id, hits }: Piece,
  floor: number,
  time: number,
) => {
  g.ellipse(x, floor + 1, 46 + hits * 16, 9).fill(INK)
  g.ellipse(x, floor, 41 + hits * 16, 6).fill("#e89f28")
  const every = DROP_EVERY / (1 + hits)
  const age = (time + id * 37) % every
  const swells = every * 0.6
  const lip = y - 6
  const long = Math.min(1, age / swells)
  if (age < swells) {
    honey(g, x + 9, lip + long * 24, 5 + long * 4, 12 + long * 20)
    return
  }
  honey(g, x + 9, lip + 6, 5, 12)
  const fall = lip + 24 + (age - swells) ** 2 * 0.42
  if (fall < floor) honey(g, x + 9, fall, 9, 4)
}

export const honeyPlug: FurnitureLook = {
  glasses: [plug, crack, hole],
  create(piece, run) {
    const { grid } = run.rooms[run.at]
    let row = Math.floor(piece.y / CELL)
    while (cellAt(grid, Math.floor(piece.x / CELL), row) === "empty") row += 1
    const floor = row * CELL
    const [whole, broken, open] = [plug, crack, hole].map(
      (glass) => createPart(glass).view,
    )
    const stream = new Graphics()
    let near = 0
    let jolt = 0
    let hits = piece.hits
    const view = new Container({ children: [open, whole, broken, stream] })
    for (const one of [whole, broken, open]) one.position.set(piece.x, piece.y)
    return {
      view,
      step({ hero }) {
        const isNear =
          Math.hypot(hero.x - piece.x, hero.y - 60 - piece.y) < 4 * CELL
        near += (Number(isNear) - near) * 0.08
        jolt *= 0.86
        if (piece.hits > hits) jolt = 1
        hits = piece.hits
      },
      draw(now, alpha) {
        whole.visible = piece.state === ""
        // There is a lot behind it: it bulges, and more so if somebody is near.
        const push = Math.sin((now.step + alpha) * 0.075 + piece.id * 2)
        const bulge = 1.04 + push * (0.03 + near * 0.05) + piece.hits * 0.06
        whole.pivot.y = -R
        whole.y = piece.y - R
        whole.scale.set(bulge)
        whole.rotation = jolt * Math.sin((now.step + alpha) * 1.4) * 0.2
        broken.visible = whole.visible && piece.hits > 0
        broken.scale.set(piece.hits > 1 ? 1.5 : 1)
        broken.pivot.y = piece.hits > 1 ? -8 : 0
        open.visible = !whole.visible
        stream.clear()
        if (whole.visible) {
          seep(stream, piece, floor, now.step + alpha)
          return
        }
        const time = piece.steps + alpha
        const from = piece.y - R + 4
        const isDry = piece.state === "dry"
        // The last of it still hangs there.
        const down = isDry
          ? from + 60
          : Math.min(floor, from + time * time * 0.4)
        const wide = isDry ? 7 : 16 + Math.sin(time * 0.17) * 3
        for (const [grow, color] of [
          [5, INK],
          [0, "#ffb52e"],
          [-9, "#ffe08a"],
        ] as const) {
          const half = wide + grow
          if (half <= 0) continue
          stream
            .roundRect(piece.x - half, from, half * 2, down - from + grow, half)
            .fill(color)
        }
        const spread = isDry
          ? 150
          : Math.max(0, Math.min(150, (time - 30) * 1.6))
        if (spread < 8) return
        stream
          .ellipse(piece.x, floor + 2, spread + 5, 13)
          .fill(INK)
          .ellipse(piece.x, floor + 1, spread, 9)
          .fill("#ffb52e")
          .ellipse(piece.x - spread * 0.3, floor - 2, spread * 0.3, 3)
          .fill("#ffe9a8")
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - R,
          reach: 380,
          color: [1, 0.68, 0.2],
          strength: piece.state === "" ? 0.35 : 0.9,
        },
      ],
    }
  },
}
