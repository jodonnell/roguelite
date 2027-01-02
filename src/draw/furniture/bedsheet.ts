import { Container, Graphics } from "pixi.js"
import { COMES_STEPS, SHEET_HEIGHT } from "@/src/sim/furniture/bedsheet"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { placeOf } from "../between"
import { disc, NIGHT } from "../foes/pieces"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { INK } from "../look"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"

type Place = Readonly<{ x: number; y: number }>

const H = SHEET_HEIGHT
const LINEN = ["#eaf2ff", "#c4dcff", "#fff8e4", "#c4dcff"]

/** It hangs from the line at 0, and is as wide as what it stops. */
const sheet: Glass = [
  {
    points: [
      -64,
      2,
      -20,
      9,
      20,
      9,
      64,
      2,
      66,
      H * 0.5,
      62,
      H - 6,
      40,
      H + 4,
      16,
      H - 7,
      -10,
      H + 3,
      -38,
      H - 8,
      -62,
      H + 2,
      -67,
      H * 0.5,
    ],
    colors: LINEN,
    light: 0.62,
    cut: strips(0, 26),
    outer: 6,
  },
  {
    points: [-58, H - 48, 58, H - 48, 58, H - 34, -58, H - 34],
    colors: ["#ffc94a"],
    light: 0.62,
    outer: 3.5,
  },
]
/** Somebody has slept in it for too long: more light comes through each time. */
const holes: readonly Glass[] = [
  [[-24, 74, 15, 18]],
  [[27, 126, 17, 15]],
  [[-18, 168, 19, 15]],
].map((all) =>
  all.map(([x, y, a, b]) => ({
    points: ellipse(x, y, a, b, 9),
    colors: [NIGHT],
    light: 0.3,
    outer: 4,
  })),
)
const pegGlass: Glass = [
  disc(0, 0, 6, 12, "#ffc94a", { light: 1.2, outer: 3.5 }),
]

/** All of her under it, with a hole for each eye, and neither where her eyes are. */
const ghost: Glass = [
  {
    points: [
      -112, 78, -124, 40, -108, -14, -66, -48, -20, -44, 6, -84, 46, -104, 88,
      -84, 100, -40, 96, 0, 118, 46, 122, 80, 94, 70, 66, 84, 36, 70, 6, 84,
      -26, 70, -58, 84, -86, 70,
    ],
    colors: LINEN,
    light: 1.1,
    cut: strips(0.12, 30),
    outer: 7,
  },
  {
    points: [-100, 40, 106, 40, 110, 54, -104, 54],
    colors: ["#ffc94a"],
    light: 1.1,
    outer: 3.5,
  },
  disc(40, -54, 11, 15, NIGHT, { light: 0.3, outer: 4 }),
  disc(76, -44, 9, 12, NIGHT, { light: 0.3, outer: 4 }),
]

/** The line goes from wall to wall, and sags to each sheet that was pulled down. */
const pull = (g: Graphics, y: number, sheets: readonly Place[]) => {
  const ends = { left: { x: CELL, y: y - 12 }, right: SCREEN_WIDTH - CELL }
  const lay = () => {
    g.moveTo(ends.left.x, ends.left.y)
    for (const at of sheets) g.lineTo(at.x - 54, at.y).lineTo(at.x + 54, at.y)
    return g.lineTo(ends.right, y - 12)
  }
  g.clear()
  lay().stroke({ color: INK, width: 9, join: "round" })
  lay().stroke({ color: "#c99a55", width: 4, join: "round" })
}

export const bedsheet: FurnitureLook = withEyes({
  glasses: [sheet, ...holes, pegGlass, ghost],
  create(piece, run) {
    const cloth = createPart(sheet).view
    const worn = holes.map((glass) => createPart(glass).view)
    const linen = new Container({ children: [cloth, ...worn] })
    const pegs = [-54, 54].map((x) => {
      const peg = createPart(pegGlass).view
      peg.position.set(x, 0)
      return peg
    })
    const hung = new Container({ children: [linen, ...pegs] })
    const view = new Container({ children: [hung] })
    const { pieces } = run.rooms[run.at]
    // The first of them has the line that all of them hang on.
    const isFirst = pieces.find(({ kind }) => kind === "bedsheet") === piece
    const line = new Graphics()
    if (isFirst) view.addChildAt(line, 0)
    const { view: under } = createPart(ghost)
    const front = new Container({ children: [under] })

    let [turn, speed, time] = [0, 0, 0]
    return {
      view,
      front,
      step({ freeze }) {
        if (freeze > 0) return
        time += 1
        // It swings behind the way it slides.
        const draught = Math.sin(time / 41 + piece.homeX) * 0.0008
        speed += piece.vx * 0.0016 + draught - turn * 0.03
        speed *= 0.9
        turn += speed
      },
      draw(now, alpha) {
        const { x, y } = placeOf(piece, alpha)
        const { state, steps } = piece
        const isUp = state === "" || state === "comes"
        hung.visible = isUp
        front.visible = state === "wraps"
        hung.position.set(x, y)
        hung.alpha = state === "comes" ? Math.min(1, steps / COMES_STEPS) : 1
        linen.rotation = turn
        if (isFirst) {
          const isOnIt = ({ kind, state: its }: typeof piece) =>
            kind === "bedsheet" && (its === "" || its === "comes")
          const sheets = now.rooms[now.at].pieces.filter(isOnIt)
          const places = sheets.map((one) => placeOf(one, alpha))
          pull(
            line,
            piece.homeY,
            places.toSorted((a, b) => a.x - b.x),
          )
        }
        worn.forEach((hole, i) => {
          hole.visible = piece.turn > (i + 0.6) / (worn.length + 0.6)
        })
        if (!front.visible) return
        const her = now.rooms[now.at].foes[0]
        const facing = her?.facing ?? 1
        const flails = Math.sin(time / 3.4)
        under.scale.set(facing * (1.12 + flails * 0.05), 1.1 - flails * 0.06)
        under.rotation = Math.sin(time / 5.1) * 0.05
        under.position.set(x, y + 66)
      },
    }
  },
})
