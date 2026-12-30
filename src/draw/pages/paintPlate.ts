import {
  AIR_COLUMNS,
  AIR_ROWS,
  CLEAR_AIR,
  describePanes,
  findShine,
  type Painted,
} from "@/src/draw/glass/paint"
import { shade } from "@/src/draw/glass/shade"
import { createSheet } from "@/src/draw/glass/sheet"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { type PlateName, plates } from "./plates"
import type { Plate } from "./plates/plate"

/** Points to a pixel each way, from which the lines between panes are found. */
const FINE = 2

/** A page of glass, and which of its panes are lit together. */
export type PaintedPlate = Painted &
  Readonly<{
    groups: readonly string[]
    /** The number of its group for each pane. */
    groupOf: Uint16Array<ArrayBuffer>
  }>

/** Paints a page. It takes about a second, so it is done away from the game. */
export const paintPlate = (name: PlateName): PaintedPlate => {
  const { draw, sun }: Plate = plates[name]
  const sheet = createSheet(STAGE_WIDTH, STAGE_HEIGHT)
  const groups: string[] = []
  /** The group of each shape. Shapes are counted from 1. */
  const ofShape = [0]
  draw((group, place = { x: 0, y: 0, scale: 1 }) => {
    if (!groups.includes(group)) groups.push(group)
    const number = groups.indexOf(group)
    const cut = sheet.cutterAt(place)
    return (points, glass) => {
      ofShape.push(number)
      cut(points, glass)
    }
  })
  const panes = sheet.cutPanes(FINE)
  const maps = shade(panes, FINE)
  return {
    ...maps,
    ...describePanes(panes),
    ...findShine(maps, panes),
    clear: new Float32Array(AIR_COLUMNS * AIR_ROWS).fill(CLEAR_AIR),
    sun,
    lamps: [],
    groups,
    groupOf: Uint16Array.from(panes.list, ({ shape }) => ofShape[shape]),
  }
}
