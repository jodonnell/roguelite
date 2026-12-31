import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { hookOf } from "@/src/sim/foes/lonesole"
import type { Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type RopesView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

type Place = Readonly<{ x: number; y: number }>

const LACE = ["#fff0c4", "#e8c878"]
const BRASS = "#e39a35"
/** Its bow is so far under the top of the boot. */
const BOW = 4
/** This much of a lace that isn't pulled tight lies in loops. */
const LOOSE = 46

/** What hangs from a hook in the ceiling, a little aside if it is loose. */
const drawLace = (g: Graphics, from: Place, to: Place, loose: number) => {
  const along = (part: number): Place => {
    const bow = Math.sin(part * Math.PI)
    return {
      x: from.x + (to.x - from.x) * part + Math.sin(part * 9) * bow * loose,
      y: from.y + (to.y - from.y) * part,
    }
  }
  const long = Math.max(1, to.y - from.y)
  const count = Math.max(2, Math.round(long / 22))
  const places = Array.from({ length: count + 1 }, (_, i) => along(i / count))
  const line = (first: number, last: number) => {
    g.moveTo(places[first].x, places[first].y)
    for (let i = first + 1; i <= last; i += 1)
      g.lineTo(places[i].x, places[i].y)
  }
  line(0, count)
  g.stroke({ color: INK, width: 11, join: "round", cap: "round" })
  for (let i = 0; i < count; i += 1) {
    line(i, i + 1)
    g.stroke({ color: LACE[i % 2], width: 5 })
  }
  g.circle(from.x, from.y + 4, 13)
    .fill(BRASS)
    .stroke({ color: INK, width: 5 })
}

const drawLonesole = (g: Graphics, foe: Foe, grid: Grid, alpha: number) => {
  const { x, y } = placeOf(foe, alpha)
  const hook = hookOf(foe, grid)
  const isLoose = foe.mood === "rest" || foe.attack === "dropped"
  drawLace(
    g,
    { x, y: hook.y },
    { x, y: y - foe.height + BOW },
    isLoose ? LOOSE : 0,
  )
}

/** What some foes hang by, behind all of them. */
export const createRopesView = (): RopesView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      view.clear()
      const { foes, grid } = run.rooms[run.at]
      for (const foe of foes) {
        if (foe.kind === "lonesole") drawLonesole(view, foe, grid, alpha)
      }
    },
  }
}
