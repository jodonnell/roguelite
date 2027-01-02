import { Container } from "pixi.js"
import { placeOf } from "@/src/draw/between"
import { pane } from "@/src/draw/finds/look"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import type { Run } from "@/src/sim/state"

/* The small fires on whom somebody with the Burnt Mitten has hit. Golden, not red. */

/** One flame. Its foot is at 0, 0. */
const flame: Glass = [
  pane(
    [0, 3, -15, -6, -18, -24, -9, -40, -3, -62, 9, -44, 18, -24, 14, -6],
    ["#ffb43a", "#ffd45a", "#ff9a2e"],
    { light: 1.5, outer: 4, cut: (x, y) => (x < -5 ? 0 : y < -28 ? 1 : 2) },
  ),
  pane([0, -1, -7, -9, -3, -27, 5, -19, 7, -8], "#fff6c8", {
    light: 1.5,
    outer: 2.5,
  }),
]
export const fireGlass = [flame]

/** Three on each: one in the middle, and a smaller one on either side. */
const PLACES = [-0.3, 0.02, 0.32]
/** They go down in so many steps before they are out. */
const DIES = 30

export const createFiresView = () => {
  const view = new Container()
  const flames: Container[] = []
  return {
    view,
    draw(run: Run, alpha: number) {
      const now = run.step + alpha
      const { foes } = run.rooms[run.at]
      let used = 0
      for (const { foe: id, steps } of run.gear.powers.burning) {
        const foe = foes.find((one) => one.id === id)
        if (!foe) continue
        const { x, y } = placeOf(foe, alpha)
        for (const [i, place] of PLACES.entries()) {
          const one = flames[used] ?? createPart(flame).view
          if (!flames[used]) {
            flames.push(one)
            view.addChild(one)
          }
          used += 1
          const beat = Math.sin(now * 0.33 + i * 2.1 + id)
          const size = Math.min(1, steps / DIES) * (i === 1 ? 1.35 : 1)
          one.visible = true
          one.position.set(
            x + place * foe.width,
            y - foe.height * (i === 1 ? 0.8 : 0.62),
          )
          one.scale.set(size * (1 - 0.08 * beat), size * (1 + 0.16 * beat))
          one.rotation = 0.09 * beat
        }
      }
      for (const rest of flames.slice(used)) rest.visible = false
    },
  }
}
