import { Container, Graphics, type PointData } from "pixi.js"
import type { Corner } from "../hud/clear"
import { INK } from "../look"
import { downFromSigns } from "../signs"
import { amongFew } from "../sparks/few"
import { STAGE_WIDTH } from "../stage"
import { turns } from "../turns"
import { words } from "../words"

type Word = Readonly<{ size?: number; color?: string; rises?: number }>

export type Sayings = Readonly<{
  /** A word that rises and fades. */
  shout: (text: string, at: PointData, how?: Word) => void
  /**
   * A bubble with a line in it, that follows whoever says it. Tells whether it is said:
   * not if there is a fight, or somebody else has the turn.
   */
  speak: (text: string, at: () => PointData) => boolean
}>

type Shout = { view: Container; vy: number; age: number }

const SHOUT_LIFE = 56
const WIDEST = 380
const PADDING = 20
const PAPER = "#fff4dc"
/** Long enough to be read, whoever fights meanwhile. */
const LEAST_STEPS = 110
const STEPS_PER_LETTER = 2.2
const EDGE = 14
const MAKES_WAY_BY = 0.15
/** Health, gold and the gauge of the knack are in one upper corner, and the map in the other. */
const CORNER = { width: 340, height: 132 }

const createBubble = (text: string) => {
  const line = words(text, 0, 0, { size: 26, wrap: WIDEST })
  const wide = line.width / 2 + PADDING
  const high = line.height + PADDING
  line.y = -high / 2 - 20
  const pane = new Graphics()
    .roundRect(-wide, -high - 20, wide * 2, high, 14)
    .fill(PAPER)
    .stroke({ color: INK, width: 5 })
    .poly([-12, -21, 12, -21, 2, 0])
    .fill(PAPER)
  pane.moveTo(-12, -20).lineTo(2, 0).lineTo(12, -20)
  pane.stroke({ color: INK, width: 5, join: "round" })
  return {
    view: new Container({ children: [pane, line] }),
    wide,
    high: high + 20,
    steps: LEAST_STEPS + text.length * STEPS_PER_LETTER,
  }
}

/** Words that quirks have somebody say, in the room itself. */
export const createSayings = () => {
  const view = new Container()
  let shouts: Shout[] = []
  let bubble:
    | (ReturnType<typeof createBubble> & {
        text: string
        at: () => PointData
        age: number
        /** How far it has gone down to make way for what is over the room. */
        down: number
      })
    | null = null

  const hush = () => {
    bubble?.view.destroy({ children: true })
    bubble = null
  }
  const sayings: Sayings = {
    shout(text, { x, y }, { size = 34, color = "#fff8e4", rises = 4 } = {}) {
      if (!turns.shout(text)) return
      const word = words(text, x, y, { size, color, hasEdge: true })
      view.addChild(word)
      const one: Shout = { view: word, vy: -rises, age: 0 }
      shouts.push(one)
      amongFew({
        isOver: () => one.age >= SHOUT_LIFE,
        end() {
          if (one.age >= SHOUT_LIFE) return
          one.age = SHOUT_LIFE
          word.visible = false
        },
      })
    },
    speak(text, at) {
      if (bubble || !turns.ask("saying", "joke", text)) return false
      bubble = { ...createBubble(text), text, at, age: 0, down: 0 }
      view.addChild(bubble.view)
      return true
    },
  }
  return {
    ...sayings,
    view,
    step() {
      for (const one of shouts) {
        one.age += 1
        one.vy *= 0.92
        one.view.y += one.vy
        one.view.alpha = Math.min(1, (SHOUT_LIFE - one.age) / 16)
        if (one.age >= SHOUT_LIFE) one.view.destroy()
      }
      shouts = shouts.filter(({ age }) => age < SHOUT_LIFE)
      if (!bubble) return
      bubble.age += 1
      const isOver = bubble.age > bubble.steps
      if (isOver || !turns.ask("saying", "joke", bubble.text)) hush()
    },
    draw(seen: Corner) {
      if (!bubble) return
      const { view: shown, at, wide, high, age, steps } = bubble
      const { x, y } = at()
      // All of it is on the screen, also when its speaker is at the edge.
      const inside = Math.max(
        wide + EDGE,
        Math.min(STAGE_WIDTH - wide - EDGE, (x - seen.x) * seen.scale),
      )
      const isInCorner =
        Math.min(inside, STAGE_WIDTH - inside) - wide < CORNER.width
      const top = isInCorner ? CORNER.height : EDGE
      const foot = Math.max(high + top, (y - seen.y) * seen.scale)
      const under = downFromSigns({
        left: inside - wide,
        right: inside + wide,
        top: foot - high,
        bottom: foot,
      })
      bubble.down += (under - bubble.down) * (age < 2 ? 1 : MAKES_WAY_BY)
      shown.position.set(
        seen.x + inside / seen.scale,
        seen.y + (foot + bubble.down) / seen.scale,
      )
      // As large as all that is written, however near the room is.
      shown.scale.set(Math.min(1, 0.7 + age * 0.06) / seen.scale)
      shown.alpha = Math.min(1, (steps - age) / 14)
    },
    clear() {
      hush()
      for (const one of shouts) {
        one.age = SHOUT_LIFE
        one.view.destroy()
      }
      shouts = []
    },
  }
}
