import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { INK } from "./look"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { say } from "./pages/text"

/*
 * What is said over something big that the key for "up" does something with: the key and
 * what it does, and below that one line more.
 */

/** Beside a wall they move over, to stay in the picture. */
const FROM_WALL = 24
const HIGHEST = 74

type Said = Readonly<{
  /** What the key does, or nothing if it does nothing now. */
  key: string
  more: string
  /** What stands there, and how high over its foot the words are. */
  by: Readonly<{ x: number; y: number }>
  over: number
}>

export const createKeyWords = (hands: Hands) => {
  const hint = createHints(0, 0, 32)
  const more = say("", 0, 48, { size: 29 })
  /** Or what hangs there would run through the words. */
  const strip = new Graphics()
  const view = new Container({ children: [strip, hint.view, more], alpha: 0 })
  let laid = ""
  let half = 0
  /** Lays the strip under what is seen of the words. */
  const lay = () => {
    const seen = [hint.view, more].filter(({ visible }) => visible)
    const wide = Math.max(...seen.map(({ width }) => width)) + 44
    const top = hint.view.visible ? -30 : 24
    const bottom = more.visible ? 72 : 28
    const now = [wide, top, bottom].join()
    half = wide / 2
    if (now === laid) return
    laid = now
    strip.clear().roundRect(-wide / 2, top, wide, bottom - top, 14)
    strip.fill({ color: INK, alpha: 0.72 })
  }
  return {
    view,
    /** Shows this, or fades away with what it said last. */
    step(run: Run, said: Said | null) {
      if (said) {
        hint.view.visible = !!said.key
        if (said.key) hint.draw([["take", said.key]], hands.device())
        more.visible = !!said.more
        more.text = said.more
        lay()
        const wide = run.rooms[run.at].grid[0].length * CELL
        const last = wide - half - FROM_WALL
        view.x = Math.max(half + FROM_WALL, Math.min(last, said.by.x))
        view.y = Math.max(HIGHEST, said.by.y - said.over)
      }
      const alpha = view.alpha + (said ? 0.12 : -0.2)
      view.alpha = Math.max(0, Math.min(1, alpha))
      view.visible = view.alpha > 0
    },
  }
}
