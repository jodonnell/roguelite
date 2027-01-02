import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { pivotOf, rodOf } from "@/src/sim/foes/moonbob"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type PendulumsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** The rod's angles are from straight down. Pixi's are from the right. */
const DOWN = Math.PI / 2
/** Its panes are so long. */
const ROD_PANE = 44

/** A rod of brass and gold glass that hangs down from 0, 0. */
const drawRod = (rod: number) => {
  const g = new Graphics().rect(-9, 0, 18, rod).fill(INK)
  for (let y = 0; y < rod; y += ROD_PANE) {
    const length = Math.min(ROD_PANE - 4, rod - y)
    g.rect(-5, y + 2, 10, length).fill(
      (y / ROD_PANE) % 2 ? "#ffcf4a" : "#e39a35",
    )
    g.rect(-3, y + 4, 2.5, Math.max(0, length - 5)).fill("#fff3c0")
  }
  g.circle(0, 4, 21).fill("#e39a35").stroke({ color: INK, width: 6 })
  return g.circle(0, 4, 8).fill("#ffcf4a").stroke({ color: INK, width: 5 })
}

/** The rods that moonbobs hang on, behind all foes. */
export const createPendulumsView = (): PendulumsView => {
  const view = new Container()
  const pendulums = new Map<Foe, Graphics>()

  return {
    view,
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      for (const [foe, rod] of pendulums) {
        if (foes.includes(foe)) continue
        rod.destroy()
        pendulums.delete(foe)
      }
      for (const foe of foes) {
        if (foe.kind !== "moonbob") continue
        const pivot = pivotOf(foe, grid)
        let rod = pendulums.get(foe)
        if (!rod) {
          rod = drawRod(rodOf(foe, pivot))
          rod.position.copyFrom(pivot)
          view.addChild(rod)
          pendulums.set(foe, rod)
        }
        const bob = placeOf(foe, alpha)
        rod.rotation =
          Math.atan2(bob.y - foe.height / 2 - pivot.y, bob.x - pivot.x) - DOWN
      }
    },
  }
}
