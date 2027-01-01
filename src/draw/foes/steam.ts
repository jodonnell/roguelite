import { Container, Graphics } from "pixi.js"
import { clamp01 } from "../between"
import { say } from "../pages/text"

/*
 * A foe that no blow stops any more blows off steam, to both sides of its head, for as long
 * as that lasts. Nothing else does, so whoever has seen it once knows it again.
 */

/** Each puff takes so many steps, and there are so many on each side at once. */
const LASTS = 22
const PUFFS = 3
/** How far they go out, and how much they rise by that. */
const OUT = 96
const UP = 58
const [SMALL, LARGE] = [12, 32]
const STEAM = "#f2f7ff"
const LEAD = "#1a1030"
const THICK = 5
/** Long enough to be read in a fight. */
const SAID_STEPS = 80
const SAID_FADES = 12

/** Where a puff is, from 0 as it comes out to 1, and how large. */
export const puffAt = (time: number, which: number) => {
  const part = (time / LASTS + which / PUFFS) % 1
  const out = 1 - (1 - part) ** 2
  return {
    x: OUT * out,
    y: -UP * part,
    size: SMALL + (LARGE - SMALL) * out,
    /** It is thick until shortly before its end. */
    thick: clamp01((1 - part) / 0.35),
  }
}

export const createSteam = () => {
  const puffs = new Graphics()
  const word = say("Hits won't stop it now!", 0, 0, {
    size: 40,
    color: "#f2f7ff",
  })
  const view = new Container({ children: [puffs, word], visible: false })
  /** For so many steps more the word is to be read. */
  let said = 0
  return {
    view,
    /** A blow didn't stop it, or is the last that did. */
    tell(words: Readonly<{ ask: () => boolean }>) {
      if (said === 0 && words.ask()) said = SAID_STEPS
    },
    step() {
      said = Math.max(0, said - 1)
    },
    hide() {
      view.visible = false
    },
    /**
     * `since` is for how many steps it has done so, and the word stands at `top`: so
     * high over its head.
     */
    draw(
      since: number,
      head: Readonly<{ x: number; y: number }>,
      half: number,
      top: number,
    ) {
      view.visible = true
      word.visible = said > 0
      word.alpha = Math.min(1, said / SAID_FADES)
      word.position.set(0, top - head.y)
      puffs.clear()
      view.position.set(head.x, head.y)
      for (const side of [-1, 1])
        for (let i = 0; i < PUFFS; i += 1) {
          // At first they come out one after the other.
          if (since < (LASTS * (PUFFS - i - 1)) / PUFFS / 2) continue
          const { x, y, size, thick } = puffAt(since, i)
          puffs
            .circle(side * (half + x), y, size)
            .fill({ color: STEAM, alpha: thick })
            .stroke({ color: LEAD, width: THICK, alpha: thick })
        }
    },
  }
}
