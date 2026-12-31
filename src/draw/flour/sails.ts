import { Container } from "pixi.js"
import { WIND_STEPS } from "@/src/sim/finds/runawaySails"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import type { Run } from "@/src/sim/state"
import { between, line, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"

const WOOD = { deep: "#4e2440", high: "#f0b878" }
const CLOTH = { deep: "#5a6a9c", high: "#fff8e2" }

/** One sail, that points right from its axle: a spar, and cloth on one side of it. */
const sail: Glass = [
  {
    points: [22, 3, 92, 1, 97, 38, 26, 40],
    colors: ["#dfe4ea", "#c9e2dc", "#efe2c4"],
    light: 1.05,
    outer: 4,
    inner: 2.6,
    isSharp: true,
    cut: strips(0, 22),
    painted: {
      ...CLOTH,
      round: 9,
      strokes: [
        ...between([26, 13, 94, 10], [28, 31, 95, 29], 3, (points) =>
          line(points, 1.6, { strength: 0.5 }),
        ),
        wash([34, 8, 88, 5], 6, 0.4, "light"),
      ],
    },
  },
  {
    points: [0, -5, 96, -4, 99, 1, 96, 5, 0, 6],
    colors: ["#a8683a"],
    outer: 3.6,
    painted: WOOD,
  },
]
const axle: Glass = [
  {
    points: ellipse(0, 0, 12, 12),
    colors: ["#ffc83e"],
    outer: 4,
    painted: { deep: "#b0602a", high: "#fff2b0" },
  },
]

export const sailPictures = [sail, axle]

const SAILS = 4
/** On his back: where, and how large they are while they hang there, and in the wind. */
const BACK = { x: -10, y: -72 }
const SIZE = { folded: 0.85, open: 1.3 }
const OPENS = 0.16
const IDLES = 0.012

/** The sails that ran away from the mill, on the back of the miller. */
export const createSails = () => {
  const cross = new Container({
    children: Array.from({ length: SAILS }, (_, i) => {
      const { view } = createPart(sail)
      view.rotation = (i / SAILS) * Math.PI * 2
      return view
    }),
  })
  const view = new Container({
    children: [cross, createPart(axle).view],
    visible: false,
  })
  let open = 0
  let turn = 0
  return {
    view,
    step({ hero, finds }: Run, { turning }: MillerKnack) {
      view.visible = finds.has.includes("runawaySails")
      if (!view.visible) return
      const isOpen = turning !== null
      open += ((isOpen ? 1 : 0) - open) * OPENS
      // They slow down before the wind is gone, and then only flutter.
      const gone = (finds.tallies.runawaySails ?? 0) / WIND_STEPS
      const wind = Math.max(0.12, Math.min(1, (1 - gone) * 4))
      turn += isOpen ? 0.24 * wind : IDLES + Math.abs(hero.vx) * 0.006
    },
    draw(x: number, y: number, facing: number) {
      if (!view.visible) return
      const size = SIZE.folded + (SIZE.open - SIZE.folded) * open
      view.position.set(x + BACK.x * facing, y + BACK.y)
      view.scale.set(size * facing, size)
      cross.rotation = turn
    },
  }
}
