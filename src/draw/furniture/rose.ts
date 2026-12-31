import { Container } from "pixi.js"
import { openness, ROSE_RADIUS } from "@/src/sim/furniture/rose"
import { fan } from "../glass/cuts"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { goldEdge } from "./gold"

const RINGS = [
  { far: 1.14, count: 7, from: 0, colors: ["#5a8fd0", "#4a7fc4"], light: 0.6 },
  {
    far: 0.86,
    count: 6,
    from: 0.5,
    colors: ["#7ab0e6", "#6aa0dc"],
    light: 0.68,
  },
  {
    far: 0.6,
    count: 5,
    from: 0.2,
    colors: ["#a8d0f4", "#98c4ee"],
    light: 0.78,
  },
  {
    far: 0.36,
    count: 4,
    from: 0.7,
    colors: ["#e4f0fa", "#d0e6f6"],
    light: 0.9,
  },
] as const
/** One petal, from its root: aside and out. */
const PETAL = [
  [-0.62, 0.35],
  [-0.5, 0.86],
  [0, 1],
  [0.5, 0.86],
  [0.62, 0.35],
  [0, 0.05],
]
const rings = RINGS.map(({ far, count, from, colors, light }) =>
  cutGlass((cut) => {
    const reach = far * ROSE_RADIUS
    for (let i = 0; i < count; i += 1) {
      const turn = ((i + from) / count) * Math.PI * 2
      const [x, y] = [Math.cos(turn), Math.sin(turn)]
      const points = PETAL.flatMap(([aside, out]) => [
        (x * out - y * aside * 0.95) * reach,
        (y * out + x * aside * 0.95) * reach,
      ])
      cut(points, { colors, light, isSoft: true, lead: 7 })
    }
  }),
)
const heart = cutGlass((cut) =>
  cut(ellipse(0, 0, 46, 46, 24), {
    colors: ["#ffe08a", "#ffd060"],
    light: 1.15,
    cut: fan(0, 0, 5, [22]),
    lead: 6,
  }),
)
/** What holds it as long as it is shut. */
const calyx = cutGlass((cut) => {
  for (const turn of [0.5, 1.6, 2.7, 3.9, 5.3]) {
    const [x, y] = [Math.cos(turn), Math.sin(turn)]
    cut(
      [
        x * 20 - y * 50,
        y * 20 + x * 50,
        x * 150,
        y * 150,
        x * 20 + y * 50,
        y * 20 - x * 50,
      ],
      { colors: ["#3c8a5c", "#4a9a62"], light: 0.62, lead: 7, isSoft: true },
    )
  }
})
const EDGE = ROSE_RADIUS * 0.8
const edge = goldEdge(-EDGE, EDGE)

export const rose: FurnitureLook = {
  glasses: [...rings, heart, calyx, edge],
  create(piece) {
    const leaves = createPart(calyx).view
    const petals = rings.map((ring) => createPart(ring).view)
    const middle = createPart(heart).view
    const top = createPart(edge).view
    const flower = new Container({
      y: ROSE_RADIUS,
      children: [leaves, ...petals, middle],
    })
    let time = 0
    return {
      view: new Container({
        x: piece.x,
        y: piece.y,
        children: [flower, top],
      }),
      step: () => {
        time += 1
      },
      draw() {
        const open = openness(piece)
        const breath = 1 + 0.012 * Math.sin(time / 40)
        petals.forEach((petal, i) => {
          // The outer ones first, and all of them wound up in the bud.
          const own = Math.max(0, Math.min(1, open * 1.6 - i * 0.2))
          const eased = 1 - (1 - own) ** 3
          petal.scale.set(
            (0.34 + 0.05 * i + eased * (0.66 - 0.05 * i)) * breath,
          )
          petal.rotation = (1 - eased) * (1.5 + i * 0.7)
        })
        middle.scale.set(0.2 + 0.8 * open)
        middle.visible = open > 0.4
        top.visible = open >= 1
        leaves.rotation = Math.sin(time / 90) * 0.04
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y + ROSE_RADIUS,
          reach: 260 + openness(piece) * 300,
          color: [0.5, 0.75, 1],
          strength: 0.22 + openness(piece) * 0.7,
        },
      ],
    }
  },
}
