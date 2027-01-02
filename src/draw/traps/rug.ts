import type { Direction } from "@/src/sim/body"
import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { THICK, THIN } from "@/src/sim/traps/rug"
import { farOf } from "@/src/sim/traps/trap"
import { disc, eyes } from "../foes/pieces"
import { box as rect, ellipse } from "../glass/shapes"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { propGlass } from "../things/props"
import { redHalo, type TrapLook, warningOf } from "./figure"
import { drawDust } from "../danger/tells"

/** How long a piece of the pattern is, and how thick the rug lies. */
const TILE = 120
const LIES = 15

/** A piece of the rug from its edge, seen a little from above. */
const tile = (field: readonly string[], heart: string): Glass => [
  {
    points: rect(0, -LIES + 2, TILE, LIES),
    colors: field,
    isSharp: true,
    light: 1,
    outer: 4,
    cut: (x) => Math.floor(x / 30),
  },
  {
    points: [TILE / 2 - 22, -5, TILE / 2, -12, TILE / 2 + 22, -5, TILE / 2, 1],
    colors: [heart],
    isSharp: true,
    light: 1.2,
    outer: 2.6,
  },
]
const PLUM = ["#8a3a9a", "#7a328a", "#9a48aa"]
const TEAL = ["#2a8a94", "#247a86", "#349aa2"]
const tiles = [tile(PLUM, "#ffcf4a"), tile(TEAL, "#ffe9b0")]
const fringe: Glass = [0, 1, 2].map((i) => ({
  points: [0, -11 + i * 5, 24, -13 + i * 7, 24, -9 + i * 7, 0, -7 + i * 5],
  colors: ["#ffcf4a"],
  isSharp: true,
  light: 1.2,
  outer: 2.6,
}))

/** The roll from its end, 50 wide each way: a spiral with a sour face in it. */
const roll: Glass = [
  {
    points: ellipse(0, 0, 50, 50, 26),
    colors: PLUM,
    light: 1.05,
    outer: 6,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1) * 9),
  },
  {
    points: ellipse(2, 2, 37, 37, 22),
    colors: ["#ffcf4a", "#ffb93a"],
    light: 1.1,
    outer: 4,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1.05) * 7),
  },
  {
    points: ellipse(0, 1, 29, 29, 20),
    colors: TEAL,
    light: 1.1,
    outer: 4,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1.02) * 5),
  },
]
const sour: Glass = [
  ...eyes(
    {
      at: [
        [-9, -5],
        [10, -5],
      ],
      size: 8,
    },
    "angry",
  ),
  {
    points: [-10, 13, 0, 8, 10, 13, 8, 17, 0, 12, -8, 17],
    colors: ["#1a1030"],
    light: 0.4,
    outer: 1,
  },
]
/** What holds the painted chest up from behind. */
const strut: Glass = [
  {
    points: [-6, 0, 5, 0, 2, -52, -5, -52],
    colors: ["#c9803a"],
    isSharp: true,
    outer: 4,
  },
  disc(-1, -52, 7, 7, "#e39a35", { outer: 3 }),
]

export const rug: TrapLook = {
  glasses: [...tiles, fringe, roll, sour, strut, ...propGlass.chest],
  splinters: ["#9a48aa", "#ffcf4a", "#349aa2"],
  create(trap) {
    const { box, plan } = trap
    const wide = box.right - box.left
    const count = Math.ceil(wide / TILE)
    const dust = new Graphics()
    const carpet = new Container({ x: box.left, y: box.bottom })
    for (let i = 0; i < count; i += 1) {
      const view = createPart(tiles[i % 2]).view
      view.x = i * TILE
      carpet.addChild(view)
    }
    const ends = [-1, 1].map((side) => {
      const view = createPart(fringe).view
      view.position.set(side < 0 ? 0 : wide, 0)
      view.scale.x = side
      return carpet.addChild(view)
    })
    /** What still lies on the floor. */
    const lying = new Graphics()
    carpet.mask = lying
    const halo = redHalo(roll)
    const spiral = createPart(roll).view
    const face = createPart(sour).view
    const wheel = new Container({ children: [halo, spiral, face] })
    const far = farOf(trap)
    const prop = createPart(strut).view
    const painted = createPart(propGlass.chest[0]).view
    const decoy = new Container({
      children: [prop, painted],
      x: far.x,
      y: far.y + CELL / 2,
      visible: !!plan.far,
    })
    let fallen = 0
    let before = 0
    return {
      view: new Container({
        children: [lying, carpet, dust, decoy],
      }),
      front: wheel,
      draw(now, at, time) {
        const passed = Math.max(0, Math.min(3, time - before))
        before = time
        const { way, mood, goal } = now
        const warned = warningOf(now)
        const thick = THIN + (THICK - THIN) * at
        const start = way > 0 ? box.left : box.right
        const x = start + way * (THICK + at * (wide - 2 * THICK))
        const isRolled = at > 0 || mood === "strike" || warned > 0
        const hop =
          warned > 0 ? Math.abs(Math.sin(time * 0.7)) * 15 * warned : 0
        const grown = at > 0 || mood === "strike" ? 1 : warned
        wheel.visible = isRolled
        wheel.position.set(x, box.bottom - thick * grown - hop)
        wheel.scale.set((thick / 50) * Math.max(0.2, grown))
        // It turns as far as it rolls.
        spiral.rotation = (way * at * (wide - 2 * THICK)) / 46
        face.rotation = Math.sin(time / 9) * 0.12
        halo.alpha = mood === "strike" ? 1 : warned
        lying.clear()
        const edge = x + way * thick * 0.2
        const [left, right] =
          at === 0 && mood !== "strike"
            ? [box.left - 40, box.right + 40]
            : way > 0
              ? [edge, box.right + 40]
              : [box.left - 40, edge]
        lying
          .rect(left, box.bottom - 40, Math.max(0, right - left), 60)
          .fill("white")
        for (const end of ends) end.rotation = Math.sin(time / 21) * 0.04
        // Once it is hit, the painted chest falls flat on its back.
        fallen = goal > 0 ? Math.min(1, fallen + passed / 16) : 0
        decoy.scale.set(1, 1 - 0.88 * fallen ** 2)
        painted.rotation = Math.sin(time / 31) * 0.012 * (1 - fallen)
        prop.position.set(-22, -2)
        prop.rotation = -0.42
        prop.visible = fallen < 1
        dust.clear()
        const reach: Direction = at > 0.5 === way > 0 ? -1 : 1
        // The carpet before it ripples, and dust flies out ahead of it.
        carpet.children.forEach((tile, i) => {
          const far = (i * TILE - (x - box.left)) * reach
          tile.y =
            warned > 0 && far > 0
              ? -Math.max(0, Math.sin(far / 105 - time * 0.45)) *
                24 *
                Math.min(1, warned * 2)
              : 0
        })
        if (warned === 0) return
        const long = Math.abs((reach > 0 ? box.right : box.left) - x)
        drawDust(dust, { x, y: box.bottom, long }, reach, warned, time)
      },
    }
  },
}
