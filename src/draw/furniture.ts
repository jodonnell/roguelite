import { Container } from "pixi.js"
import { rooms } from "@/src/sim/rooms"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import { piecesAround } from "./glass/castle"
import type { Light } from "./glass/filter"
import { arePainted, preloadGlass } from "./glass/part"
import { furnitureLooks } from "./furniture/index"
import type { FurnitureFigure } from "./furniture/figure"

type FurnitureView = Readonly<{
  view: Container
  front: Container
  /** Has painted what is near, also before the run begins. */
  prepare: (run: Run) => void
  /** Whether all that stands in the room is painted. */
  isReady: (run: Run) => boolean
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
  lights: () => readonly Light[]
}>

/** All that can be played with in the room, behind the hero and before it. */
export const createFurnitureView = (): FurnitureView => {
  const view = new Container()
  const front = new Container()
  let shown: readonly Piece[] | null = null
  let figures = new Map<number, FurnitureFigure>()

  const enter = (run: Run) => {
    for (const figure of figures.values()) {
      figure.view.destroy({ children: true })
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
      view.addChild(figure.view)
      if (figure.front) front.addChild(figure.front)
    }
    prepare(run)
  }
  /** All that can be seen of what stands in a room. */
  const glassesIn = (run: Run, room: number) => {
    const { furniture = {} } = rooms[run.castle.rooms[room].template] as {
      furniture?: Record<number, keyof typeof furnitureLooks>
    }
    return Object.values(furniture).flatMap(
      (kind) => furnitureLooks[kind].glasses,
    )
  }
  /** What stands here and behind the doors is painted before the hero gets there. */
  const prepare = (run: Run) => {
    preloadGlass(glassesIn(run, run.at), "first")
    for (const { room } of piecesAround(run, 1)) {
      preloadGlass(glassesIn(run, room), "soon")
    }
  }

  return {
    view,
    front,
    prepare,
    isReady: (run) => arePainted(glassesIn(run, run.at)),
    step(run) {
      if (run.rooms[run.at].pieces !== shown) enter(run)
      if (run.freeze === 0) for (const one of figures.values()) one.step?.(run)
      for (const event of run.events) {
        if (event.type === "furniture")
          figures.get(event.id)?.told?.(event, run)
      }
    },
    draw(run, alpha) {
      for (const figure of figures.values()) figure.draw(run, alpha)
    },
    lights: () => [...figures.values()].flatMap((one) => one.lights?.() ?? []),
  }
}
