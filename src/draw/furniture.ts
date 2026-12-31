import { Container } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import { roomsAround } from "./glass/castle"
import type { Light } from "./glass/filter"
import { preloadGlass } from "./glass/part"
import { createGlints } from "./furniture/glints"
import { furnitureLooks } from "./furniture/index"
import type { FurnitureFigure } from "./furniture/figure"

type FurnitureView = Readonly<{
  view: Container
  /** Before foes, and still behind the hero. */
  between: Container
  front: Container
  /** Has all painted that stands in the room of a run, and behind its doors. */
  prepare: (run: Run) => void
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
  lights: () => readonly Light[]
}>

/** So far a piece goes to each side for each step that it still trembles. */
const TREMBLES_BY = 0.2

/** All that can be played with in the room, behind the hero and before it. */
export const createFurnitureView = (
  comfort: Pick<Comfort, "flashes">,
): FurnitureView => {
  const glints = createGlints(comfort)
  const pictures = new Container()
  const view = new Container({ children: [pictures, glints.view] })
  const between = new Container()
  const front = new Container()
  let shown: readonly Piece[] | null = null
  let figures = new Map<number, FurnitureFigure>()

  const enter = (run: Run) => {
    for (const figure of figures.values()) {
      figure.view.destroy({ children: true })
      figure.between?.destroy({ children: true })
      figure.front?.destroy({ children: true })
    }
    shown = run.rooms[run.at].pieces
    figures = new Map(
      shown.map((piece) => [
        piece.id,
        furnitureLooks[piece.kind].create(piece, run),
      ]),
    )
    for (const figure of figures.values()) {
      pictures.addChild(figure.view)
      if (figure.between) between.addChild(figure.between)
      if (figure.front) front.addChild(figure.front)
    }
    glints.enter(shown)
    prepare(run)
  }

  const prepare = (run: Run) => {
    // The nearest comes last, and so is painted first.
    for (const room of roomsAround(run, 1).toReversed()) {
      for (const { kind } of run.rooms[room].pieces) {
        preloadGlass(furnitureLooks[kind].glasses, "next")
      }
    }
  }

  return {
    view,
    between,
    front,
    prepare,
    step(run) {
      if (run.rooms[run.at].pieces !== shown) enter(run)
      if (run.freeze === 0) for (const one of figures.values()) one.step?.(run)
      if (run.freeze === 0) glints.step(run)
      for (const event of run.events) {
        if (event.type === "furniture")
          figures.get(event.id)?.told?.(event, run)
      }
    },
    draw(run, alpha) {
      for (const figure of figures.values()) figure.draw(run, alpha)
      for (const { id, trembles } of shown ?? []) {
        const figure = figures.get(id)
        if (!figure) continue
        const aside = Math.sin(trembles * 1.9) * trembles * TREMBLES_BY
        for (const one of figure.trembling ?? [figure.view]) one.pivot.x = aside
      }
      glints.draw(run, alpha)
    },
    lights: () => [...figures.values()].flatMap((one) => one.lights?.() ?? []),
  }
}
