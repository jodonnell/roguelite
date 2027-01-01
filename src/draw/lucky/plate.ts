import { Container, Graphics, type PointData } from "pixi.js"
import type { Corner } from "../hud/clear"
import { INK } from "../look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { words } from "../words"

/*
 * What somebody says, on a small plate of glass with a tail that points at them. It
 * stays on the part of the room that is seen.
 */

const PAD = { x: 22, y: 12 }
const GLASS = "#2a1650"
const TAIL = 18
const COMES = 7
const FADES = 14
const EDGE = { side: 24, top: 130 }
/** Everybody can read a line of so many letters in so many steps. */
const LEAST_STEPS = 64
const STEPS_PER_LETTER = 1.7

const within = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

export const createPlateOf = (says: string, lead: string, size = 32) => {
  const text = words(says, 0, 0, { size, color: "#fff2d0" })
  const half = text.width / 2 + PAD.x
  const high = text.height + 2 * PAD.y
  text.y = -high / 2
  const pane = new Graphics()
  const view = new Container({ children: [pane, text] })
  const stays = LEAST_STEPS + says.length * STEPS_PER_LETTER
  let age = 0
  let bend = Infinity

  /** Its tail points at who speaks, also from the edge of the screen. */
  const cut = (tail: number) => {
    if (Math.abs(tail - bend) < 4) return
    bend = tail
    const at = within(tail, -half + 30, half - 30)
    pane
      .clear()
      .poly([
        -half,
        -high + 7,
        -half + 11,
        -high,
        half - 8,
        -high + 3,
        half,
        -9,
        half - 12,
        0,
        at + 14,
        -2,
        tail,
        TAIL,
        at - 12,
        -2,
        -half + 8,
        0,
      ]) // prettier-ignore
      .fill({ color: GLASS, alpha: 0.94 })
      .stroke({ color: INK, width: 9, join: "round" })
      .stroke({ color: lead, width: 3.5, join: "round" })
  }

  return {
    view,
    says,
    step: () => (age += 1),
    isOver: () => age > stays,
    /** It has no more to say than that, as something else is to be seen. */
    hush: () => (age = Math.max(age, stays - FADES)),
    place({ x, y }: PointData, seen: Corner) {
      const wide = STAGE_WIDTH / seen.scale
      const tall = STAGE_HEIGHT / seen.scale
      const side = half + EDGE.side
      const atX = within(x, seen.x + side, seen.x + wide - side)
      const top = seen.y + high + EDGE.top / seen.scale
      view.position.set(atX, within(y - TAIL, top, seen.y + tall - EDGE.side))
      cut(within(x - atX, -half - 20, half + 20))
      const big = Math.min(1, age / COMES)
      view.scale.set(1 + 0.5 * (1 - big) * big, big)
      view.alpha = within((stays - age) / FADES, 0, 1)
    },
  }
}
