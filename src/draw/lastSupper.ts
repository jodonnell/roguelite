import { createElsewhere } from "./elsewhere"
import { Container, type Text } from "pixi.js"
import { trayOf } from "@/src/sim/foes/butlerflyTray"
import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { butlerfly } from "./foes/butlerfly"
import { createFoeFigure, type FoeFigure } from "./foes/figure"
import { createDish } from "./shots/dishes"
import { words } from "./words"

/*
 * The end of the Butlerfly. Dinner is over, and he has sat down for the first time in a
 * hundred years. There is one plate left, and it is his. It is cold, and he likes it.
 */

const SAYS = [
  { text: "Oh. I am sitting.", from: 10, until: 74 },
  { text: "It is cold. And delicious!", from: 90, until: 230 },
] as const
/** So far his words stay away from the sides of the hall. */
const MARGIN = 7 * CELL
/** His plate comes down to him so late, and then he eats. */
const SERVED = 50
const EATS = 84

type Scene = Readonly<{
  foe: Foe
  wide: number
  him: FoeFigure
  supper: Container
  says: readonly Text[]
}>

export const createLastSupperView = () => {
  const view = new Container()
  let scene: Scene | null = null
  let age = 0

  const isElsewhere = createElsewhere()

  const clear = () => {
    scene?.him.destroy()
    for (const child of view.removeChildren()) child.destroy({ children: true })
    scene = null
  }

  const begin = (x: number, y: number, wide: number) => {
    clear()
    age = 0
    const foe = createFoe("butlerfly", 0, x, y)
    Object.assign(foe, { attack: "down", mood: "rest", tray: trayOf(foe) })
    const him = createFoeFigure(butlerfly, 1)
    const supper = createDish("plate").view
    const says = SAYS.map(({ text }) =>
      words(text, 0, 0, { size: 42, color: "#fff2d0", hasEdge: true }),
    )
    view.addChild(him.view, supper, ...says)
    scene = { foe, wide, him, supper, says }
  }

  return {
    view,
    step(run: Run) {
      if (isElsewhere(run)) clear()
      for (const event of run.events) {
        if (event.type === "foeFell" && event.kind === "butlerfly") {
          const { grid } = run.rooms[run.at]
          // Under the table, and not on it.
          begin(event.x, (grid.length - 2) * CELL, grid[0].length * CELL)
        }
      }
      if (!scene || run.freeze > 0) return
      age += 1
      const { foe, him } = scene
      foe.moodSteps += 1
      foe.attack = age > EATS ? "supper" : "down"
      him.step(foe, false)
    },
    draw(_: Run, alpha: number) {
      if (!scene) return
      const { foe, wide, him, supper, says } = scene
      him.draw(foe, alpha)
      const now = age + alpha
      const comes = Math.min(1, Math.max(0, (now - SERVED) / 26))
      supper.visible = comes > 0
      supper.alpha = comes
      supper.position.set(
        foe.x + foe.facing * 104,
        foe.y - 4 - (1 - comes) ** 2 * 70,
      )
      says.forEach((text, i) => {
        const { from, until } = SAYS[i]
        const seen = Math.min(1, (now - from) / 8, (until - now) / 12)
        text.alpha = Math.max(0, seen)
        // All of it is to be read, also beside a wall.
        const x = Math.min(Math.max(foe.x, MARGIN), wide - MARGIN)
        text.position.set(x, foe.y - 276)
      })
    },
  }
}
