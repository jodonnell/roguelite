import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { tableIn, trayOf } from "@/src/sim/foes/butlerflyTray"
import type { Run } from "@/src/sim/state"
import { line, ring, round, spot, wash } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"

/** The table is so long, and its cloth hangs in so many points. */
const LONG = 16 * CELL
const HALF = LONG / 2
const POINTS = 12
const WIDE = LONG / POINTS
/** So long it is gone, and so long it takes to be laid again. */
const GONE = 250
const LAID = 40

const middles = Array.from(
  { length: POINTS },
  (_, i) => (i + 0.5) * WIDE - HALF,
)

/** Damask, with a hem that hangs in points. */
const cloth: Glass = [
  {
    points: [
      -HALF - 6,
      -5,
      HALF + 6,
      -5,
      HALF + 6,
      44,
      ...[...middles].reverse().flatMap((x) => [x, 74, x - WIDE / 2, 46]),
    ],
    // Calmer than he is, who stands before it.
    colors: ["#a8949c"],
    light: 0.64,
    outer: 5,
    painted: {
      deep: "#5a3c98",
      high: "#e8d0e4",
      round: 14,
      strokes: [
        line([-HALF, 30, HALF, 30], 3, { paint: "#8a62b8" }),
        ...middles.flatMap((x) => [
          line(ring(x, 49, 8), 2.6, { paint: "#7a4ca8" }),
          spot(round(x, 49, 3), "#f0b0a0"),
          wash([x + 36, 0, x + 40, 20, x + 38, 44], 9, 0.3),
        ]),
        line([-HALF, 0, HALF, 0], 7, { paint: "#fff6e8", width: [6] }),
      ],
    },
  },
]

/** What is on the table of the Butlerfly, until he pulls it off in one go. */
export const createTableclothView = () => {
  const view = new Container()
  view.visible = false
  let one: Container | null = null
  let time = 0
  let laidIn = -1
  return {
    view,
    step(run: Run) {
      if (run.freeze === 0) time += 1
    },
    draw(run: Run) {
      const { foes, grid } = run.rooms[run.at]
      const him = foes.find(({ kind }) => kind === "butlerfly")
      const table = him && tableIn(grid)
      // It stays there when he has sat down.
      if (!him || !table) {
        if (run.at !== laidIn) view.visible = false
        return
      }
      view.visible = true
      laidIn = run.at
      if (!one) {
        preloadGlass([cloth])
        one = createPart(cloth).view
        view.addChild(one)
      }
      const { bare } = trayOf(him)
      const middle = (table.left + table.right) / 2
      // He stands at one end of it, and it comes to him.
      const way = him.x < middle ? -1 : 1
      const gone = Math.min(1, bare / 11)
      const back = Math.min(1, Math.max(0, (bare - GONE) / LAID))
      const isOff = bare < GONE
      // It is bunched up at his hand, and is spread again from the left.
      const wide = isOff ? 1 - gone * gone * 0.9 : Math.max(0.02, back)
      one.visible = isOff ? gone < 1 : back > 0
      one.scale.set(wide, isOff ? 1 + gone * 0.5 : 1)
      one.x = isOff
        ? middle + way * (1 - wide) * (HALF + 60)
        : table.left + HALF * wide
      one.y = table.y - (isOff ? gone * 40 : 0)
      one.skew.x = isOff ? 0 : Math.sin(time / 50) * 0.01
    },
  }
}
