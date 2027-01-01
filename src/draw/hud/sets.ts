import { Container, Graphics } from "pixi.js"
import { SET_COLORS } from "@/src/draw/gear/colors"
import { badgeOf } from "@/src/draw/gear/index"
import { createPart } from "@/src/draw/glass/part"
import { createSpring } from "@/src/draw/spring"
import { countOf, type SetName, setNames, WHOLE } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"

type SetsRow = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: () => void
}>

const APART = 60
const SIZE = 0.24
const LEAD = "#120e24"

/** The signs of the sets that are worn, and how much of each: one pane a piece. */
export const createSetsRow = (): SetsRow => {
  const view = new Container()
  let shownFor = ""
  let signs: { set: SetName; sign: Container }[] = []
  const hop = createSpring(0, { stiffness: 0.2, damping: 0.72 })
  /** The set that has just done something. */
  let hopping: SetName | null = null

  const lay = ({ gear }: Run) => {
    for (const child of view.removeChildren()) child.destroy({ children: true })
    signs = setNames
      .map((set) => ({ set, count: countOf(gear.worn, set) }))
      .filter(({ count }) => count > 0)
      .sort((a, b) => b.count - a.count)
      .map(({ set, count }, i) => {
        const [bright] = SET_COLORS[set]
        const badge = createPart(badgeOf(set)).view
        badge.scale.set(SIZE)
        const pips = new Graphics()
        for (let pip = 0; pip < WHOLE; pip += 1) {
          const x = (pip - (WHOLE - 1) / 2) * 10
          pips.poly([x, 19, x + 6, 25, x, 31, x - 6, 25]).fill(LEAD)
          pips.poly([x, 21, x + 4, 25, x, 29, x - 4, 25])
          pips.fill(pip < count ? bright : "#4a4870")
        }
        const sign = new Container({ x: i * APART, children: [badge, pips] })
        // One piece alone does nothing yet.
        sign.alpha = count > 1 ? 1 : 0.6
        return { set, sign }
      })
    for (const { sign } of signs) view.addChild(sign)
  }

  return {
    view,
    step(run) {
      const worn = Object.values(run.gear.worn).map(({ piece }) => piece)
      const key = worn.join()
      if (key !== shownFor) {
        shownFor = key
        lay(run)
      }
      for (const event of run.events) {
        if (event.type !== "power" && event.type !== "setWoke") continue
        hopping = event.set
        hop.set(0)
        hop.kick(event.type === "setWoke" ? 9 : 5)
      }
      hop.step(0)
    },
    draw() {
      for (const { set, sign } of signs) {
        sign.y = set === hopping ? -Math.max(0, hop.now()) : 0
      }
    },
  }
}
