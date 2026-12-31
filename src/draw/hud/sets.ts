import { Container, Graphics } from "pixi.js"
import { SET_COLORS } from "@/src/draw/gear/colors"
import { badgeOf } from "@/src/draw/gear/index"
import { createPart } from "@/src/draw/glass/part"
import { say } from "@/src/draw/pages/text"
import { OWN_SCALE } from "@/src/draw/size"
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

/** Right of the gauge of a knack. */
const PLACE = { x: 410, y: 102 }
/** Scraps fly in here, from the corner of the picture. */
export const POUCH = { x: PLACE.x * OWN_SCALE, y: PLACE.y * OWN_SCALE }

const drawPouch = () =>
  new Graphics()
    .poly([-9, -8, -17, 6, -13, 17, 13, 17, 17, 6, 9, -8])
    .fill("#b0643c")
    .stroke({ color: LEAD, width: 5, join: "round", alignment: 0 })
    .poly([-12, -17, 12, -17, 8, -8, -8, -8])
    .fill("#d98a52")
    .stroke({ color: LEAD, width: 5, join: "round", alignment: 0 })
    .rect(-10, -10, 20, 4)
    .fill("#ffc93c")

/** What foes have left for the workshop: how many bits of it all. */
export const createPouch = () => {
  const count = say("", 28, 0, { size: 28, color: "#ffe9d0" })
  count.anchor.set(0, 0.5)
  const picture = drawPouch()
  const view = new Container({ children: [picture, count] })
  view.position.copyFrom(PLACE)
  const hop = createSpring(0, { stiffness: 0.2, damping: 0.72 })
  return {
    view,
    step(run: Run) {
      const { scraps } = run.gear
      view.visible = scraps > 0
      const text = String(scraps)
      if (count.text !== text) hop.kick(4)
      count.text = text
      hop.step(0)
    },
    draw() {
      picture.scale.set(1 + 0.05 * Math.max(0, hop.now()))
    },
  }
}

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
