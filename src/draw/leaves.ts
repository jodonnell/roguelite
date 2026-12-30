import { Container, type PointData } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { findLeaves, GONE_STEPS, type Leaf } from "@/src/sim/leaves"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createRibbon, preloadGlass } from "./glass/part"
import { PAGE_MIDDLE, pageGlass } from "./things/page"

type LeavesView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** For this long before it holds again, a leaf is seen to come back. */
const COMING_STEPS = 30
/** How far it hangs down in the middle, just before it tears. */
const SAG = 16
/** A page bends at so many points. */
const POINTS = 12

/** One leaf, as a page of glass that can bend. */
const createPage = ({ column, row, length: cells }: Leaf) => {
  const points: PointData[] = Array.from({ length: POINTS }, () => ({
    x: 0,
    y: 0,
  }))
  const { view, length } = createRibbon(pageGlass(cells), points)
  const middle = (column + cells / 2) * CELL
  const top = row * CELL + PAGE_MIDDLE

  /** `wide` is how much of it is there, from its middle out. */
  const bend = (wide: number, sag: number, tremble: number) => {
    points.forEach((point, i) => {
      const part = i / (POINTS - 1)
      point.x = middle + (part - 0.5) * length * wide + tremble
      point.y = top + sag * 4 * part * (1 - part) + tremble / 2
    })
  }
  return {
    view,
    show({ state }: Leaf, steps: number) {
      const isGiving = state === "giving"
      const coming =
        state === "gone" ? 1 - (GONE_STEPS - steps) / COMING_STEPS : 1
      view.visible = coming > 0
      if (!view.visible) return
      const there = Math.min(1, coming)
      view.alpha = there === 1 ? 1 : there * 0.6
      bend(
        there,
        isGiving ? Math.min(SAG, steps * 0.5) : 0,
        isGiving ? Math.sin(steps * 2.4) * 2.5 : 0,
      )
    },
  }
}

/** The leaves that are there now. The room is drawn once, but these change. */
export const createLeavesView = (): LeavesView => {
  const view = new Container()
  let shown: readonly Leaf[] = []
  let pages: ReturnType<typeof createPage>[] = []
  const lengths = Object.values(rooms).flatMap(({ picture }) =>
    findLeaves(readPicture(picture).grid).map(({ length }) => length),
  )
  preloadGlass([...new Set(lengths)].map(pageGlass))

  return {
    view,
    draw(run, alpha) {
      const { leaves } = run.rooms[run.at]
      if (leaves !== shown) {
        for (const page of pages) page.view.destroy({ children: true })
        shown = leaves
        pages = leaves.map(createPage)
        if (pages.length > 0) view.addChild(...pages.map((page) => page.view))
      }
      leaves.forEach((leaf, i) => {
        pages[i].show(leaf, leaf.steps + (run.freeze > 0 ? 0 : alpha))
      })
    },
  }
}
