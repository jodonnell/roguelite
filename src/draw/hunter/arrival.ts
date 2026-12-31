import { Container } from "pixi.js"
import type { Legacy } from "@/src/sim/legacy"
import { foes } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { smooth } from "../between"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { words } from "../words"

const Y = 208
const COMES = 14
const GOES = 20
/** Its name is said once in a run, and the family is told once what to do. */
const STAYS = { name: 70, line: 150 }
const LINE = "It smells gold. Run."

/** Says who it is as it comes in for the first time, over all that goes on. */
export const createArrival = () => {
  const name = words(foes.vespergilt.name, 0, 0, {
    size: 92,
    color: "#ffd98a",
    hasEdge: true,
  })
  const line = words(LINE, 0, 84, { size: 46, color: "#ffffff", hasEdge: true })
  const view = new Container({
    children: [name, line],
    x: STAGE_WIDTH / 2,
    y: Y,
    visible: false,
  })
  let steps = Infinity
  let shown: Run | null = null
  let hasSaid = false
  return {
    view,
    step(run: Run) {
      if (shown !== run) {
        // The parts of a castle are runs of their own.
        if ((run.hunter?.hunts ?? 0) === 0) hasSaid = false
        steps = Infinity
      }
      shown = run
      steps += 1
      const comes = run.events.some(
        (event) => event.type === "hunter" && event.what === "comes",
      )
      if (comes && !hasSaid && run.hunter?.mood === "hunts") {
        hasSaid = true
        steps = 0
      }
    },
    draw(run: Run, { hasMetHunter }: Legacy) {
      line.visible = !hasMetHunter
      const all = COMES + STAYS[line.visible ? "line" : "name"] + GOES
      const says = line.visible ? `${name.text}. ${LINE}` : name.text
      view.visible =
        steps < all && !run.ending && turns.ask("hunter", "danger", says)
      if (!view.visible) return
      const come = smooth(Math.min(1, steps / COMES))
      view.alpha = Math.min(1, (all - steps) / GOES) * come
      name.scale.x = 1 + 0.2 * (1 - come)
    },
  }
}
