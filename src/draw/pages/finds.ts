import { Container, Graphics } from "pixi.js"
import { findLooks } from "@/src/draw/finds/index"
import { createPart } from "@/src/draw/glass/part"
import { findOf } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"
import { CREAM, fitTo, GOLD, PALE, say } from "./text"

/** How large the list is at most. It begins at 0, 0 and grows downwards. */
export const FINDS_LIST = { width: 520, height: 850 }
const HEAD = 78
const PANE = { least: 104, padding: 15 }
const PICTURE = { x: 62, size: 0.5 }
const TEXT_X = 124
const LEAD = "#120e24"
const PANES = ["#23286a", "#2a2a72", "#252f70"]

/** What a hero has found, and what each of these does. Null if it has none. */
export const createFindsList = (run: Run): Container | null => {
  const { has } = run.finds
  if (has.length === 0) return null
  const { width, height } = FINDS_LIST
  const back = new Graphics()
  const view = new Container()
  view.addChild(back)
  const wrap = width - TEXT_X - 22
  const panes: [y: number, high: number][] = []
  let y = HEAD
  for (const name of has) {
    const { name: title, does, count, isSpent } = findOf(name)
    const isOver = isSpent?.(run) ?? false
    const left = count?.(run) ?? 0
    const heading = left > 0 ? `${title}: ${left}` : title
    const color = isOver ? PALE : GOLD
    const bare = { isBare: true }
    const label = fitTo(say(heading, 0, 0, { ...bare, size: 29, color }), wrap)
    const text = isOver ? "It is used up." : does
    const body = say(text, 0, 0, { ...bare, size: 24, color: CREAM, wrap })
    body.style.align = "left"
    for (const one of [label, body]) one.anchor.set(0, 0)
    const long = label.height + 3 + body.height
    const high = Math.max(PANE.least, long + PANE.padding * 2)
    const top = y + (high - long) / 2 - 2
    label.position.set(TEXT_X, top)
    body.position.set(TEXT_X, top + label.height + 3)
    const picture = createPart(findLooks[name].emblem).view
    picture.position.set(PICTURE.x, y + high / 2)
    picture.scale.set(PICTURE.size)
    if (isOver) picture.tint = "#6a68a0"
    view.addChild(label, body, picture)
    panes.push([y, high])
    y += high
  }
  const head = say("What you found", width / 2, HEAD / 2, {
    size: 34,
    isBare: true,
  })
  view.addChild(head)
  back.rect(-19, -19, width + 38, y + 38).fill(LEAD)
  back.rect(-13, -13, width + 26, y + 26).fill("#a07a34")
  back.rect(-3, -3, width + 6, y + 6).fill(LEAD)
  back.rect(0, 0, width, HEAD - 5).fill("#33307e")
  panes.forEach(([top, high], i) => {
    back.rect(0, top, TEXT_X - 14, high - 5).fill("#34408c")
    back.rect(TEXT_X - 9, top, width - TEXT_X + 9, high - 5)
    back.fill(PANES[i % PANES.length])
  })
  view.scale.set(Math.min(1, height / y))
  return view
}
