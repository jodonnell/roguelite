import { Container } from "pixi.js"
import { ceilingAbove, isStoneAt } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { trapsOf } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import type { Trap } from "@/src/sim/traps/trap"
import { mix } from "./between"
import { roomsAround } from "./glass/castle"
import type { Light } from "./glass/filter"
import { preloadGlass } from "./glass/part"
import { trapLooks } from "./traps/index"
import type { TrapFigure } from "./traps/figure"

type TrapsView = Readonly<{
  /** Has the traps painted that may be met next. */
  prepare: (run: Run) => void
  /** Behind the hero, and before it. */
  view: Container
  front: Container
  /** What hangs where the name of the room is written waits until that is gone. */
  step: (run: Run, isNamed: boolean) => void
  draw: (run: Run, alpha: number) => void
  lights: () => readonly Light[]
}>

/** How bright a trap is that sleeps: it is there to be seen, but dark. */
const ASLEEP = 0.5
/** And one that does nothing, while there are foes: they are the brightest. */
const CALM = 0.66
/** So much of the way to how bright it is to be goes in a step. */
const DIMMING = 0.12
const SIGN_COMES = 0.05
/** What is left of the near side of a trap that does nothing, before a foe in it. */
const THIN = 0.3

/** Whether a foe is where the near side of a trap would hide it. */
const hidesFoe = ({ box }: Trap, { foes }: Room) =>
  foes.some(
    ({ x, y, width, height }) =>
      x + width / 2 > box.left &&
      x - width / 2 < box.right &&
      y > box.top &&
      y - height < box.bottom,
  )

const brightnessOf = ({ isAsleep, mood }: Trap, { foes }: Room) => {
  if (isAsleep) return ASLEEP
  const isCalm = mood === "idle" || mood === "rest"
  return isCalm && foes.length > 0 ? CALM : 1
}
/** What is dark is bluish too. */
const tintOf = (bright: number) => {
  const red = Math.round(255 * bright)
  const blue = Math.round(255 * (bright + (1 - bright) * 0.3))
  return (red << 16) | (Math.round(255 * (bright * 0.95 + 0.05)) << 8) | blue
}

type Shown = { figure: TrapFigure; holders: Container[]; bright: number }

export const createTrapsView = (): TrapsView => {
  const view = new Container()
  const front = new Container()
  let shown: readonly Trap[] | null = null
  let figures: Shown[] = []

  const enter = (run: Run) => {
    for (const { holders } of figures) {
      for (const holder of holders) holder.destroy({ children: true })
    }
    const { grid } = run.rooms[run.at]
    const ceiling = (x: number, y: number) => ceilingAbove(grid, x, y)
    const isStone = (x: number, y: number) => isStoneAt(grid, x, y)
    figures = run.rooms[run.at].traps.map((trap) => {
      const figure = trapLooks[trap.kind].create(trap, ceiling, isStone)
      const behind = view.addChild(new Container())
      behind.addChild(figure.view)
      const before = front.addChild(new Container())
      if (figure.front) before.addChild(figure.front)
      if (figure.sign) figure.sign.alpha = 0
      const bright = brightnessOf(trap, run.rooms[run.at])
      return { figure, holders: [behind, before], bright }
    })
    prepare(run)
  }

  const prepare = (run: Run) => {
    // The nearest comes last, and so is painted first.
    for (const room of roomsAround(run, 1).toReversed()) {
      const template = rooms[run.castle.rooms[room].template]
      for (const { kind } of trapsOf(template)) {
        preloadGlass(trapLooks[kind].glasses, "next")
      }
    }
  }

  return {
    prepare,
    view,
    front,
    step(run, isNamed) {
      const { traps } = run.rooms[run.at]
      if (traps !== shown) enter(run)
      shown = traps
      traps.forEach((trap, i) => {
        const shownAs = figures[i]
        const { sign } = shownAs.figure
        if (sign) {
          sign.alpha = isNamed ? 0 : sign.alpha + (1 - sign.alpha) * SIGN_COMES
        }
        const goal = brightnessOf(trap, run.rooms[run.at])
        // It is bright at once when it warns.
        const part = goal === 1 ? 0.5 : DIMMING
        shownAs.bright += (goal - shownAs.bright) * part
        for (const holder of shownAs.holders) {
          holder.tint = tintOf(shownAs.bright)
        }
        const [, near] = shownAs.holders
        const isThin = goal < 1 && hidesFoe(trap, run.rooms[run.at])
        near.alpha += ((isThin ? THIN : 1) - near.alpha) * DIMMING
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
