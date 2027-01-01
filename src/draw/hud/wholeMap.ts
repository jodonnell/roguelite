import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "@/src/draw/size"
import { type Box, createMap, drawHome, drawSwords } from "./map"
import { CREAM, say } from "../pages/text"

/** The most that it takes of the stage, and how large a room is at most. */
const ROOM = { width: 1500, height: 740, most: 3.4 }
const TOP = 130
const AROUND = 70
/** It unrolls and rolls up in so many seconds. */
const OPENS = 0.2
const CLOSES = 0.13
const LEAD = "#120e24"
/** Its colors from the outside in, and how wide each is once it is open. */
const FRAME = [
  [LEAD, 26],
  ["#8a6428", 16],
  ["#c89a48", 5],
] as const

/** What it lies on is a window in the dark, of panes on their points. */
const PANE = { wide: 92, high: 66, color: "#211c46", lead: 3 }
const drawPanes = (
  g: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const slope = PANE.high / PANE.wide
  for (const way of [1, -1]) {
    // Each line goes down to the right, or to the left, from where it comes in.
    for (let at = -height / slope; at < width; at += PANE.wide) {
      const [from, to] = [Math.max(0, at), Math.min(width, at + height / slope)]
      if (to <= from) continue
      const across = (place: number) =>
        way > 0 ? x + place : x + width - place
      g.moveTo(across(from), y + (from - at) * slope)
      g.lineTo(across(to), y + (to - at) * slope)
    }
  }
  g.stroke({ color: PANE.color, width: PANE.lead })
}

const between = (from: number, to: number, part: number) =>
  from + (to - from) * part

const LEGEND = { size: 30, mark: 1.4, gap: 60, down: 62, high: 64, wide: 32 }
/** What the marks mean that nobody could guess. */
const MEANS = [
  [drawSwords, "The doors lock, and more enemies come"],
  [drawHome, "A way home with all your gold"],
] as const

/** A line of them, with its middle at 0. */
const createLegend = () => {
  const plate = new Graphics()
  const view = new Container<Container>({ children: [plate] })
  let x = 0
  for (const [drawMark, words] of MEANS) {
    const mark = new Graphics()
    drawMark(mark, 0, 0)
    mark.scale.set(LEGEND.mark)
    mark.x = x + 16
    const text = say(words, x + 42, 0, { size: LEGEND.size, color: CREAM })
    text.anchor.set(0, 0.5)
    view.addChild(mark, text)
    x += 42 + text.width + LEGEND.gap
  }
  const width = x - LEGEND.gap
  const { high, wide } = LEGEND
  plate
    .roundRect(-wide, -high / 2, width + 2 * wide, high, high / 2)
    .fill({ color: LEAD, alpha: 0.9 })
  view.pivot.x = width / 2
  return view
}

type WholeMap = Readonly<{
  view: Container
  /** `small` is the ground of the little map, which it comes out of. Tells how far it is open. */
  draw: (run: Run, isOpen: boolean, small: Box, seconds: number) => number
}>

/** All that is known of the castle, across the stage, for as long as a key is held. */
export const createWholeMap = (): WholeMap => {
  const ground = new Graphics()
  const map = createMap({
    lay({ width, height }) {
      const scale = Math.min(
        ROOM.most,
        ROOM.width / width,
        ROOM.height / height,
      )
      return { x: (STAGE_WIDTH - width * scale) / 2, y: TOP + AROUND, scale }
    },
  })
  const sheet = new Container({ children: [map.view] })
  const legend = createLegend()
  const view = new Container({
    children: [ground, sheet, legend],
    visible: false,
  })
  let open = 0

  return {
    view,
    draw(run, isOpen, small, seconds) {
      const wasShut = open === 0
      const way = isOpen ? seconds / OPENS : -seconds / CLOSES
      open = Math.max(0, Math.min(1, open + way))
      view.visible = open > 0
      if (open === 0) return 0
      // It may have been shut for a while, and the hero is elsewhere by now.
      map.draw(run, seconds, wasShut ? 1 : seconds)
      const part = 1 - (1 - open) ** 3
      const { left, right, top, bottom } = map.box()
      const x = between(small.left, left - AROUND, part)
      const y = between(small.top, top - AROUND, part)
      const width = between(small.right, right + AROUND, part) - x
      const height = between(small.bottom, bottom + AROUND, part) - y
      ground.clear().roundRect(x, y, width, height, 16 + 12 * part)
      ground.fill({ color: LEAD, alpha: between(0.62, 0.92, part) })
      if (part > 0.5) drawPanes(ground, x, y, width, height)
      // The little map has a thin line, and the large one the frame of a window.
      for (const [color, wide] of FRAME) {
        ground.roundRect(x, y, width, height, 16 + 12 * part)
        ground.stroke({ color, width: 3 + (wide - 3) * part })
      }
      const scale = Math.min(
        width / (right - left + AROUND * 2),
        height / (bottom - top + AROUND * 2),
      )
      sheet.scale.set(scale)
      sheet.pivot.set((left + right) / 2, (top + bottom) / 2)
      sheet.position.set(x + width / 2, y + height / 2)
      legend.position.set(x + width / 2, y + height + LEGEND.down)
      legend.alpha = Math.max(0, part * 2 - 1)
      return part
    },
  }
}
