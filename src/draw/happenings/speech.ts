import { Container, Graphics } from "pixi.js"
import type { Scene } from "@/src/sim/happenings/happening"
import { isRead } from "@/src/sim/happenings/scene"
import { CREAM, say } from "../pages/text"
import { createSpring } from "../spring"

const LEAD = "#120e24"
const PLATE = "#2a2150"
const RIM = "#b79aff"
const PAD = 24
/** It stays so far inside of what is seen, and off the bars in the corner. */
const MARGIN = 26
const HIGHEST = 130
/** So many letters come with each step. */
const LETTERS = 2

type Corner = Readonly<{ x: number; y: number; scale: number }>

/** What somebody says while all goes on: small, and gone by itself. */
export const createSpeech = () => {
  const plate = new Graphics()
  const said = say("", 0, 0, {
    size: 30,
    color: CREAM,
    wrap: 560,
    isBare: true,
  })
  const view = new Container({ children: [plate, said], visible: false })
  const pop = createSpring(0, { stiffness: 0.26, damping: 0.68 })
  let shown: Scene["says"] = null
  let half = [0, 0]
  let steps = 0

  const isOn = (scene: Scene | null) =>
    !!scene?.says && scene.says === shown && !isRead(scene)

  const lay = (tail: number) => {
    const [a, b] = half
    const end = Math.max(-a + 34, Math.min(a - 34, tail))
    const outline = [
      -a + 12, -b + 2, a - 15, -b - 2, a, -b + 14, a + 2, b - 13, a - 14, b,
      end + 16, b, end + 2, b + 22, end - 9, b, -a + 14, b + 2, -a, b - 14,
      -a - 2, -b + 16,
    ] // prettier-ignore
    plate
      .clear()
      .poly(outline)
      .fill(PLATE)
      .stroke({ color: LEAD, width: 11, join: "round" })
      .poly(outline)
      .stroke({ color: RIM, width: 3, join: "round" })
  }

  return {
    view,
    /** How far the mouth of whoever talks is open now. */
    mouth: () => {
      const isTalking = shown && steps * LETTERS < shown.text.length
      return isTalking ? 0.25 + 0.75 * Math.abs(Math.sin(steps * 0.36)) : 0
    },
    step(scene: Scene | null) {
      const says = scene?.says ?? null
      if (says && says !== shown) {
        shown = says
        steps = 0
        said.text = says.text
        said.style.wordWrapWidth = 560
        half = [said.width / 2 + PAD, said.height / 2 + 15]
        pop.set(0.5)
      }
      steps += 1
      pop.step(isOn(scene) ? 1 : 0)
      view.visible = pop.now() > 0.06 && !!shown
    },
    /** Puts its tail over this head, within what is seen. */
    draw(x: number, y: number, seen: Corner, wide: number) {
      if (!view.visible) return
      const open = Math.max(0, pop.now())
      const [a, b] = half
      const left = seen.x + a + MARGIN
      const at = Math.max(
        left,
        Math.min(seen.x + wide / seen.scale - a - MARGIN, x),
      )
      const top = seen.y + b + HIGHEST / seen.scale
      lay(x - at)
      view.position.set(at, Math.max(top, y - b - 26))
      view.scale.set(0.8 + 0.2 * open)
      view.alpha = Math.min(1, open * 1.3)
    },
  }
}
