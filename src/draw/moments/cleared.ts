import { Container, Graphics, type Text } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf } from "../between"
import type { Corner } from "../hud/clear"
import { drawCoin } from "../pages/text"
import { turns } from "../turns"
import { words } from "../words"

/*
 * "Cleared", with its gold, over the hero that it comes to. Who was quick reads a second,
 * brighter word under it a moment later. It goes along with the hero, and is soon gone.
 */

const COMES = 9
const HOLDS = 62
const GOES = 16
/** So far over the feet of the hero, over the numbers of blows. */
const OVER = 296
const LINE = 62
/** So far from the edges of what is seen. */
const CLEAR_TOP = 150
const CLEAR_SIDE = 210
const COIN = 17

/** What was done in the fair time, and what took a little longer. */
const WHOLE = { word: "Swift", size: 58, color: "#ffd45a" } as const
const PART = { word: "In good time", size: 42, color: "#f0b45c" } as const

type Line = Readonly<{ view: Container; text: Text; born: number }>

const createLine = (
  word: string,
  gold: number,
  {
    size,
    color,
    y,
    born,
  }: { size: number; color: string; y: number; born: number },
): Line => {
  const text = words(`${word}  +${gold}`, 0, 0, { size, color, hasEdge: true })
  const coin = new Graphics()
  drawCoin(coin, 0, 0, (COIN * size) / 40)
  text.x = -coin.width / 2 - 4
  coin.x = text.width / 2 + 4
  const view = new Container({ children: [text, coin], y })
  view.scale.set(0)
  return { view, text, born }
}

const eventOf = <Name extends "cleared" | "quick">(
  { events }: Run,
  name: Name,
) =>
  events.find(
    (event): event is Extract<GameEvent, { type: Name }> => event.type === name,
  )

export const createClearedWords = () => {
  const view = new Container()
  let lines: Line[] = []
  let age = 0
  let shownIn: Run | null = null
  let corner: Corner = { x: 0, y: 0, scale: 1 }

  const drop = () => {
    for (const line of lines) line.view.destroy({ children: true })
    lines = []
  }
  const add = (line: Line) => {
    view.addChild(line.view)
    lines.push(line)
  }

  return {
    view,
    step(run: Run, seen: Corner) {
      corner = seen
      const isElsewhere = run.events.some(({ type }) => type === "room")
      if (run !== shownIn || isElsewhere) drop()
      shownIn = run
      if (run.freeze === 0) age += 1
      const cleared = eventOf(run, "cleared")
      if (cleared) {
        drop()
        age = 0
        const look = { size: 46, color: "#fff0c8", y: 0, born: 0 }
        add(createLine("Cleared", cleared.gold, look))
      }
      const quick = eventOf(run, "quick")
      if (quick && lines.length > 0) {
        const { word, size, color } = quick.isWhole ? WHOLE : PART
        add(createLine(word, quick.gold, { size, color, y: LINE, born: age }))
      }
      const last = lines.at(-1)
      if (!last) return
      if (age > last.born + COMES + HOLDS + GOES || run.ending) {
        drop()
        return
      }
      const text = lines.map((line) => line.text.text).join(" ")
      view.visible = turns.ask("cleared", "find", text)
    },
    draw(run: Run, alpha: number) {
      const last = lines.at(-1)
      if (!last) return
      const time = age + (run.freeze > 0 ? 0 : alpha)
      const { x, y } = placeOf(run.hero, alpha)
      const wide = 1920 / corner.scale
      view.position.set(
        Math.max(
          corner.x + CLEAR_SIDE,
          Math.min(corner.x + wide - CLEAR_SIDE, x),
        ),
        Math.max(corner.y + CLEAR_TOP, y - OVER),
      )
      const gone = clamp01((time - last.born - COMES - HOLDS) / GOES)
      view.alpha = 1 - gone ** 2
      for (const line of lines) {
        const come = clamp01((time - line.born) / COMES)
        // A little too large, and then as it stays.
        const size =
          come < 0.5 ? mix(0.5, 1.16, come * 2) : mix(1.16, 1, come * 2 - 1)
        line.view.scale.set(come === 0 ? 0 : size)
      }
    },
  }
}
