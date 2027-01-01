import { Container, Graphics } from "pixi.js"
import type { Print } from "@/src/sim/gear/arms"
import type { Run } from "@/src/sim/state"
import { printOf } from "../gear/blueprint"
import { IN_DANGER } from "../gear/carried"
import { BLUES } from "../gear/colors"
import { createPart } from "../glass/part"

/*
 * The blueprints that the hero carries, small beside the gold: they are lost with it,
 * and come home with it. The newest jumps, in a ring of light.
 */

const SIZE = 0.215
const APART = 50
/** From the fourth on they overlap like cards in a hand, with the newest on top. */
const WHOLE = 3
const OVERLAP = 18
/** Where each of them lies, from 0. */
const placeOf = (i: number) =>
  Math.min(i, WHOLE - 1) * APART + Math.max(0, i - WHOLE + 1) * OVERLAP
const POP_SECONDS = 0.7

export const createCarriedPrints = () => {
  const view = new Container()
  const ring = new Graphics()
  let shown: readonly Print[] = []
  let sheets: Container[] = []
  let shownFor: Run["ringer"] | null = null
  let age = POP_SECONDS
  let shaking = 0

  const show = (prints: readonly Print[], isNew: boolean) => {
    for (const child of sheets) child.destroy({ children: true })
    sheets = prints.map((item, i) => {
      const sheet = createPart(printOf(item)).view
      sheet.x = placeOf(i)
      return sheet
    })
    view.addChild(ring, ...sheets)
    shown = prints
    if (isNew) age = 0
  }

  return {
    view,
    /** How much room they take. */
    wide: () => (shown.length > 0 ? placeOf(shown.length - 1) + APART : 0),
    draw(run: Run, seconds: number) {
      const { ringer, hero, stats, ending } = run
      const { prints } = run.gear
      if (shown !== prints) show(prints, shownFor === ringer)
      shownFor = ringer
      age = Math.min(POP_SECONDS, age + seconds)
      const part = age / POP_SECONDS
      // A few more hits, and they are lost.
      const isInDanger = hero.health < stats.health * IN_DANGER
      if (isInDanger) shaking += seconds
      view.tint = ending === "fallen" ? "#6a7092" : "#ffffff"
      sheets.forEach((sheet, i) => {
        const isLast = i === sheets.length - 1
        const jump = isLast ? Math.sin(part * Math.PI) * (1 - part) * 1.6 : 0
        sheet.scale.set(SIZE * (1 + jump))
        sheet.rotation = isInDanger ? Math.sin(shaking * 34 + i) * 0.07 : 0
      })
      ring.clear()
      if (part >= 1 || sheets.length === 0) return
      ring
        .circle(placeOf(sheets.length - 1), 0, 20 + 60 * part)
        .stroke({ color: BLUES[1], width: 9 * (1 - part), alpha: 1 - part })
    },
  }
}
