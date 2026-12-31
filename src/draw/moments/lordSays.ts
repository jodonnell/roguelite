import { Container, Graphics } from "pixi.js"
import { ideas } from "@/src/sim/foes/hundredwightAgain"
import { heftOf, himIn } from "@/src/sim/foes/hundredwightHeft"
import type { Foe } from "@/src/sim/foes/foe"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { INK } from "../look"
import { words } from "../words"

/*
 * The one line with which a lord tells that this time will be another. It is said over
 * its head while it isn't up yet, and is gone before its first blow.
 */

const COMES_AFTER = 8
const COMES = 8
const STAYS = 150
const GOES = 14
const OVER = 128
const TAIL = 24
const PAD = { x: 30, y: 18 }
/** What stands in the middle of a hall stays free. */
const MIDDLE = 70

/** Who has something to say here, and what. Other lords can be added. */
const lineIn = (run: Run): { foe: Foe; says: string } | null => {
  const foe = himIn(run)
  const idea = foe && heftOf(foe).idea
  return idea ? { foe, says: ideas[idea].says } : null
}

const createPlate = (says: string, from: number) => {
  const text = words(says, 0, 0, { size: 46, color: "#fff2d0" })
  const [half, high] = [text.width / 2 + PAD.x, text.height + 2 * PAD.y]
  text.y = -high / 2
  // It gives way to the side, and its tail still points at who speaks.
  const off = from - SCREEN_WIDTH / 2
  const aside = Math.max(0, Math.min(half - 40, half + MIDDLE - Math.abs(off)))
  const at = Math.sign(off) * aside
  const pane = new Graphics()
    .poly([
      -half,
      -high + 8,
      -half + 12,
      -high,
      half - 8,
      -high + 3,
      half,
      -10,
      half - 14,
      0,
      18 - at,
      -2,
      -at,
      TAIL,
      -14 - at,
      -2,
      -half + 8,
      0,
    ]) // prettier-ignore
    .fill({ color: "#2a1650", alpha: 0.95 })
    .stroke({ color: INK, width: 11, join: "round" })
    .stroke({ color: "#e8a02e", width: 4, join: "round" })
  const plate = new Container({ children: [pane, text] })
  pane.x = at
  text.x += at
  return plate
}

export const createLordSays = () => {
  const view = new Container()
  let plate: Container | null = null
  let foe: Foe | null = null
  let age = 0
  return {
    view,
    step(run: Run) {
      const line = lineIn(run)
      if (line?.foe !== foe) {
        plate?.destroy({ children: true })
        plate = null
        foe = line?.foe ?? null
        age = 0
      }
      if (!line || !foe || run.freeze > 0) return
      age += 1
      if (!plate && age === COMES_AFTER) {
        plate = createPlate(line.says, foe.x)
        view.addChild(plate)
      }
      if (!plate) return
      // Nothing is said over a wind-up.
      if (foe.mood === "windup") age = Math.max(age, STAYS)
      const come = Math.min(1, (age - COMES_AFTER) / COMES)
      const go = Math.max(0, Math.min(1, (STAYS + GOES - age) / GOES))
      plate.visible = go > 0
      plate.alpha = go
      plate.scale.set(1 + 0.5 * (1 - come) * come, come)
      plate.position.set(foe.x, foe.y - foe.height - OVER)
    },
  }
}
