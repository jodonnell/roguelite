import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT } from "@/src/draw/size"
import { GOLD, say } from "@/src/draw/pages/text"
import { pictureOfVow } from "./picture"
import { keptOf, signOf } from "./words"

/* What was promised, small in the corner, for as long as the run goes on. */

const HIGH = 66
const LEFT = 24
const TOP = STAGE_HEIGHT - 24 - HIGH
const PICTURE = { size: 50, x: 42 }
const TEXT_X = 80
const GROUND = "#120e24"
const SWELLS = 0.7

export const createVowSign = () => {
  const ground = new Graphics()
  const picture = new Container({ x: PICTURE.x, y: HIGH / 2 })
  const text = say("", TEXT_X, HIGH / 2, { size: 27 })
  text.anchor.set(0, 0.5)
  const view = new Container({
    x: LEFT,
    y: TOP,
    children: [ground, picture, text],
  })
  let shownOf: unknown = null
  let isKept = false
  let swell = 0
  let wide = 0
  return {
    view,
    box: () => ({
      left: LEFT,
      top: TOP,
      right: LEFT + wide,
      bottom: TOP + HIGH,
    }),
    draw({ vow, gold }: Run, seconds: number) {
      view.visible = !!vow
      if (!vow) return
      if (shownOf !== vow.vow) {
        shownOf = vow.vow
        isKept = vow.isKept
        for (const old of picture.removeChildren())
          old.destroy({ children: true })
        picture.addChild(pictureOfVow(vow.vow, PICTURE.size))
      }
      if (vow.isKept && !isKept) swell = 1
      isKept = vow.isKept
      swell = Math.max(0, swell - seconds / SWELLS)
      const says = isKept ? keptOf(vow.vow) : signOf(vow, gold)
      const color = isKept || vow.hasEnough ? GOLD : "#fff4d6"
      if (text.text !== says || text.style.fill !== color) {
        text.text = says
        text.style.fill = color
      }
      const now = TEXT_X + text.width + 24
      if (Math.abs(now - wide) > 1) {
        wide = now
        ground
          .clear()
          .roundRect(0, 0, wide, HIGH, 14)
          .fill({ color: GROUND, alpha: 0.66 })
          .stroke({ color: "#6a5a9c", width: 3, alpha: 0.7 })
      }
      view.scale.set(1 + 0.12 * Math.sin(swell * Math.PI))
    },
  }
}
