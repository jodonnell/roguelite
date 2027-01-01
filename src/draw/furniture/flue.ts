import { Container, Graphics } from "pixi.js"
import { roofAt } from "@/src/sim/foes/bridegoneWays"
import { FLUE } from "@/src/sim/furniture/flue"
import { CELL, cellAt } from "@/src/sim/grid"
import { line, ring, spot, wash } from "../glass/brush"
import { bricks } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import type { FurnitureLook } from "./figure"

const { half: HALF, high: HIGH } = FLUE
const RIM = 17
const DANGER = "#ff3a1e"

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
          spot(ring(x, -17, 5, 6).slice(0, 24), "ink", { strength: 0.8 }),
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

/** Puffs that come out of it as it coughs. */
const PUFFS = 5

/** A chimney that one can climb into. It coughs when he is about to come out. */
export const flue: FurnitureLook = {
  glasses: [mouth, front],
  create({ homeX, homeY }, run) {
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
    const pot = new Container({ children: [createPart(mouth).view] })
    const halo = createHalo(front)
    halo.tint = DANGER
    halo.alpha = 0
    const near = new Container({ children: [halo, createPart(front).view] })
    for (const one of [pot, near]) one.position.set(homeX, homeY)
    const smoke = new Graphics()
    view.addChild(pot)
    const top = new Container({ children: [near, smoke] })
    let coughs = 0
    return {
      view,
      front: top,
      trembling: [pot, near],
      draw(now, alpha) {
        const piece = now.rooms[now.at].pieces.find(
          (one) => one.homeX === homeX && one.homeY === homeY,
        )
        const isOn = piece?.state === "coughs"
        coughs = isOn && piece ? piece.steps + alpha : 0
        const beat = Math.abs(Math.sin(coughs * 0.26))
        for (const one of [pot, near]) {
          one.scale.set(1 + beat * 0.09, 1 - beat * 0.13)
          one.rotation = isOn ? Math.sin(coughs * 0.9) * 0.06 : 0
        }
        halo.alpha = isOn ? 0.55 + beat * 0.45 : 0
        smoke.clear()
        if (!isOn) return
        for (let i = 0; i < PUFFS; i += 1) {
          const age = (coughs / 34 + i / PUFFS) % 1
          const x = homeX + Math.sin(i * 2.4 + age * 3) * 22
          const y = homeY - HIGH - age * 120
          const size = 9 + age * 20
          smoke.circle(x, y, size)
          smoke.fill({ color: "#2b1a44", alpha: 0.8 * (1 - age) })
          smoke.circle(x + size * 0.2, y - size * 0.25, size * 0.66)
          smoke.fill({ color: "#ff7a4a", alpha: 0.75 * (1 - age) })
        }
      },
    }
  },
}
