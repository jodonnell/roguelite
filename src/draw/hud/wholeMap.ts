import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { STAGE_WIDTH } from "@/src/draw/size"
import { type Box, createMap } from "./map"
import { LEAD, mapColors } from "./mapColors"
import { roomsOnMap, type Sign, signOf } from "./mapRooms"
import { createLegend } from "./mapSigns"
import { mix } from "@/src/draw/between"

/** The most that it takes of the stage, and how large a room is at most. */
const ROOM = { width: 1500, height: 680, most: 3.2 }
/** Its frame is below the health, and what it says is over the lines at the foot. */
const TOP = 104
const AROUND = 64
/** How far what it says is below its frame, and how wide that may be. */
const LEGEND = { down: 62, width: 1800 }
/** In this order the signs are explained. */
const SIGNS: readonly Sign[] = ["boss", "home", "waves", "key"]
/** It unrolls and rolls up in so many seconds. */
const OPENS = 0.2
const CLOSES = 0.13
/** Its colors from the outside in, and how wide each is once it is open. */
const frameOf = (part: number) => {
  const { bright, deep } = mapColors(part)
  return [
    [LEAD, 26],
    [deep, 16],
    [bright, 4],
  ] as const
}

/** What it lies on is a window in the dark, of panes on their points. */
const PANE = { wide: 92, high: 66, lead: 3 }
const drawPanes = (
  g: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  color: number,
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
  g.stroke({ color, width: PANE.lead })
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
      return {
        x: (STAGE_WIDTH - width * scale) / 2,
        y: TOP + AROUND + (ROOM.height - height * scale) / 2,
        scale,
      }
    },
  })
  const sheet = new Container({ children: [map.view] })
  const legend = createLegend(LEGEND.width)
  const view = new Container({
    children: [ground, sheet, legend.view],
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
      const x = mix(small.left, left - AROUND, part)
      const y = mix(small.top, top - AROUND, part)
      const width = mix(small.right, right + AROUND, part) - x
      const height = mix(small.bottom, bottom + AROUND, part) - y
      ground.clear().roundRect(x, y, width, height, 16 + 12 * part)
      ground.fill({ color: LEAD, alpha: mix(0.62, 0.92, part) })
      if (part > 0.5)
        drawPanes(ground, x, y, width, height, mapColors(run.part).empty)
      // The little map has a thin line, and the large one the frame of a window.
      for (const [color, wide] of frameOf(run.part)) {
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
      const rooms = roomsOnMap(run)
      const signs = rooms.map((room) => signOf(run, room))
      legend.show(
        SIGNS.filter((sign) => signs.includes(sign)),
        rooms.some(
          (room) => room !== run.castle.boss && !run.rooms[room].isVisited,
        ),
        mapColors(run.part),
      )
      legend.view.position.set(x + width / 2, y + height + LEGEND.down)
      legend.view.alpha = Math.max(0, part * 2 - 1)
      return part
    },
  }
}
