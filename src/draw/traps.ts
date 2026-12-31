import { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { trapsOf } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import type { Trap } from "@/src/sim/traps/trap"
import { mix } from "./between"
import type { Light } from "./glass/filter"
import { preloadGlass } from "./glass/part"
import { trapLooks } from "./traps/index"
import type { Ceiling, TrapFigure } from "./traps/figure"

type TrapsView = Readonly<{
  /** Behind the hero, and before it. */
  view: Container
  front: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
  lights: () => readonly Light[]
}>

/** A trap that sleeps is there to be seen, but dark. */
const ASLEEP = 0x8088a8

const add = (to: Container, trap: Trap) => {
  const holder = new Container()
  holder.tint = trap.isAsleep ? ASLEEP : 0xffffff
  return to.addChild(holder)
}

const ceilingOf =
  (run: Run): Ceiling =>
  (x, y) => {
    const { grid } = run.rooms[run.at]
    let row = Math.floor(y / CELL)
    while (row > 0 && grid[row - 1]?.[Math.floor(x / CELL)] !== "solid")
      row -= 1
    return row * CELL
  }

export const createTrapsView = (): TrapsView => {
  const view = new Container()
  const front = new Container()
  let shown: readonly Trap[] | null = null
  let figures: { figure: TrapFigure; holders: Container[] }[] = []

  const enter = (run: Run) => {
    for (const { holders } of figures) {
      for (const holder of holders) holder.destroy({ children: true })
    }
    figures = run.rooms[run.at].traps.map((trap) => {
      const figure = trapLooks[trap.kind].create(trap, ceilingOf(run))
      const behind = add(view, trap)
      behind.addChild(figure.view)
      const before = add(front, trap)
      if (figure.front) before.addChild(figure.front)
      return { figure, holders: [behind, before] }
    })
    // What waits behind the doors is painted before the hero gets there.
    const { exits } = run.castle.rooms[run.at]
    for (const room of [run.at, ...exits.map(({ to }) => to)]) {
      const template = rooms[run.castle.rooms[room].template]
      for (const { kind } of trapsOf(template)) {
        preloadGlass(trapLooks[kind].glasses)
      }
    }
  }

  return {
    view,
    front,
    step(run) {
      const { traps } = run.rooms[run.at]
      if (traps !== shown) enter(run)
      shown = traps
      traps.forEach(({ isAsleep }, i) => {
        for (const holder of figures[i].holders) {
          holder.tint = isAsleep ? ASLEEP : 0xffffff
        }
      })
    },
    draw(run, alpha) {
      run.rooms[run.at].traps.forEach((trap, i) => {
        const at = mix(trap.wasAt, trap.at, alpha)
        figures[i]?.figure.draw(trap, at, run.step + alpha)
      })
    },
    lights: () => figures.flatMap(({ figure }) => figure.lights?.() ?? []),
  }
}
