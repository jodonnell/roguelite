import { Container } from "pixi.js"
import { standsOn } from "@/src/sim/foes/bridegoneFalls"
import { roofAt } from "@/src/sim/foes/bridegoneWays"
import { FLUE } from "@/src/sim/furniture/flue"
import { CELL, cellAt } from "@/src/sim/grid"
import { line, ring, round, spot, wash } from "../glass/brush"
import { bricks } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import type { FurnitureLook } from "./figure"

const { half: HALF, high: HIGH } = FLUE
const RIM = 17

/** The dark in it, and the far side of its rim. */
const mouth: Glass = [
  {
    points: ring(0, -HIGH + 2, HALF - 4, 13),
    colors: ["#2a1450"],
    light: 0.5,
    outer: 6,
    painted: {},
  },
]
/** A pot of clay that is as wide as two. What is in it is behind this. */
const front: Glass = [
  {
    points: [
      -HALF + 8, -HIGH + 8, HALF - 8, -HIGH + 8, HALF - 15, 2, -HALF + 15, 2,
    ], // prettier-ignore
    colors: ["#d98a4c", "#e8a060"],
    light: 0.95,
    cut: (x) => (x > 4 ? 1 : 0),
    outer: 6,
    inner: 3,
    painted: {
      deep: "#6a2c78",
      high: "#ffe6ae",
      round: 20,
      strokes: [
        wash([-HALF + 12, -30, HALF - 12, -30], 8, 0.4),
        line([-28, -8, 0, -5, 30, -8], 3, { strength: 0.6 }),
        ...[-26, 0, 26].map((x) =>
          spot(round(x, -17, 5, 6), "ink", { strength: 0.8 }),
        ),
      ],
    },
  },
  {
    points: [
      -HALF, -HIGH + 1, 0, -HIGH + 5, HALF, -HIGH + 1, HALF - 1, -HIGH + RIM, 0,
      -HIGH + RIM + 5, -HALF + 1, -HIGH + RIM,
    ], // prettier-ignore
    colors: ["#f0b070"],
    light: 1.1,
    outer: 6,
    painted: { deep: "#8a3c70", high: "#fff0c0", round: 7 },
  },
]

const WIDE = CELL - 7
/** The stack that it stands on, down to the roof, which may be a slope. */
const stackOf = (left: number, right: number): Glass => [
  {
    points: [-WIDE, 0, WIDE, 0, WIDE, right, -WIDE, left],
    colors: ["#5c4a80", "#524278", "#685688", "#4c3e70"],
    isSharp: true,
    light: 0.34,
    cut: bricks(44, 21),
    outer: 6,
    inner: 2.4,
    painted: { deep: "#2c1658", high: "#e8b8c8", round: 16 },
  },
]
const stacks: Record<string, Glass> = {}
/** One glass for each depth, so that it is painted once. */
const stackIn = (left: number, right: number) =>
  (stacks[`${left} ${right}`] ??= stackOf(left, right))

/** A chimney, as wide as two. */
export const flue: FurnitureLook = {
  glasses: [mouth, front],
  create(piece, run) {
    const { homeX, homeY } = piece
    const { grid } = run.rooms[run.at]
    const stands = cellAt(grid, Math.floor(homeX / CELL), homeY / CELL)
    const view = new Container()
    if (stands === "platform") {
      const deep = (x: number) => (roofAt(grid, x) ?? homeY + CELL) - homeY - 14
      const stack = createPart(
        stackIn(deep(homeX - WIDE + 2), deep(homeX + WIDE - 2)),
      ).view
      stack.position.set(homeX, homeY + 18)
      view.addChild(stack)
    }
    const pot = createPart(mouth).view
    const rim = createPart(front).view
    const near = createPart(front).view
    for (const one of [pot, rim, near]) one.position.set(homeX, homeY)
    view.addChild(pot, rim)
    return {
      view,
      front: near,
      draw(now) {
        // It is before him only while he stands in it, or it would hide his face.
        near.visible = standsOn(now, piece)
      },
    }
  },
}
