import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { pivotOf, rodOf, SWING } from "@/src/sim/foes/moonbob"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type PendulumsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** The rod's angles are from straight down. Pixi's are from the right. */
const DOWN = Math.PI / 2
const DANGER = "#ff3a1e"
/** The way it takes is cut into this many panes, and its rod into these. */
const PANES = 15
const ROD_PANE = 44
const COMING_STEPS = 24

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

/** All of the way that the bob is going to take, as red glass. */
const drawWay = (rod: number, wide: number) => {
  const g = new Graphics()
  const at = (part: number, reach: number) => {
    const angle = DOWN - SWING + part * SWING * 2
    return [Math.cos(angle) * reach, Math.sin(angle) * reach]
  }
  const [inner, outer] = [rod - wide / 2, rod + wide / 2]
  for (let i = 0; i < PANES; i += 1) {
    const parts = [0, 0.25, 0.5, 0.75, 1].map((part) => (i + part) / PANES)
    const pane = [
      ...parts.flatMap((part) => at(part, outer)),
      ...parts.toReversed().flatMap((part) => at(part, inner)),
    ]
    g.poly(pane).fill({ color: DANGER, alpha: i % 2 ? 0.2 : 0.3 })
    g.poly(pane).stroke({ color: INK, width: 5, alpha: 0.7, join: "round" })
  }
  for (const reach of [inner, outer]) {
    const edge = Array.from({ length: 41 }, (_, i) => at(i / 40, reach)).flat()
    g.poly(edge, false).stroke({ color: DANGER, width: 6 })
    g.poly(edge, false).stroke({ color: "#ffd0a0", width: 1.8 })
  }
  return g
}

/** The rods that moonbobs hang on, and the way they will take, behind all foes. */
export const createPendulumsView = (): PendulumsView => {
  const view = new Container()
  type Pendulum = Readonly<{ way: Graphics; rod: Graphics; whole: Container }>
  const pendulums = new Map<Foe, Pendulum>()

  return {
    view,
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      for (const [foe, { whole }] of pendulums) {
        if (foes.includes(foe)) continue
        whole.destroy({ children: true })
        pendulums.delete(foe)
      }
      for (const foe of foes) {
        if (foe.kind !== "moonbob") continue
        const pivot = pivotOf(foe, grid)
        let known = pendulums.get(foe)
        if (!known) {
          const length = rodOf(foe, pivot)
          const way = drawWay(length, foe.width)
          const rod = drawRod(length)
          known = { way, rod, whole: new Container({ children: [way, rod] }) }
          known.whole.position.copyFrom(pivot)
          view.addChild(known.whole)
          pendulums.set(foe, known)
        }
        const { way, rod } = known
        const bob = placeOf(foe, alpha)
        rod.rotation =
          Math.atan2(bob.y - foe.height / 2 - pivot.y, bob.x - pivot.x) - DOWN
        const { mood, moodSteps } = foe
        way.visible = mood === "windup" || mood === "strike"
        way.alpha =
          mood === "windup" ? Math.min(1, moodSteps / COMING_STEPS) : 0.55
      }
    },
  }
}
