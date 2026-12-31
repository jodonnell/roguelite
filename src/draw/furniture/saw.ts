import { Container } from "pixi.js"
import {
  CRACK_STEPS,
  HANDLE,
  SAW_LENGTH,
  SAWN,
  STROKES,
} from "@/src/sim/furniture/saw"
import { CELL } from "@/src/sim/grid"
import { mix, placeOf } from "../between"
import { bricks, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, oval } from "../things/shapes"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = SAW_LENGTH / 2
const TEETH = 30
const TOOTH = SAW_LENGTH / TEETH
const STEEL = ["#8fa9c4", "#a3bbd0", "#7b96b6", "#b4c8d8"]

/** The blade, with its back at 0. Its teeth point down, and lean both ways. */
const blade: Glass = [
  {
    points: [
      -W,
      6,
      W,
      6,
      W,
      34,
      ...Array.from({ length: TEETH }, (_, i) => {
        const x = W - i * TOOTH
        return [x - TOOTH / 2, 58, x - TOOTH, 34]
      }).flat(),
    ],
    colors: STEEL,
    isSharp: true,
    light: 0.74,
    outer: 5,
    cut: strips(0.35, 74),
  },
  lip(-W, W),
]
/** One that two hands fit around, of each aunt's own color. */
const handle = (colors: readonly string[]): Glass => [
  {
    points: box(-9, -20, 18, 66),
    colors: ["#c8953c"],
    isSharp: true,
    light: 0.8,
    outer: 4.5,
  },
  {
    points: [
      -14,
      -HANDLE + 4,
      14,
      -HANDLE + 4,
      17,
      -HANDLE + 34,
      13,
      -14,
      -13,
      -14,
      -17,
      -HANDLE + 34,
    ],
    colors,
    light: 0.86,
    outer: 5.5,
    cut: (_, y) => Math.floor((y + HANDLE) / 18),
  },
]
const handles = [handle(["#3fa0a8", "#56b6ba"]), handle(["#c86aa8", "#dc84b8"])]

const [HALF, DOWN] = [SAWN.aside * CELL, SAWN.down * CELL]
/** What is to be sawn off: the lower end of the wall, with a cupboard in it. */
const cupboard: Glass = [
  {
    points: box(-HALF, 0, HALF * 2, DOWN),
    colors: ["#5a4a78", "#645284", "#52426e"],
    isSharp: true,
    light: 0.5,
    outer: 7,
    cut: bricks(80, 60, 3),
  },
  ...[-1, 1].map((side): Shape => ({
    points: box(side * 48 - 44, 24, 88, DOWN - 52),
    colors: side < 0 ? ["#2f7f86", "#3a8c90"] : ["#9a4f86", "#a85c92"],
    isSharp: true,
    light: 0.6,
    outer: 5.5,
    cut: (x, y) => (Math.abs(x - side * 48) < 26 && y > 42 && y < 134 ? 1 : 0),
  })),
  ...[-1, 1].map((side): Shape => ({
    points: oval(side * 12, 92, 8),
    colors: ["#ffcf4a"],
    light: 0.95,
    outer: 3.6,
  })),
]
/** The wood that is still whole, over the blade. It gets shorter with each stroke. */
const bridge: Glass = [
  {
    points: box(-HALF, -CELL, HALF * 2, CELL),
    colors: ["#5a4a78", "#645284", "#6c5a8c"],
    isSharp: true,
    light: 0.5,
    outer: 6,
    cut: bricks(80, 60, 8),
  },
]
const kerf: Glass = [
  {
    points: [
      -HALF,
      -16,
      -60,
      -13,
      0,
      -17,
      70,
      -12,
      HALF,
      -15,
      HALF,
      2,
      -HALF,
      2,
    ],
    colors: ["#1a1430"],
    isSharp: true,
    light: 0.2,
    outer: 3,
  },
]
/** What is left of it: boards, and a door that still swings. */
const rubble: Glass = [
  [-104, 0, 88, 26, 0.1],
  [-40, 0, 96, 24, -0.12],
  [48, 0, 84, 30, 0.06],
  [-66, -22, 78, 22, -0.3],
  [22, -24, 90, 20, 0.22],
].map(([x, y, w, h, lean], i): Shape => ({
  points: [x, y, x + w, y, x + w - 4, y - h + lean * w, x + 4, y - h],
  colors: i % 2 ? ["#2f7f86", "#3a8c90"] : ["#645284", "#5a4a78"],
  isSharp: true,
  light: 0.52,
  outer: 5,
  cut: strips(0, 40),
}))

export const saw: FurnitureLook = dimmed({
  glasses: [blade, ...handles, cupboard, bridge, kerf, rubble],
  create(piece) {
    const steel = new Container({ children: [createPart(blade).view] })
    handles.forEach((glass, i) => {
      const one = createPart(glass).view
      one.x = (i * 2 - 1) * (W - 20)
      steel.addChild(one)
    })
    const lower = createPart(cupboard).view
    const wall = createPart(bridge).view
    const cut = createPart(kerf).view
    const heap = createPart(rubble).view
    const { homeX, homeY } = piece
    for (const one of [wall, cut]) one.position.set(homeX, homeY)
    heap.x = homeX
    const view = new Container({
      children: [heap, steel, lower, wall, cut],
    })
    let ring = 0
    return {
      view,
      trembling: [steel],
      step() {
        ring *= 0.88
      },
      told({ what }) {
        ring = what === "saws" ? 0.5 : 1
      },
      draw(_, alpha) {
        const { x, y } = placeOf(piece, alpha)
        steel.position.set(x, y - CELL)
        steel.rotation = Math.sin(piece.steps * 1.3) * ring * 0.006
        const { state, steps } = piece
        const isDown = state === "lies"
        const shake =
          state === "cracks"
            ? Math.sin(steps * 2.2) * 3 * (steps / CRACK_STEPS)
            : 0
        const drop = mix(piece.wasTurn, piece.turn, alpha)
        lower.visible = !isDown
        lower.position.set(homeX + shake, homeY + drop)
        lower.rotation = state === "falls" ? drop * 0.0003 : shake * 0.003
        cut.scale.x = Math.min(1, 0.4 + (0.6 * piece.spin) / STROKES)
        // It is cut from the side that was struck first.
        heap.visible = isDown
        heap.y = homeY + piece.turn + SAWN.down * CELL
      },
    }
  },
})
